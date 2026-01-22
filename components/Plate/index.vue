<template>
  <view class="plate">
    <div @click="cancel(1)" v-if="visible" class="back-bord" />
    <div class="wrapper">
      <div class="plate-color" v-if="hasColor">
        <picker mode="selector" :range="colorList" :value="colorIndex" range-key="name" @change="pickerRange($event)">
          <view class="color">{{color}}</view>
        </picker>
      </div>
      <div ref="inputBlock" @click="open()" class="data-show">
        <div :class="['data-show-block', { active: inputValue.length === n }]" v-for="n in 8" :key="n">
          {{ inputValue[n - 1] }}</div>
      </div>
    </div>
    <template v-if="visible">
      <!-- <transition name="keybordSlide" @click.stop> -->
      <div class="keybord-wrap">
        <header class="keybord-header">
          <span @click.stop="cancel(2)">取消</span>
          <span :class="[inputValue.length >= 7 ?'primary':'gray']" @click.stop="submit()">完成</span>
        </header>

        <div class="keybord-keys">
          <ul class="keybord-keys-word-wrap" v-if="keybordType === '字'">
            <li @click.stop="inputWord(item)" class="button" v-for="item in wordList.slice(0, 30)" :key="item">{{ item }}</li>
          </ul>
          <div v-else>
            <ul class="keybord-keys-abc-wrap">
              <li @click.stop="inputWord(item)" class="button" v-for="item in abcList.slice(0, 10)" :key="item">{{ item }}</li>
            </ul>
            <ul class="keybord-keys-abc-wrap">
              <li @click.stop="inputWord(item)" class="button" v-for="item in abcList.slice(10, 20)" :key="item">{{ item }}</li>
            </ul>
            <ul class="keybord-keys-abc-wrap-short">
              <li @click.stop="inputWord(item)" class="button" v-for="item in abcList.slice(20, 29)" :key="item">{{ item }}</li>
            </ul>
          </div>

          <div class="keybord-keys-bottom">
            <div @click.stop="toggle()" class="big-button">{{ keybordType }}</div>
            <ul class="keybord-keys-bottom-line">
              <li class="button" v-for="item in judgeList" :key="item" @click.stop="inputWord(item)">
                {{ item }}</li>
            </ul>
            <div @click.stop="deleteOne()" class="big-button">
              <image src="data:image/png;base64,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" alt />
            </div>
          </div>
        </div>
      </div>
      <!-- </transition> -->
    </template>
  </view>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom } from "@dcloudio/uni-app"
import { ref, reactive, computed, watch } from "vue"
import useGlobalConfig from "@/store/global"
const useGlobal = useGlobalConfig()

const props = defineProps({
  modelValue: String,
  hasColor: {
    type: Boolean,
    value: false
  }
})
const emit = defineEmits(['update:modelValue', 'submit'])

const CarPrefix = computed(() => useGlobal.CarPrefix)
const isHasColor = val => /^(?=.*蓝)|(?=.*黄)|(?=.*绿)/g.test(val)

const colorList = reactive([
  { v: "蓝", name: "蓝色", color: "B" },
  { v: "黄", name: "黄色", color: "Y" },
  { v: "绿", name: "绿色", color: "G" }
])
const colorIndex = ref(0)
const color = ref("蓝")
const keybordType = ref("字")
const inputValue = ref([])
watch(inputValue, val => {
  if (inputValue.value.length === 0) keybordType.value = "字";
  if (inputValue.value.length > 0 && inputValue.value.length < 9)
    keybordType.value = "ABC";
  if (inputValue.value.length == 8) {
    colorIndex.value = 2;
    color.value = "绿";
  } else if (!isHasColor(CarPrefix.value)) {
    colorIndex.value = 1;
    color.value = "黄";
  }
}, {
  deep: true,
  immediate: true
})
const visible = ref(false)
const wordList = reactive(["京", "津", "渝", "沪", "冀", "晋", "辽", "吉", "黑", "苏", "浙", "皖", "闽", "赣", "鲁", "豫", "鄂", "湘", "粤", "琼", "川", "贵", "云", "陕", "甘", "青", "蒙", "桂", "宁", "新", "藏", "使", "领", "警", "学", "港", "澳", "挂"])
const abcList = reactive([1, 2, 3, 4, 5, 6, 7, 8, 9, 0, "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "A", "S", "D", "F", "G", "H", "J", "K", "L", "Z", "X", "C", "V", "B", "N", "M"])
const judgeList = computed(() => {
  if (keybordType.value === "ABC") {
    return abcList.slice(29, 36);
  } else {
    return wordList.slice(30, 38);
  }
})

const Init = () => {
	console.log(props.modelValue)
  // let CarText = CarPrefix.value;
  let CarText = '黄'
  if (props.modelValue) {
    let aa = isHasColor(props.modelValue)
	console.log(aa)
    if (isHasColor(props.modelValue) && inputValue.value.length == 0) {
      let CarColor = props.modelValue.substring(0, 1)
      CarText = props.modelValue.substring(1)
      resetColor(CarColor)
      // inputValue.value.push(CarText)
      inputValue.value = CarText.split("")
      keybordType.value === "ABC"
    }else{
	  CarText = props.modelValue
	  inputValue.value = CarText.split("")
	  keybordType.value === "ABC"
	}
  } else {
    if (isHasColor(CarPrefix.value) && inputValue.value.length == 0) {
      let CarColor = CarPrefix.value.substring(0, 1)
      CarText = CarPrefix.value.substring(1)
      resetColor(CarColor)
    }
    if (CarPrefix.value && CarText && inputValue.value.length == 0) {
      inputValue.value.push(CarText)
      keybordType.value === "ABC"
    }
  }
}

watch(() => props.modelValue, () => {
  Init()
}, {
  immediate: true
})

const open = () => {
  visible.value = true;
}

const close = () => {
  visible.value = false
}

const toggle = () => {
  if (inputValue.value.length === 0 || (inputValue.value.length > 0 && inputValue.value.length < 6)) return;
  keybordType.value = keybordType.value === "ABC" ? "字" : "ABC";
}
const inputWord = word => {
  if (inputValue.value.length === 8) return;
  inputValue.value.push(word);
}
const deleteOne = () => {
  inputValue.value.pop();
}

const resetColor = val => {
  color.value = val
  colorIndex.value = colorList.findIndex(el => el.v == val)
}

const pickerRange = e => {
  // let value = e.target.value;
  let value = e.detail.value;
  colorIndex.value = value
  color.value = colorList[value].value
}

const cancel = e => {
  if (inputValue.value.length > 6 && e == 1) return submit()
  uni.showToast({
    title: '车牌号格式长度不正确,已清除！',
    duration: 2000,
    icon: "none"
  });
  close()
  // visible.value = false;
  inputValue.value = [];
  console.log(visible);
  emit("submit", inputValue.value.join(""));
}
const submit = () => {
  if (inputValue.value.length < 7) return uni.showToast({
    title: '车牌号格式长度不正确',
    duration: 2000,
    icon: "none"
  });
  let value = inputValue.value.join("")
  let reg = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]$/;
  var msg = reg.test(value);
  if (msg != true) {
    return uni.showToast({
      title: "车牌号格式有误!",
      icon: "none",
      duration: 2000,
    });
  } else {
    emit("update:modelValue", props.hasColor ? color.value + value : value);
    emit("submit", {
      color: color.value,
      value: value
    })
    close()
    // visible.value = false;
  }
}

</script>

<style lang="scss" scoped>
$color-border: rgba(0, 0, 0, 0.1);

.plate {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  font-size: 46rpx;
  &-color {
    margin-right: 20rpx;
  }
}
.wrapper {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
}

.data-show {
  width: 100%;
  height: 100%;
  position: relative;
  z-index: 1;
  column-count: 8;
  -webkit-column-count: 8;
  column-gap: 10rpx;
  -webkit-column-gap:10rpx;
  grid-column-gap:10rpx;

  .data-show-block {
    display: flex;
    height: 0;
    align-items: center;
    justify-content: center;
    border-bottom: 4rpx solid #f1f1f1;
    padding: 70% 0;
    font-weight: bold;
  }

  .active {
    border-bottom: 4rpx solid $primary;
  }
}

.keybord-wrap {
  position: fixed;
  z-index: 99;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 500rpx;
  background: rgb(192, 192, 196);

  .keybord-header {
    padding: 0 30rpx;
    height: 80rpx;
    line-height: 80rpx;
    display: flex;
    justify-content: space-between;
    background: rgb(240, 240, 240);
    font-size: 32rpx;
  }

  .keybord-keys {
    padding: 10rpx 10rpx 30rpx 10rpx;
    box-sizing: border-box;

    .keybord-keys-word-wrap {
      list-style: none;
      padding: 0;
      margin: 0;
      column-count: 10;
	  -webkit-column-count: 10;
      column-gap: 10rpx;
	  grid-column-gap:10rpx;
	  -webkit-column-gap:10rpx;
    }

    .keybord-keys-abc-wrap {
      list-style: none;
      padding: 0;
      margin: 0;
      column-count: 10;
	  -webkit-column-count: 10;
      column-gap: 10rpx;
	  grid-column-gap:10rpx;
	  -webkit-column-gap:10rpx;
    }

    .keybord-keys-abc-wrap-short {
      list-style: none;
      padding: 0;
      margin: 0;
      column-count: 9;
	  -webkit-column-count: 9;
      column-gap: 5px;
	  grid-column-gap:5rpx;
	  -webkit-column-gap:5rpx;
      padding: 0 13px;
    }

    .keybord-keys-bottom {
      display: flex;
      justify-content: space-between;

      .keybord-keys-bottom-line {
        width: 100%;
        margin: 0;
        padding: 0 5px;
        list-style: none;
        column-count: 8;
		-webkit-column-count: 8;
        column-gap: 5px;
        -webkit-column-gap: 5px;
		grid-column-gap: 5px;
      }
    }
  }
}

.button {
  &:active {
    background: rgb(240, 237, 237);
  }
  text-align: center;
  line-height: 80rpx;
  height: 80rpx;
  border-radius: 10rpx;
  background: white;
  color: black;
  margin-bottom: 20rpx;
  font-size: 28rpx;
}

.big-button {
  &:active {
    background: white;
  }

  width: 13vw;
  height: 80rpx;
  background: rgb(139, 138, 138);
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 10rpx;
  color: white;
  font-size: 32rpx;

  image {
    width: 65%;
    height: 40rpx;
  }
}

.table-row {
  display: flex;
  padding-bottom: 20rpx;
  border-bottom: 2rpx solid $color-border;
  -webkit-box-align: center;
  -webkit-align-items: center;
  align-items: center;
}

.table-row .row-label {
  width: 130rpx;
  padding-right: 10rpx;
  text-align: right;
  color: #666 !important;
}

.table-row .row-value {
  -webkit-box-flex: 1;
  -webkit-flex: 1;
  flex: 1;
  display: -webkit-box;
  display: -webkit-flex;
  display: flex;
  -webkit-box-align: center;
  -webkit-align-items: center;
  align-items: center;
  font-size: 26rpx;
}

.table-row .row-value uni-input {
  -webkit-box-flex: 1;
  -webkit-flex: 1;
  flex: 1;
  font-size: 26rpx;
}
</style>
<template>
  <div class="detail">
    <u-navbar title="报号详情" back-icon-size="39" :autoBack="true" :titleStyle="{ color: '#010101 ', fontSize: '32rpx' }" rightText="111">
      <template #right>
        <view class="navbar-right ri" @click="clickBtn(ADDButton[0],0)" v-if="flag != 'sub'">
          <view class="container">
            <text class="text" style="padding-right: 30rpx;" @click="toHistory">历史报号</text>
          </view>
        </view>
      </template>
    </u-navbar>

    <!-- 片区 -->
    <customChooser class="tabs" :list="allLineList" label="AREA" value="PK_AREA" :defaultValue="defaultValue" @change="clickCustomChooser" />

    <div class="topinfo" v-if="!queue">您已报号成功，等待排号结果中...</div>
    <div class="content">
      <div class="list" v-if="dataList.length">
        <div class="list-item" v-for="(item,index) in dataList" :key="index">
          <div class="left">
            <div class="sort" v-if="item.LINESORT">{{item.LINESORT}}</div>
            <div class="icon"></div>
            <div class="info">
              <div class="info-item">
                <div class="title">{{item.CARNO}}</div>
                <div class="area">{{item.AREA}}</div>
              </div>
              <div class="info-item">
                <div class="label">类型</div>
                <div class="value">{{item.CRSTYPE}}/{{item.CARSW}}*{{item.CARSL}}*{{item.CARSH}}米</div>
              </div>
              <div class="info-item">
                <div class="label">核定载重</div>
                <div class="value">{{item.LOADWEIGHT }}吨</div>
              </div>
            </div>
          </div>
          <div class="right">
            <u-button @click="cancelUpdate(index)" shape="circle" type="info" size="mini">取消报号</u-button>
          </div>
        </div>
      </div>

      <!-- 完整队列 -->
      <template v-if="queue.length">
        <div class="queue title">报号结果展示</div>
        <div class="list" v-if="queue.length">
          <div class="list-item" v-for="(item,index) in queue" :key="index">
            <div class="left">
              <div class="sort" v-if="item.LINESORT">{{item.LINESORT}}</div>
              <div class="info">
                <div class="info-item">
                  <div class="name">{{item.OWNER}}</div>
                  <div class="title">{{item.CARNO}}</div>
                  <div class="area">{{item.AREA}}</div>
                </div>
                <div class="info-item">
                  <div class="label">类型</div>
                  <div class="value">{{item.CRSTYPE}}/{{item.CARSW}}*{{item.CARSL}}*{{item.CARSH}}米</div>
                </div>
                <div class="info-item">
                  <div class="label">核定载重</div>
                  <div class="value">{{item.LOADWEIGHT }}吨</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>

  </div>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed, getCurrentInstance } from "vue"
import customChooser from "@/components/customChooser"
import { getUpdateNODetail, cancelCheckCar } from "@/api/JDWL/updateNO"
import { getArea } from "@/api/JDWL/checkOrder"
import useFormStore from "@/store/form"
const useForm = useFormStore()
const form = computed(() => useForm.detail)

const {
  appContext: {
    config: {
      globalProperties: global
    }
  }
} = getCurrentInstance();

const dataList = ref([])
const queue = ref([])

const allLineList = ref([])
const defaultValue = ref(null)
const customChooserVal = ref(null)
const customChooserName = ref("")
const clickCustomChooser = (e) => {
  customChooserVal.value = e
  customChooserName.value = allLineList.value.find(el => el.PK_AREA == e).AREA
  getData()
}

const queryList = () => {
  uni.showLoading({
    title: '加载中',
  })
  getArea().then(res => {
    allLineList.value = res.RESULT
    if (res.RESULT.length) {
      defaultValue.value = allLineList.value[0].PK_AREA
      customChooserVal.value = allLineList.value[0].PK_AREA
      customChooserName.value = allLineList.value[0].AREA
      getData()
    }
  })
}

const getData = () => {
  uni.showLoading({
    title: '加载中',
  })
  getUpdateNODetail({
    PK_AREA: customChooserVal.value,
    AREA: customChooserName.value,
    PK_CAR: form.value.BILLNO,
    CARNO: form.value.VNAME
  }).then(res => {
    dataList.value = res.RESULT.REST
    queue.value = res.RESULT.DATA
  }).finally(() => {
    uni.stopPullDownRefresh()
  })
}

const cancelUpdate = (index) => {
  let data = dataList.value[index]
  uni.showModal({
    title: '提示',
    content: '是否确定取消报号？',
    showCancel: true,
    success: ({ confirm }) => {
      if (confirm) {
        cancelCheckCar({
          BILLNO: data.BILLNO,
          PK_AREA: data.PK_AREA,
          AREA: data.AREA,
          PK_CAR: data.PK_CAR,
          CARNO: data.CARNO,
        }).then(res => {
          global.$_showToast('提交成功')
          setTimeout(() => {
            uni.$emit('reload_updateno_list')
            uni.navigateBack()
          }, 2000)
        })
      }
    }
  })
}

const toHistory = () => {
  uni.navigateTo({ url: '/pages/JDWL/updateNO/history' })
}

onLoad(() => {
  queryList()
})

onPullDownRefresh(() => {
  getData()
})
</script>
<style lang="scss" scoped>
.container {
  display: flex;
  align-items: center;
  flex-direction: row;

  .icon {
    width: 30rpx;
    height: 30rpx;
    margin-right: 3rpx;
  }

  .text {
    font-size: 24rpx;
    margin-left: 5rpx;
    color: #307cff;
    font-size: 24rpx;
  }

  .navbar-right {
    padding-right: 20rpx;
  }
}
.topinfo {
  background: #bed6ff;
  color: #307cff;
  padding: 10rpx;
  text-align: center;
  font-size: 26rpx;
}
.list {
  &-item {
    margin: 16rpx 0;
    padding: 20rpx;
    border-radius: 10rpx;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .left {
      flex: 0.9;
      display: flex;
      align-items: flex-start;
      .info {
        &-item {
          display: flex;
          align-items: center;
          .name {
            margin-right: 10rpx;
          }
          .title {
            font-weight: bold;
            font-size: 26rpx;
          }
          .label {
            width: 130rpx;
          }
          .value {
            width: calc(100% - 130rpx);
            line-break: anywhere;
          }
          .area {
            max-width: 200rpx;
            overflow: hidden;
            font-size: 22rpx;
            margin-left: 20rpx;
            background: #bed6ff;
            color: #307cff;
            padding: 0 10rpx;
            border-radius: 200rpx;
          }
        }
      }
    }
  }
}
.sort {
  padding: 1rpx 4rpx;
  background: #307cff;
  color: #fff;
}
.tabs {
  padding: 10rpx;
}
</style>
<template>
  <div class="checkOrder">
    <!-- 通知 -->
    <u-sticky>
      <div class="msg" v-if="showCheckOrderMsg" @click="toDetail">
        <div class="title">
          {{checkOrderOWNINFO}}正在选单中...
        </div>
        <div class="info">查看详情</div>
      </div>
      <div class="msg" v-if="endTimestmp > 0">
        选单倒计时：
        <u-count-down ref="timeRef" :timestamp="endTimestmp" format="mm分ss秒" @end="getData"></u-count-down>
      </div>
    </u-sticky>
    <!-- 片区 -->
    <customChooser class="tabs" :list="allLineList" label="AREA" value="PK_AREA" :defaultValue="defaultValue" @change="clickCustomChooser" />

    <!-- 列表 -->
    <div class="list" v-if="dataList.length">
      <div class="list-item" v-for="(item, index) in dataList" :key="index">
        <view class="head-title">
          <div class="orderType">
            <text v-if="item.ISURGENT == '1'" class="red">加急</text>
            <text v-if="item.ISURGENT == '2'" class="green">优先</text>
          </div>
          发货单号：{{item.ORDERCODE}}
        </view>
        <div class="content-item" v-if="item.ISURGENT == '1' || item.ISURGENT == '2'">
          <div class="label">{{item.ISURGENT == '2'?'优先':'加急'}}说明</div>
          <div class="value">{{item.URGENTVEMO}}</div>
        </div>
        <view class="content-item">
          <div class="label">客户：</div>
          <view class="value">{{item.SUPPLIERNAME}}</view>
        </view>
        <div class="flex">
          <view class="content-item">
            <div class="label">总吨位：</div>
            <view class="value">{{totalSub('NNUM',index)}}</view>
          </view>
          <view class="content-item">
            <div class="label">总件数：</div>
            <view class="value">{{totalSub('NASTNUMS',index)}}</view>
          </view>
        </div>
        <view class="content-item">
          <div class="label">收货地址:</div>
          <div class="value">{{item.RECVADDRESS}}</div>
        </view>
        <!-- <view class="content-item">
          <div class="label">业务电话：</div>
          <view class="value"></view>
        </view> -->
        <!-- <view class="disflex">
          <image :src="`/static/table/company.png`" mode="widthFix" style="width: 24rpx;"></image>
          <view class="ExJoint-text">{{item.COMPANYNAME}}</view>
        </view> -->
        <!-- <view class="disflex">
          <image :src="`/static/table/car.png`" mode="widthFix" style="width: 24rpx;"></image>
          <view class="ExJoint-text">{{item.RECVADDRESS}}</view>
        </view> -->
        <view class="material" @click="item.show=!item.show">
          <view class="material-subtitle">
            <image src="/static/home/box.png" mode="" class="material-subtitle-icon"></image>
            运输物料({{item.SUBLIST.length}})
          </view>
          <template v-if="item.show">
            <view class="material-matter" v-for="(subRow,subIndex) in item.SUBLIST" :key="subIndex">
              <view class="material-label">物料{{subIndex+1}}</view>
              <!-- <view class="material-value pl-10">{{subRow.MATERIALNAME}}/{{subRow.MATSPEC}}/{{subRow.NNUM}}{{subRow.UNIT}}/{{subRow.COMACHINE}}</view> -->
              <div class="material-vessel">
                <view class="material-label">发货单号</view>
                <view class="material-value pl-10">{{subRow.ORDERCODE}}</view>
              </div>
              <div class="material-vessel">
                <view class="material-label">规格</view>
                <view class="material-value pl-10">{{subRow.MATERIALNAME}} / {{subRow.MATSPEC}}</view>
              </div>
              <div class="material-vessel">
                <view class="material-label">机台吨位件数</view>
                <view class="material-value pl-10">{{subRow.COMACHINE}} / {{subRow.NNUM}}{{subRow.UNIT}} / {{subRow.NASTNUMS}}{{subRow.CASTUNIT}}</view>
              </div>
              <div class="material-vessel">
                <view class="material-label">到货地</view>
                <view class="material-value pl-10">{{subRow.RECVADDRESS}}</view>
              </div>
            </view>
          </template>
          <template v-else>
            <div class="showBtn">点击展开详情 <u-icon name="arrow-down" size="26"></u-icon></div>
          </template>
        </view>
        <div class="disflex flex-sb">
          <u-button type="primary" size="mini" shape="circle" @click="getCars(index)">选单</u-button>
          <u-button type="primary" size="mini" shape="circle" @click="getCars(index,'pass')">过号</u-button>
        </div>
      </div>
      <noMore v-if="total == dataList.length" />
    </div>
    <noData v-else />
    <u-select v-model="show" :list="CarsList" label-name="CARNO" value-name="PK_CAR" @confirm="submit"></u-select>
  </div>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll, onUnload } from "@dcloudio/uni-app"
import { ref, reactive, watch, computed, getCurrentInstance } from "vue"
import customChooser from "@/components/customChooser"
import { getArea, getOrder, passOrder, saveChekcOrder, getCheckMsg, getCheckTime } from "@/api/JDWL/checkOrder"
import { getUpdateNODetail } from "@/api/JDWL/updateNO"

const timeRef = ref(null)
const {
  proxy,
  appContext: {
    config: {
      globalProperties: global
    }
  }
} = getCurrentInstance();

const pageInfo = reactive({
  currentPage: 1,
  pageSize: 10,
  totalResult: 0,
  sortName: "",
  sortOrder: "",
  totalPages: 0,
});

const allLineList = ref([])
const defaultValue = ref(null)
const customChooserVal = ref(null)
const customChooserName = ref("")
const clickCustomChooser = (e) => {
  customChooserVal.value = e
  customChooserName.value = allLineList.value.find(el => el.PK_AREA == e).AREA
  pageInfo.currentPage = 1
  getData()
}

const queryList = () => {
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

const showCheckOrderMsg = ref(false)
const CheckOrderInfo = ref({})

const checkOrderEndTime = ref("")
const endTimestmp = computed(() => {
  let newTime = Date.now();
  let endTime = Date.parse(checkOrderEndTime.value) || 0
  return endTime - newTime > 0 ? endTime - newTime : 0
})
watch(endTimestmp, () => {
  timeRef.value?.reset()
}, {
  immediate: true
})
const reloadCheckOrder = ref(null)
const CheckTime = () => {
  getCheckTime({
    AREA: customChooserName.value,
    PK_AREA: customChooserVal.value
  }).then(res => {
    let { RESULT } = res
    checkOrderEndTime.value = RESULT.TIME || ""
    timeRef.value?.reset()
  })
}
const checkOrderOWNINFO = computed(() => `${CheckOrderInfo.value.OWNER}/${CheckOrderInfo.value.CARNO}`)
watch(checkOrderOWNINFO, () => {
  CheckTime()
}, {
  immediate: true
})
const CheckMsg = () => {
  reloadCheckOrder.value && clearInterval(reloadCheckOrder.value)
  reloadCheckOrder.value = null
  getCheckMsg({
    AREA: customChooserName.value,
    PK_AREA: customChooserVal.value
  }).then(res => {
    let { RESULT } = res
    showCheckOrderMsg.value = RESULT && JSON.stringify(RESULT) != "{}"
    if (RESULT && JSON.stringify(RESULT) != "{}") {
      CheckOrderInfo.value = res.RESULT
      if (reloadCheckOrder.value != null) return
      reloadCheckOrder.value = setInterval(() => {
        CheckMsg()
      }, 10000)
    } else {
      CheckOrderInfo.value = {}
      checkOrderEndTime.value = ""
      clearInterval(reloadCheckOrder.value)
      reloadCheckOrder.value = null
    }
  })
}


const dataList = ref([])
const total = ref(0)
const getData = (marge = false) => {
  uni.showLoading({
    title: '加载中',
  })
  getOrder({
    PK_AREA: customChooserVal.value,
    PAGENUM: pageInfo.currentPage,
    PAGESIZE: pageInfo.pageSize
  }).then(res => {
    if (marge) {
      dataList.value = [...dataList.value, ...res.RESULT.RECORDS.map(el => {
        el.show = false
        return el
      })]
    } else {
      dataList.value = res.RESULT.RECORDS.map(el => {
        el.show = false
        return el
      })
    }
    total.value = res.RESULT.TOTAL
    if (dataList.value.length > 0) {
      CheckMsg()
      // CheckTime()
    }
  }).finally(() => {
    uni.stopPullDownRefresh()
  })
}
const totalSub = computed((type, index) => {
  return (type, index) => {
    let unitKey = type == 'NNUM' ? 'UNIT' : 'CASTUNIT'
    let num = 0, unit = dataList.value[index].SUBLIST[0][unitKey];
    dataList.value[index].SUBLIST.forEach(el => {
      num += el[type] || 0
    });
    num = Number(num).toFixed(2) * 1
    return `${num}${unit}`
  }
})


const show = ref(false)
const checkOrderIndex = ref()
const CarsList = ref([])
const selectType = ref("select")
const getCars = (index, type = "select") => {
  let data = dataList.value[index]
  selectType.value = type
  uni.showLoading({
    title: '加载中',
  })
  getUpdateNODetail({
    PK_AREA: data.PK_AREA,
    AREA: data.AREA,
  }).then(res => {
    CarsList.value = res.RESULT.REST
    if (!CarsList.value.length) return global.$_showToast('未查询到已报号的车辆')
    checkOrderIndex.value = index
    show.value = true
  })
}

const submitFn = computed(() => selectType.value == 'pass' ? passOrder : saveChekcOrder)
const submit = (val) => {
  let data = dataList.value[checkOrderIndex.value]
  uni.showLoading({
    title: '提交中',
  })
  submitFn.value({
    PK_AREA: data.PK_AREA,
    AREA: data.AREA,
    PK_OWNER: "",
    OWNERNAME: "",
    OWENERPHONE: "",
    BILLNO: data.BILLNO,
    PK_CAR: "",
    CARNO: "",
    PK_CAR_SELECT: val[0].value,
    CARNO_SELECT: val[0].label,
  }).then(res => {
    global.$_showToast('提交成功')
    setTimeout(() => {
      clickCustomChooser(customChooserVal.value)
      // uni.$emit('reload')
      // uni.navigateBack()
    }, 1500)
  })
}

const toDetail = () => {
  uni.navigateTo({ url: `/pages/JDWL/checkorder/detail?PK_AREA=${customChooserVal.value}&AREA=${customChooserName.value}` })
}

onLoad(() => {
  queryList()
})
onPullDownRefresh(() => {
  if (customChooserVal.value == '') return
  clearInterval(reloadCheckOrder.value)
  pageInfo.currentPage = 1;
  reloadCheckOrder.value = null
  getData()
})
onReachBottom(() => {
  if (dataList.value.length >= total.value) return
  pageInfo.currentPage++;
  getData(true)
})
onUnload(() => {
  clearInterval(reloadCheckOrder.value)
  reloadCheckOrder.value = null
})
</script>
<style lang="scss" scoped>
.msg {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #bed6ff;
  color: #307cff;
  padding: 20rpx;
}
.tabs {
  padding: 10rpx;
}
.list {
  padding: 20rpx;
  &-item {
    background: #fff;
    padding: 16rpx;
    margin-bottom: 20rpx;
    border-radius: 10rpx;
    .head-title {
      padding-bottom: 10rpx;
      border-bottom: 2rpx solid $border-color;
    }
  }
}
.flex-sb {
  width: 100%;
  justify-content: space-between;
}
.head-title {
  display: flex;
  align-items: center;
}
.red {
  color: $red;
}
.green {
  color: $green;
}
.content-item {
  background: transparent;
  margin-bottom: 0;
  padding: 5rpx 0;
  display: flex;
  align-items: stretch;
  &:last-child {
    margin-bottom: 0;
  }
  .label {
    width: 120rpx;
    color: #636363;
  }
  .value {
    width: calc(100% - 120rpx);
    line-break: anywhere;
  }
}
.flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .content-item {
    width: 100%;
  }
}
.material-matter {
  padding: 0 20rpx;
  margin: 20rpx 0;
  border-bottom: 2rpx solid #ccc;
}
.material-vessel {
  align-items: flex-start;
  margin-bottom: 10rpx;
}
.showBtn {
  padding: 10rpx 20rpx;
  color: #307cff;
  font-size: 26rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
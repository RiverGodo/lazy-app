<template>
  <div class="content">
    <u-navbar title="我的车辆" back-icon-size="39" :autoBack="true" :titleStyle="{ color: '#010101 ', fontSize: '32rpx' }" rightText="111">
      <template #right>
        <view class="navbar-right ri" @click="getQueue">
          <view class="container">
            <text class="text" style="padding-right: 30rpx;">排队表</text>
          </view>
        </view>
      </template>
    </u-navbar>

    <u-sticky>
      <div class="search">
        <u-search :showAction="true" actionText="搜索" :animation="true" bgColor="#FFFFFF" height="68" v-model="keyword" @change="searchKeyword" @search="searchKeyword" placeholder="请输入车号"></u-search>
      </div>
    </u-sticky>

    <div class="list" v-if="dataList.length">
      <div class="list-item" v-for="(item,index) in dataList" :key="index">
        <div class="left">
          <div class="icon"></div>
          <div class="info">
            <div class="info-item">
              <div class="title">{{item.VNAME}}</div>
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
          <u-button v-if="item.ISREPNUM == '1'" @click="toDetail(index)" shape="circle" type="info" size="mini">报号详情</u-button>
          <u-button v-else @click="openUpdate(index)" shape="circle" type="primary" size="mini">报号</u-button>
        </div>
      </div>
      <noMore v-if="total == dataList.length" />
    </div>
    <noData v-else />
    <!-- <u-select v-model="show" :list="list" label-name="LABEL" value-name="VALUE" @confirm="updateNO"></u-select> -->
    <u-popup v-model="show" mode="bottom">
      <view class="baohao">
        <div class="content" v-for="(item,index) in carArea" :key="index">
          <div class="content-item">
            <div class="label">片区</div>
            <div class="value">{{item.AREA}}</div>
          </div>
          <div class="content-item">
            <div class="label">报号方式</div>
            <div class="value">
              <u-radio-group v-model="item.selectType" size="30rpx">
                <u-radio v-for="(item2, index2) in list" :key="index2" :name="item2.VALUE">{{item2.LABEL}}</u-radio>
              </u-radio-group>
            </div>
          </div>
        </div>
        <u-button @click="updateNO" shape="circle" type="primary">提交</u-button>
      </view>
    </u-popup>
    <u-back-top :scroll-top="scrollTop" :iconStyle="{fontSize: '22px',color:'#007aff'}"></u-back-top>
  </div>
</template>

<script setup>
import { onLoad, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed, getCurrentInstance } from "vue"
import { getCars, getCarsArea, saveCheckCar } from "@/api/JDWL/updateNO"
import useFormStore from "@/store/form"
const useForm = useFormStore()

const {
  proxy,
  appContext: {
    config: {
      globalProperties: global
    }
  }
} = getCurrentInstance();

const queryData = ref({
  TABLEINFO: "",
  PAGENUM: 1,
  PAGESIZE: 10,
  MODULEID: "",
  PAGEID: ""
})

const keyword = ref("")
const searchKeyword = () => {
  queryData.value.VNAME = keyword.value
  queryData.value.PAGENUM = 1
  getData()
}

const dataList = ref([])
const total = ref(0)
const getData = (marge = false) => {
  uni.showLoading({
    title: '加载中',
  })
  getCars(queryData.value).then(res => {
    if (marge) {
      dataList.value = [...dataList.value, ...res.RESULT.RECORDS]
    } else {
      dataList.value = res.RESULT.RECORDS
    }
    total.value = res.RESULT.TOTAL
  }).finally(() => {
    uni.$off('reload_updateno_list')
    uni.$once('reload_updateno_list', () => {
      getData()
    })
    uni.stopPullDownRefresh()
  })
}

const { carsort } = proxy.useDict("carsort")
const list = ref([]) // 报号类型
const show = ref(false)
const updateIndex = ref("") // 报号数据下标
const carArea = ref([]) // 车辆可报号片区
const openUpdate = index => {
  updateIndex.value = index
  let bhtype = dataList.value[index]
  getCarsArea({
    PK_CAR: bhtype.BILLNO,
    CARNO: bhtype.VNAME
  }).then(res => {
    carArea.value = res.RESULT.map(el => {
      el.selectType = "4"
      return el
    })
    let { NEWCAR, VIP, EXCHANGE, SCORE } = bhtype
    let arr = []
    if (res.RESULT.length > 1) arr.push({ COLOR: "primary", LABEL: "不报号", VALUE: "-1" })
    for (let i = 0; i < carsort.value.length; i++) {
      const el = carsort.value[i];
      if (NEWCAR == '1' && el.VALUE == '0') {
        arr.push(el)
      } else if (EXCHANGE == '1' && el.VALUE == '1') {
        arr.push(el)
      } else if (SCORE > 0 && el.VALUE == '2') {
        arr.push(el)
      } else if (VIP == '1' && el.VALUE == '3') {
        arr.push(el)
      } else if (el.VALUE == '4') {
        arr.push(el)
      } else {
        continue
      }
    }
    if (carArea.value.length == 1 && arr.length == '1') {
      carArea.value[0].selectType = arr[0].VALUE
      return updateNO()
    }
    list.value = arr
    show.value = true
  })
}

/** 旧方法 */
const updateNO_base = val => {
  let { value } = val[0]
  let data = dataList.value[updateIndex.value]
  uni.showLoading({
    title: '提交中',
  })
  saveCheckCar({
    PK_AREA: data.PK_AREA,
    AREA: data.AREA,
    CARNO: data.VNAME,
    PK_CAR: data.BILLNO,
    PK_OWNER: data.PKOWNER,
    OWNER: data.OWNERSHIP,
    NEWCAR: value == '0' ? '1' : "0",
    EXCHANGE: value == '1' ? '1' : "0",
    SCORE: value == '2' ? '1' : "0",
    VIP: value == '3' ? '1' : "0",
  }).then(res => {
    global.$_showToast('提交成功')
    setTimeout(() => {
      searchKeyword()
      // uni.$emit('reload')
      // uni.navigateBack()
    }, 2000)
  })
}

const updateNO = () => {
  let data = [],
    row = dataList.value[updateIndex.value]
  let bhArr = carArea.value.filter(el => el.selectType != '-1')
  if (bhArr.length == 0) return uni.showToast({
    title: '请至少报号一个片区',
    icon: 'none',
  })
  bhArr.forEach(el => {
    let { selectType, PK_AREA, AREA, } = el,
      { PKOWNER, VNAME, OWNERSHIP, BILLNO } = row
    data.push({
      PK_AREA: PK_AREA,
      AREA: AREA,
      CARNO: VNAME,
      PK_CAR: BILLNO,
      PK_OWNER: PKOWNER,
      OWNER: OWNERSHIP,
      NEWCAR: selectType == '0' ? '1' : "0",
      EXCHANGE: selectType == '1' ? '1' : "0",
      SCORE: selectType == '2' ? '1' : "0",
      VIP: selectType == '3' ? '1' : "0",
    })
  });
  uni.showLoading({
    title: '提交中',
  })
  saveCheckCar(data).then(res => {
    show.value = false
    global.$_showToast('提交成功')
    setTimeout(() => {
      searchKeyword()
    }, 2000)
  })
}

const toDetail = index => {
  let data = dataList.value[index]
  useForm.setDetail(data)
  uni.navigateTo({ url: '/pages/JDWL/updateNO/detail' })
}

const getQueue = () => {
  uni.navigateTo({ url: '/pages/JDWL/updateNO/baseQueue' })
}

onLoad(() => {
  getData()
})
onPullDownRefresh(() => {
  searchKeyword()
})
const getNext = () => {
  if (dataList.value.length >= total.value) return
  queryData.value.PAGENUM++;
  getData(true)
}
onReachBottom(() => {
  getNext()
})
const scrollTop = ref(0)
onPageScroll((e) => {
  scrollTop.value = e.scrollTop;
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
      align-items: center;
      .info {
        &-item {
          display: flex;
          align-items: flex-start;
          .title {
            font-weight: bold;
            font-size: 26rpx;
          }
          .label {
            width: 120rpx;
          }
          .value {
            width: calc(100% - 120rpx);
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
.baohao {
  padding: 30rpx;
  .content {
    padding: 0;
    border-bottom: 2rpx solid $border-color;
    &:last-child {
      border-bottom: none;
    }
    &-item {
      display: flex;
      align-items: stretch;
      font-size: 30rpx;
      padding: 14rpx 20rpx;
      .label,
      .value {
        font-size: 30rpx;
      }
    }
  }
}
</style>
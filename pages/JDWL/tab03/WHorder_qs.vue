<template>
  <view class="detail waybill">
    <view class="mater-wrap bg-white">
      <view class="title mb-20">货物信息</view>
      <view class="row-config mb-40" v-for="(item,index) in dataList" :key="index">
        <view class="order-box " @click="item.isCheck = !item.isCheck ">
          <view class="left">发货单号：{{ item.ORDERCODE }}</view>
          <!-- <div :class="['right',item.ISSIGN=='0'?'error':'success']">{{item.OUTBOUND ==''?'待出库':item.ISSIGN=='0'?'待签收':'已签收'}}</div> -->
        </view>
        <!-- 循环子表 -->
        <view class="material1">
          <!-- <view v-for="subRow in row.SUBLIST" class="material-alone"> -->
          <view class="material1-subtitle">
            <image src="/static/home/box.png" mode="" class="material1-subtitle-icon"></image>
            物料信息
          </view>
          <view class="material1-matter" v-for="(mi,mindex) in item.SUBLIST" :key="mindex">
            <view class="material1-vessel">
              <view class="material1-vessel-flex material1-val2">
                <view class="material1-label">单号</view>
                <view class="">:</view>
                <view class="material1-value pl-10">{{ mi.BILLNO  }}</view>
              </view>
            </view>
            <view class="material1-vessel">
              <view class="material1-vessel-flex material1-val2">
                <view class="material1-label">物料</view>
                <view class="">:</view>
                <view class="material1-value pl-10">{{ mi.MATERIALNAME  }}</view>
              </view>
            </view>
            <view class="material1-vessel">
              <view class="material1-vessel-flex material1-val2">
                <view class="material1-label">物料规格</view>
                <view class="">:</view>
                <view class="material1-value pl-10">{{ mi.MATSPEC  }}</view>
              </view>
            </view>
            <view class="material1-vessel">
              <view class="material1-vessel-flex material1-val2">
                <view class="material1-label">货物数量</view>
                <view class="">:</view>
                <view class="material1-value pl-10">{{ mi.NNUM  }}</view>
              </view>
            </view>
            <view class="material1-vessel">
              <view class="material1-vessel-flex material1-val2">
                <view class="material1-label">货物重量</view>
                <view class="">:</view>
                <view class="material1-value pl-10">{{ mi.TRANSNUM  }}</view>
              </view>
            </view>
            <view class="material1-vessel">
              <view class="material1-vessel-flex material1-val2">
                <view class="material1-label">重量单位</view>
                <view class="">:</view>
                <view class="material1-value pl-10">{{ mi.TRANSUNIT  }}</view>
              </view>
            </view>
          </view>
        </view>

        <template v-if="item.ISSIGN == '0'">
          <!-- <view class="disflex justify-sb my-number">
            <view class="ExNumber-left">签收量</view>
            <view class="disflex">
              <u-number-box v-model="item.TOTALNUM" bg-color="#fff" size="32" :positive-integer="false" color="red"></u-number-box>
            </view>
          </view> -->
          <view class="disflex justify-sb my-number">
            <view class="label">上传出库单</view>
            <view class="disflex">
              <u-upload @on-change="val=>chang(index,val)" @on-remove="val=>remove(index,val)" :action="action" :auto-upload="true" max-count="5" :header="header" :form-data="formData" :name="name" :file-list="item.PICArr" :upload="upload"></u-upload>
            </view>
          </view>
          <view class="disflex justify-sb my-number">
            <view class="label">备注</view>
            <view style="width: 500rpx;">
              <u-input v-model="item.VMENO" type="textarea" :border="true" />
            </view>
          </view>
          <!-- <view class="disflex justify-sb" v-if="item.OUTBOUND">
            <view class="fixed-btn" @click="SubmitEvent(index)">提交</view>
          </view> -->
        </template>
        <template v-else>
          <!-- <view class="disflex justify-sb my-number">
            <view class="ExNumber-left">签收量</view>
            <view class="disflex ExNumber-left">{{item.TOTALNUM}}</view>
          </view> -->
          <view class="disflex justify-sb my-number">
            <view class="label">出库单</view>
            <view class="disflex">
              <ImagePreview :src="item.PIC" />
            </view>
          </view>
          <view class="disflex justify-sb my-number">
            <view class="label">备注</view>
            <view style="width: 500rpx;">{{item.VMENO}}</view>
          </view>
        </template>
      </view>
      <view class="fixed-btn" @click="SubmitEvent">提交</view>
    </view>
  </view>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed, getCurrentInstance } from "vue"
import ImagePreview from "@/components/Upload/preview"

const {
  appContext: {
    config: {
      globalProperties: global
    }
  }
} = getCurrentInstance();

const FormValue = ref({})
const pageType = ref(1) // 是1签收，2原发录入
const orderId = ref("")
const getDataUrl = ref("")
const dataList = ref("")
const getData = () => {
  uni.showLoading({
    title: '加载中',
  })
  global.$axios(getDataUrl.value, {
    BILLNO: orderId.value
  }).then(res => {
    let mData = res.RESULT
    mData.sort((a, b) => {
      return a.ISSIGN - b.ISSIGN
    })
    mData.forEach(el => {
      el.isCheck = false
      el.PICArr = el.PIC ? el.PIC.split(",") : []
      el.TOTALNUM = el.SUBLIST[0].TRANSNUM
      el.VMENO = ""
    })
    dataList.value = mData
  })
}

function setSuffix(suffix, row) {
  if (!suffix) return ''
  if (suffix.includes('@')) {
    let id = suffix.replace('@', '');
    return row[id]
  } else {
    suffix
  }
}

const action = ref(getApp().globalData.BaseURL + "/eos-api/sys/file/upload")
const name = ref("file")
const formData = ref({
  BILLFROM: "0"
})
const header = ref({
  Authorization: 'Bearer ' + getApp().globalData.Token
})
const chang = (index, updateRes) => {
  let data = JSON.parse(updateRes.data)
  if (data.SUCCESS) {
    let url = data.RESULT.FILEPATH
    dataList.value[index].PICArr.push(resetFileName(url))
  } else {
    uni.showToast({
      title: `图片上传失败:${data.Message}`,
      duration: 2000,
      icon: "none",
    });
  }
}
const remove = (index, removeRes) => {
  dataList.value[index].PICArr.splice(removeRes)
}
function resetFileName(url) {
  return url.substr(0, 4) == 'http' || url.charAt(0) == '/' ? url : `/${url}`
}

const getLocation = (cfg) => {
  uni.getLocation({
    type: "gcj02",
    geocode: true, // 是否解析地址信息
    success: res => {
      let { province, city, district, poiName } = res.address
      let address = province + city + district + poiName,
        latLon = res.longitude + ',' + res.latitude;
      FormValue.value.address = address
      FormValue.value.COORDINATE = latLon
    },
    fail: (err) => {
      console.log("address:", err)
    },
  });
}

const SubmitEvent = () => {
  for (let i = 0; i < dataList.value.length; i++) {
    const el = dataList.value[i];
    if (el.PICArr.length == 0) return uni.showToast({
      title: '请上传出库单图片',
      icon: 'none',
    })
  }
  let URL = '/tms/tmsTransportOpen/outCheck';
  let data = {
    NODE: '90', // 90 司机签收，  95货主签收
    BILLNO: orderId.value,
    // ORDERCODE: row.ORDERCODE,
    COORDINATE: FormValue.value.COORDINATE,
    LOADPOINTDESC: FormValue.value.address,
    SIGNSTATUS: "1",
    // SIGNURL: row.PICArr.join(','),
    // VMEMO: row.VMENO,
    SIGNLIST: dataList.value,
  }
  // let matersList = row.SUBLIST
  // let newSub = []
  // matersList.forEach(i => {
  //   let tnt = {
  //     BILLNO: i.BILLNO,
  //     PK_ORDER: i.PK_ORDER,
  //     PK_ORDERDTL: i.PK_ORDERDTL,
  //     "SIGNNUM": row.TOTALNUM + '',
  //     "GROSS": i.GROSS + '',
  //     "TARE": i.TARE + '',
  //     "SUTTLE": i.SUTTLE + '',
  //   }
  //   newSub.push(tnt)
  // })
  // data.SIGNLIST = newSub

  global.$axios(URL, data, 'POST').then(res => {
    global.$_showToast('提交成功')
    dataList.value = []
    setTimeout(() => {
      uni.$emit('reload')
      uni.navigateBack()
    }, 2000)
  })
}

onLoad(params => {
  orderId.value = params.BILLNO
  getDataUrl.value = params.url
  getData()
  getLocation()
})
</script>
<style lang="scss" scoped>
.mater-wrap {
  border-radius: $borderR;
  padding: $padding;
  margin: $pageLFP;
  .title {
    font-weight: 600;
  }
}
.row-config {
  background-color: #f5f7fb;
  border-radius: $listMB;

  .order-box {
    background-color: #ebf1f6;
    padding: $padding;
    border-radius: 12rpx 12rpx 0 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .right {
      text-align: right;
    }
  }
}
.my-number {
  padding: 20rpx;
  .ExNumber-left {
    color: $red;
    flex-shrink: 0;
  }
}

.fixed-btn {
  width: 100%;
  padding: 20rpx;
  background-color: $primary;
  text-align: center;
  font-size: 32rpx;
  color: #fff;
}
.error {
  color: $red;
}
.success {
  color: $green;
}

.material1 {
  background: #f2f6fc;
  border-radius: 6rpx;
  border-top: 14rpx solid #d8e3f9;
  margin-bottom: 20rpx;

  &-alone {
    border-top: 14rpx solid #d8e3f9;
    background: #f2f6fc;
    margin-bottom: 20rpx;
  }

  &-subtitle {
    font-size: 20rpx;
    font-weight: 500;
    color: #081834;
    width: 200rpx;
    height: 40rpx;
    background-color: #d8e3f9;
    position: relative;
    // line-height: 30rpx;
    padding: 0 20rpx 10rpx 20rpx;
    display: flex;
    align-items: center;

    &-icon {
      width: 22rpx;
      height: 22rpx;
      margin-right: 10rpx;
    }
  }

  &-subtitle::after {
    content: "";
    width: 0;
    height: 0;
    position: absolute;
    right: 0;
    bottom: 0;
    border: 20rpx solid #f2f6fc;
    border-top-color: transparent;
    border-left-color: transparent;
  }

  &-matter {
    padding: 20rpx;
    justify-content: space-between;
    display: flex;
    flex-wrap: wrap;

    &.borderB {
      border-bottom: 1rpx solid #c3c3c3;
      padding-bottom: 0;
    }
  }

  &-val1 {
    width: 309rpx;
  }

  &-val2 {
    width: 618rpx;
  }

  &-vessel {
    display: flex;
    align-items: center;
    margin-bottom: 14rpx;

    &-flex {
      display: flex;
    }
  }

  &-label {
    width: 120rpx;
    font-size: 24rpx;
    font-weight: 400;
    color: #636363;
    flex-shrink: 0;
    display: inline-block;
    text-align: justify;
    text-align-last: justify;
  }

  &-value {
    font-size: 24rpx;
    font-weight: 500;
    color: #000000;
  }

  &-residue {
    font-size: 24rpx;
    font-weight: 500;
    color: #8e9093;
    flex-shrink: 0;
    margin: 0 4rpx 0 26rpx;
  }

  &-parcent {
    font-size: 32rpx;
    font-weight: bold;
    color: #18191b;
  }
}
</style>
<template>
  <div>

    <view class="material1">
      <view class="material1-subtitle">
        <image src="/static/home/box.png" mode="" class="material1-subtitle-icon"></image>
        物料信息
      </view>
      <view class="material1-matter" v-for="(mi,mindex) in form.SUBLIST" :key="mindex">
        <view class="material1-vessel">
          <view class="material1-vessel-flex material1-val2">
            <view class="material1-label">单号</view>
            <view class="">:</view>
            <view class="material1-value pl-10">{{ mi.BILLNO }}</view>
          </view>
        </view>
        <view class="material1-vessel">
          <view class="material1-vessel-flex material1-val2">
            <view class="material1-label">物料</view>
            <view class="">:</view>
            <view class="material1-value pl-10">{{ mi.MATERIALNAME }}</view>
          </view>
        </view>
        <view class="material1-vessel">
          <view class="material1-vessel-flex material1-val2">
            <view class="material1-label">物料规格</view>
            <view class="">:</view>
            <view class="material1-value pl-10">{{ mi.MATSPEC }}</view>
          </view>
        </view>
        <view class="material1-vessel">
          <view class="material1-vessel-flex material1-val2">
            <view class="material1-label">货物数量</view>
            <view class="">:</view>
            <view class="material1-value pl-10">{{ mi.NNUM }}</view>
          </view>
        </view>
        <view class="material1-vessel">
          <view class="material1-vessel-flex material1-val2">
            <view class="material1-label">货物重量</view>
            <view class="">:</view>
            <view class="material1-value pl-10">{{ mi.TRANSNUM }}</view>
          </view>
        </view>
        <view class="material1-vessel">
          <view class="material1-vessel-flex material1-val2">
            <view class="material1-label">重量单位</view>
            <view class="">:</view>
            <view class="material1-value pl-10">{{ mi.TRANSUNIT }}</view>
          </view>
        </view>
      </view>
    </view>

  </div>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed } from "vue"
import request from "@/common/axios"

const BILLNO = ref("")
const data = ref([])
const form = ref({})

const InitForm = () => {
  let firstData = data.value[0]
  form.value.DEPUTE_DATE = firstData.DEPUTE_DATE
  form.value.SUBLIST = data.value
}

const getDetail = () => {
  uni.showLoading({
    title: '加载中',
  })
  request("/tms/subsidy/apply/preInfo", { BILLNO: BILLNO.value }).then(res => {
    data.value = res.RESULT
    InitForm()
  })
}

onLoad((params) => {
  BILLNO.value = params.BILLNO
  getDetail()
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
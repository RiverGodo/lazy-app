<template>
  <div class="form">
    <MasterForm ref="FormRef" v-model="form" :mConfig="MConfig" :sConfig="[]" :sformValue="{}" detail />
    <view class="material1">
      <view class="material1-subtitle">
        <image src="/static/home/box.png" mode="" class="material1-subtitle-icon"></image>
        物料信息
      </view>
      <view class="material1-matter subitem" v-for="(mi,mindex) in form.SUBLIST" :key="mindex">
        <view class="material1-vessel">
          <view class="material1-vessel-flex material1-val2">
            <view class="material1-label">出库单号</view>
            <view class="">:</view>
            <view class="material1-value pl-10">{{ mi.OUT_NO }}</view>
          </view>
        </view>
        <view class="material1-vessel">
          <view class="material1-vessel-flex material1-val2">
            <view class="material1-label">出库日期</view>
            <view class="">:</view>
            <view class="material1-value pl-10">{{ mi.OUT_DATE }}</view>
          </view>
        </view>
        <view class="material1-vessel">
          <view class="material1-vessel-flex material1-val2">
            <view class="material1-label require">出库单图片</view>
            <view class="">:</view>
            <view class="material1-value pl-10">
              <ImagePreview :src="mi.OUT_PIC" />
            </view>
          </view>
        </view>
        <view class="material1">
          <view class="material1-subtitle">
            <image src="/static/home/box.png" mode="" class="material1-subtitle-icon"></image>
            发货单物料
          </view>
          <view class="material1-matter" v-for="(mis,misndex) in mi.SUBLIST" :key="misndex">
            <view class="material1-vessel">
              <view class="material1-vessel-flex material1-val2">
                <view class="material1-label">客户</view>
                <view class="">:</view>
                <view class="material1-value pl-10">{{ mis.RECVCOMPANY }}</view>
              </view>
            </view>
            <view class="material1-vessel">
              <view class="material1-vessel-flex material1-val2">
                <view class="material1-label">机台</view>
                <view class="">:</view>
                <view class="material1-value pl-10">{{ mis.STORDOCNAME }}</view>
              </view>
            </view>
            <view class="material1-vessel">
              <view class="material1-vessel-flex material1-val2">
                <view class="material1-label">重量</view>
                <view class="">:</view>
                <view class="material1-value pl-10">{{ mis.NNUM }}</view>
              </view>
            </view>
            <view class="material1-vessel">
              <view class="material1-vessel-flex material1-val2">
                <view class="material1-label">到货地址</view>
                <view class="">:</view>
                <view class="material1-value pl-10">{{ mis.RECVADDRESSDTL }}</view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </div>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed, getCurrentInstance } from "vue"
import { MConfig, getDetail } from "@/api/JDWL/finance/subsidy"
import MasterForm from "@/components/MasterForm"
import ImagePreview from "@/components/Upload/preview"
import { selectDictLabels } from "@/common"

const {
  proxy,
  appContext: {
    config: {
      globalProperties: global
    }
  }
} = getCurrentInstance();

const { SUBSIDYAPPLY_STATUS } = proxy.useDict("SUBSIDYAPPLY_STATUS")

const BILLNO = ref("")
const form = ref({})

const getData = () => {
  uni.showLoading({
    title: '加载中',
  })
  getDetail({
    BILLNO: BILLNO.value
  }).then(res => {
    console.log("🚀 ~ file: subsidyDetail.vue:34 ~ getData ~ res:", res)
    form.value = res.RESULT
  })
}
onLoad(params => {
  BILLNO.value = params.billno
  getData()
})
</script>
<style lang="scss" scoped>
.form {
  padding: 20rpx;
}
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
.subitem {
  border-bottom: 8rpx solid #fff;
  &:last-child {
    border-bottom: none;
  }
  .material1 {
    border: 2rpx solid #ccc;
  }
}
.require {
  position: relative;
  &::before {
    content: "*";
    color: red;
    position: absolute;
    left: -10rpx;
  }
}
</style>
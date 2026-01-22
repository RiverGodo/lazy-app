<template>
  <div class="page">
    <!-- 单据类别 -->
    <customChooser class="tabs" :list="types" label="label" value="value" :defaultValue="defaultValue" @change="clickCustomChooser" />
    <!-- 列表 -->
    <div class="list" v-if="dataList.length">
      <div class="list-item info" v-for="(item, index) in dataList" :key="index">
        <div class="info-item">
          <div class="label">派车单</div>
          <div class="value">{{item.PK_DISPATCH}}</div>
        </div>
        <template v-if="defaultValue == '1'">
          <div class="info-item">
            <div class="label">问题类型</div>
            <div class="value">{{ selectDictLabels(DAMAGE_TYPE, item.TYPE) }}</div>
          </div>
          <div class="info-item">
            <div class="label">问题原因</div>
            <div class="value">{{ item.REASON }}</div>
          </div>
          <div class="info-item">
            <div class="label">备注</div>
            <div class="value">{{item.REMARK }}</div>
          </div>
        </template>
        <template v-else>
          <div class="info-item" v-if="item.STATUS == '1'">
            <div class="label">是否确认</div>
            <div class="value">是</div>
          </div>
          <div class="info-item">
            <div class="label">损纸类型</div>
            <div class="value">{{ selectDictLabels(DAMAGE_TYPE, item.TYPE) }}</div>
          </div>
          <div class="info-item">
            <div class="label">损纸原因</div>
            <div class="value">{{ item.REASON }}</div>
          </div>
          <div class="info-item">
            <div class="label">重量</div>
            <div class="value">{{ item.WEIGHT }}吨</div>
          </div>
          <div class="info-item">
            <div class="label">金额</div>
            <div class="value">{{ item.MONEY }}元</div>
          </div>
          <div class="info-item">
            <div class="label">备注</div>
            <div class="value">{{ item.REMARK }}</div>
          </div>
          <div class="info-btn" v-if="item.STATUS =='0'">
            <u-button type="primary" size="mini" shape="circle" @click="signForOrder(index)">签字确认</u-button>
          </div>
        </template>
      </div>
    </div>
    <noData v-else />

    <u-popup v-model="show" mode="bottom">
      <SignFor @change="signok" />
    </u-popup>

  </div>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed, getCurrentInstance } from "vue"
import customChooser from "@/components/customChooser"
import request from "@/common/axios"
import { selectDictLabels } from "@/common"
import SignFor from "@/components/SignFor"

const {
  proxy,
  appContext: {
    config: {
      globalProperties: global
    }
  }
} = getCurrentInstance();

const { DAMAGE_TYPE } = proxy.useDict("DAMAGE_TYPE")

const types = reactive([
  { label: "问题单", value: "1", url: "/tms/tmsTransportProblem/getList" },
  { label: "损纸单", value: "2", url: "/tms/tmsTransportDamage/getPageList" }
])
const defaultValue = ref("1")
const getUrl = computed(() => defaultValue.value == '1' ? '/tms/tmsTransportProblem/getList' : '/tms/tmsTransportDamage/getPageList')
const clickCustomChooser = e => {
  defaultValue.value = e
  search()
}

const queryParams = ref({
  "PAGENUM": 1,
  "PAGESIZE": 10,
  // "PAGEID": getApp().globalData.activeMenuID.PAGEID
})
const dataList = ref([])
const total = ref(0)

const search = () => {
  queryParams.PAGENUM = 1
  getData()
}

const getData = (marge = false) => {
  uni.showLoading({
    title: '加载中',
  })
  request(getUrl.value, queryParams.value).then(res => {
    if (marge) {
      dataList.value = [...dataList.value, ...res.RESULT.RECORDS]
    } else {
      dataList.value = res.RESULT.RECORDS
    }
    total.value = res.RESULT.TOTAL
  }).catch(() => {
    dataList.value = []
  }).finally(() => {
    uni.stopPullDownRefresh()
  })
}

const show = ref(false)
const signforData = ref(null)
const signForOrder = index => {
  let row = dataList.value[index]
  signforData.value = row;
  show.value = true
}

const signok = res => {
  show.value = false
  let data = {
    BILLNO: signforData.value.BILLNO,
    PK_DISPATCH: signforData.value.PK_DISPATCH,
    PIC: res,
  }
  uni.showLoading({
    title: '加载中',
  })
  request("/bms/receiptDamage/syncDriverConfirm", data).then(res => {
    global.$_showToast('提交成功')
    setTimeout(() => {
      search()
    }, 2000)
  })
}

onLoad(() => {
  getData()
})
onPullDownRefresh(() => {
  search()
})
</script>
<style lang="scss" scoped>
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
.info {
  &-item {
    font-size: 26rpx;
    display: flex;
    align-items: stretch;
    margin-bottom: 20rpx;
    // &:last-child {
    //   margin-bottom: 0;
    // }
    .label {
      width: 120rpx;
      margin-right: 20rpx;
      font-weight: bold;
    }
    .value {
      width: calc(100% - 140rpx);
    }
  }
  &-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between !important;
  }
}
</style>
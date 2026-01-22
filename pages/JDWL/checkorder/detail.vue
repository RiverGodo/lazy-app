<template>
  <div class="ul">
    <u-sticky>
      <div class="search">
        <u-search :showAction="true" actionText="搜索" :animation="true" bgColor="#FFFFFF" height="68" v-model="keyword" @change="searchKeyword" @search="searchKeyword" placeholder="请输入车号"></u-search>
      </div>
    </u-sticky>
    <template v-if="dataList.length > 0">
      <u-sticky>
        <div class="li head">
          <div class="li-item">序号</div>
          <div class="li-item">车主</div>
          <div class="li-item">车号</div>
          <div class="li-item">状态</div>
        </div>
      </u-sticky>
      <div :class="['li', item.SELSTATUS == '1'?'active':'']" v-for="(item,index) in dataList" :key="index">
        <div class="li-item">{{ item.LINESORT }} </div>
        <div class="li-item">{{ item.OWNER }}</div>
        <div class="li-item">{{ item.CARNO }}</div>
        <div class="li-item">{{ selectDictLabel(SELSTATUS, item.SELSTATUS)  }}</div>
      </div>
    </template>
    <noData v-else />
  </div>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed, getCurrentInstance } from "vue"
import { getCheckOrderDetail } from "@/api/JDWL/checkOrder"
import { selectDictLabel } from "@/common"
const { proxy } = getCurrentInstance();

const { SELSTATUS } = proxy.useDict("SELSTATUS")

const PK_AREA = ref("")
const AREA = ref("")

const dataList = ref([])
const getData = () => {
  uni.showLoading({
    title: '加载中',
  })
  getCheckOrderDetail({
    "PK_AREA": PK_AREA.value,
    "AREA": AREA.value
  }).then(res => {
    dataList.value = res.RESULT
  }).finally(() => {
    uni.stopPullDownRefresh()
  })
}

onLoad(params => {
  PK_AREA.value = params.PK_AREA
  AREA.value = params.AREA
  getData()
})
onPullDownRefresh(() => {
  getData()
})

</script>
<style lang="scss" scoped>
.ul {
  margin: 30rpx;
  font-size: 28rpx;
  border: 2rpx solid #ccc;
  background: #fff;
  .li {
    display: flex;
    align-items: stretch;
    border-bottom: 2rpx solid #ccc;
    &:last-child {
      border: none;
    }
    &.active {
      color: $uni-color-primary;
    }
    &-item {
      width: 25%;
      padding: 2rpx 4rpx;
      white-space: nowrap;
      border-right: 2rpx solid #ccc;
      &:last-child {
        border: none;
      }
    }
  }
}
</style>
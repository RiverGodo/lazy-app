<template>
  <div class="content">
    <u-sticky>
      <div class="search">
        <u-search :showAction="true" actionText="搜索" :animation="true" bgColor="#FFFFFF" height="68" v-model="keyword" @change="searchKeyword" @search="searchKeyword" :placeholder="placeholder"></u-search>
      </div>
    </u-sticky>

    <div class="list" v-if="dataList.length">
      <div class="list-item" v-for="(item,index) in dataList" :key="index">
        <div class="left">
          <div class="icon"></div>
          <div class="info">
            <div class="info-item">
              <div class="title">{{item.CARNO}}</div>
              <div class="area">{{item.AREA}}</div>
            </div>
            <div class="info-item">
              <div class="label">批次</div>
              <div class="value">第x批次</div>
            </div>
            <div class="info-item">
              <div class="label">时间</div>
              <div class="value"></div>
            </div>
            <div class="info-item">
              <div class="area">{{item.AREA}}</div>
            </div>
          </div>
        </div>
        <div class="right">
          <div class="btn">已报号</div>
        </div>
      </div>
      <noMore v-if="total == dataList.length" />
    </div>
    <noData v-else />
    <u-back-top :scroll-top="scrollTop" :iconStyle="{fontSize: '22px',color:'#007aff'}"></u-back-top>
  </div>

</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed } from "vue"
import { getUpdateNOHistiry } from "@/api/JDWL/updateNO"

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
  getUpdateNOHistiry(queryData.value).then(res => {
    if (marge) {
      dataList.value = [...dataList.value, ...res.RESULT]
    } else {
      dataList.value = res.RESULT
    }
    total.value = res.RESULT.TOTAL
  })
}
onLoad(() => {
  getData()
})

</script>
<style lang="scss" scoped>
</style>
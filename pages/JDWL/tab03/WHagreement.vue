// 路歌网货协议
<template>
  <div>
    <web-view :src="webURL" :update-title="false" :fullscreen="false" v-if="showWeb"></web-view>
  </div>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed } from "vue"
import { getSignUrl } from "@/api/JDWL/WH"

const BILLNO = ref("")
const showWeb = ref(false)
const webURL = ref()

const getUrl = () => {
  uni.showLoading({
    title: '加载中',
  })
  getSignUrl({
    BILLNO: BILLNO.value
  }).then(res => {
    webURL.value = res.RESULT.SKIPURL
    showWeb.value = true
  })
}

onLoad((params) => {
  BILLNO.value = params.BILLNO
  showWeb.value = false
  getUrl()
})
</script>
<style lang="scss" scoped>
</style>
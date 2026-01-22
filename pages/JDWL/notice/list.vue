// 通知中心
<template>
  <div>
    <!-- tabs -->
    <customChooser class="tabs" :list="typesList" label="VNAME" value="VCODE" :defaultValue="defaultValue" @change="tabsChange" />
    <!-- list -->
    <div class="list">
      <div class="list-item" v-for="(item,index) in List" :key="index" @click="detail(index)">
        <div class="title">
          <div>{{item.title}}</div>
          <div>{{item.BILLNO}}</div>
        </div>
        <div class="content">
          {{item.MESSAGE}}
        </div>
        <div class="foot">查看详情</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed, watch } from "vue"
import { getNoticeTypes, getNoticeTypesDTL, getNoticeList } from "@/api/JDWL/notice"
import customChooser from "@/components/customChooser"
import useFormStore from "@/store/form"
const formStore = useFormStore()

const defaultTypes = ref("")
const typesList = ref([])
const defaultValue = ref("")
const tabsSelect = ref(null)
const getTypes = () => {
  getNoticeTypes().then(res => {
    typesList.value = res.RESULT
    defaultValue.value = res.RESULT[0].VCODE || ''
    tabsSelect.value = res.RESULT[0]
  })
}
const subTypes = ref([])
const getSubTypes = () => {
  getNoticeTypesDTL({
    BILLNO: tabsSelect.value.BILLNO,
    VCODE: defaultValue.value
  }).then(res => {
    subTypes.value = res.RESULT
  })
}
watch(defaultValue, val => {
  if (val == '') return
  let data = typesList.value.find(el => el.VCODE == val)
  tabsSelect.value = data
  getSubTypes()
  getData()
}, {
  immediate: true
})

const tabsChange = e => {
  defaultValue.value = e
}

const List = ref([])
const total = ref(0)
const getData = () => {
  getNoticeList({
    TYPE: defaultValue.value
  }).then(res => {
    List.value = res.RESULT.RECORDS
    total.value = res.RESULT.TOTAL
  })
}

const detail = index => {
  let row = List.value[index]
  formStore.setDetail(row)
  uni.navigateTo({ url: '/pages/JDWL/notice/detail' })
}

onLoad(() => {
  getTypes()
})

</script>
<style lang="scss" scoped>
.tabs {
  padding: 10rpx;
}
</style>
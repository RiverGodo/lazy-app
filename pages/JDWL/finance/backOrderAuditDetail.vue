<template>
  <div class="page">
    <!-- 单据类别 -->
    <customChooser class="tabs" :list="types" label="label" value="value" :defaultValue="defaultValue" @change="clickCustomChooser" />
    <!-- 列表 -->
    <div class="list" v-if="dataList.length">
      <div class="list-item" v-for="(item, index) in dataList" :key="index" @click="handleDatail(index)">
        <div class="info-item">
          <div class="title">{{item.VNAME}}</div>
          <div class="area">{{item.AREA}}</div>
        </div>
        <template v-if="defaultValue == '1'">
          <div class="info-item">
            <div class="label">问题类型</div>
            <div class="value">{{item.PROBLEM_TYPE}}</div>
          </div>
          <div class="info-item">
            <div class="label">问题原因</div>
            <div class="value">{{item.PROBLEM_DESC }}</div>
          </div>
          <div class="info-item">
            <div class="label">备注</div>
            <div class="value">{{item.PROBLEM_REMARK }}</div>
          </div>
        </template>
        <template v-else>
          <div class="info-item">
            <div class="label">损纸类型</div>
            <div class="value">{{item.DAMAGE_TYPE}}</div>
          </div>
          <div class="info-item">
            <div class="label">损纸原因</div>
            <div class="value">{{item.LOADWEIGHT }}</div>
          </div>
          <div class="info-item">
            <div class="label">重量</div>
            <div class="value">{{item.DAMAGE_WEIGHT }}</div>
          </div>
          <div class="info-item">
            <div class="label">金额</div>
            <div class="value">{{item.DAMAGE_MONEY }}</div>
          </div>
          <div class="info-item">
            <div class="label">备注</div>
            <div class="value">{{item.DAMAGE_REMARK }}</div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed } from "vue"
import customChooser from "@/components/customChooser"
import { getBackOrderList } from "@/api/JDWL/finance"

const types = reactive([
  { label: "问题单", value: "1" },
  { label: "损纸单", value: "2" }
])
const defaultValue = ref("1")
const clickCustomChooser = e => {
  defaultValue.value = e
  search()
}

const queryParams = ref({
  "PAGENUM": 1,
  "PAGESIZE": 10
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
  getBackOrderList(queryParams.value).then(res => {
    if (marge) {
      dataList.value = [...dataList.value, ...res.RESULT.RECORDS]
    } else {
      dataList.value = res.RESULT.RECORDS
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
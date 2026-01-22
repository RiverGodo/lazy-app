 <template>
  <div class="list">
    <!-- 片区 -->
    <customChooser class="tabs" :list="allLineList" label="AREA" value="PK_AREA" :defaultValue="defaultValue" @change="clickCustomChooser" />

    <!-- 搜索 -->
    <u-sticky>
      <div class="search">
        <u-search :showAction="true" actionText="搜索" :animation="true" bgColor="#FFFFFF" height="68" v-model="keyword" @change="searchKeyword" @search="searchKeyword" placeholder="请输入车号"></u-search>
      </div>
    </u-sticky>

    <template v-if="dataList.length > 0">
      <div class="ul">
        <div class="li head">
          <div class="li-item no">序号</div>
          <div class="li-item">车号</div>
          <div class="li-item">车主</div>
        </div>
        <div :class="['li', item.SELSTATUS == '1'?'active':'']" v-for="(item,index) in dataList" :key="index">
          <div class="li-item no">{{ item.SORT }} </div>
          <div class="li-item">{{ item.VNAME }}</div>
          <div class="li-item">{{ item.OWNERSHIP }}</div>
        </div>
      </div>
    </template>
    <noData v-else />
    <u-back-top :scroll-top="scrollTop" :iconStyle="{fontSize: '22px',color:'#007aff'}"></u-back-top>
  </div>
</template>
 
 <script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed } from "vue"
import { getQueueArea, getBaseQueue } from "@/api/JDWL/updateNO"
import customChooser from "@/components/customChooser"

const allLineList = ref([])
const defaultValue = ref(null)
const customChooserVal = ref(null)
const customChooserName = ref("")
const clickCustomChooser = (e) => {
  customChooserVal.value = e
  customChooserName.value = allLineList.value.find(el => el.PK_AREA == e).AREA
  getData()
}

const queryList = () => {
  uni.showLoading({
    title: '加载中',
  })
  getQueueArea().then(res => {
    allLineList.value = res.RESULT
    if (res.RESULT.length) {
      defaultValue.value = allLineList.value[0].PK_AREA
      customChooserVal.value = allLineList.value[0].PK_AREA
      customChooserName.value = allLineList.value[0].AREA
      getData()
    }
  })
}

const keyword = ref("")
const searchKeyword = () => {
  getData()
}

const dataList = ref([])
const getData = () => {
  uni.showLoading({
    title: '加载中',
  })
  getBaseQueue({
    PK_AREA: customChooserVal.value,
    CARNO: keyword.value
  }).then(res => {
    dataList.value = res.RESULT
  }).catch(() => {
    dataList.value = []
  }).finally(() => {
    uni.stopPullDownRefresh()
  })
}

onLoad(() => {
  queryList()
})
onPullDownRefresh(() => {
  getData()
})
const scrollTop = ref(0)
onPageScroll((e) => {
  scrollTop.value = e.scrollTop;
})
 </script>
 <style lang="scss" scoped>
.tabs {
  padding: 10rpx;
}
.search {
  background: #fff;
}
.ul {
  margin: 30rpx;
  font-size: 28rpx;
  border: 2rpx solid #ccc;
  background: #fff;
  .li {
    display: flex;
    align-items: stretch;
    border-bottom: 2rpx solid #ccc;
    &:nth-child(odd) {
      background: rgba($color: #2c76ff, $alpha: 0.1);
    }
    &:last-child {
      border: none;
    }
    &.active {
      color: $uni-color-primary;
    }
    &-item {
      width: 100%;
      padding: 4rpx 8rpx;
      text-overflow: ellipsis;
      white-space: nowrap;
      border-right: 2rpx solid #ccc;
      overflow: hidden;
      &.no {
        width: 180rpx;
      }
      &:last-child {
        border: none;
      }
    }
  }
}
</style>
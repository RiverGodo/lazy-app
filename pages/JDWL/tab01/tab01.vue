<template>
  <view class="home">
    <view class="gradualEnveloping">
      <view class="content">
        <view class="disflex justify-sb top">
          <view class="top-left disflex justify-sb" @click="goPage(leftTopMenu[0])">
            <view>
              <view class="top-title">订阅货源</view>
              <view class="top-explain">今日新增</view>
              <view class="top-explain">货源0单等你来抢！</view>
            </view>
            <view>
              <image src="/static/home/top-left.png" mode="" class="icon-plus"></image>
            </view>
          </view>
          <view class="top-right disflex justify-sb" @click="goPage(rightTopMenu[0])">
            <view>
              <view class="top-title">交易大厅</view>
              <view class="top-explain">您有0单</view>
              <view class="top-explain">正在竞价中...</view>
            </view>
            <view>
              <image src="/static/home/top-right.png" mode="" class="icon-plus"></image>
            </view>
          </view>
        </view>
        <view class="skipArea">
          <view class="skipArea-item" @click="goPage(item)" v-for="item in entryMenu" :key="item.BILLNO">
            <image v-if="item.META.VIMG" :src=" '/static/home/' +item.META.VIMG " mode="" class="skipArea-img"></image>
            <view class="skipArea-text">{{ item.NAME }}</view>
          </view>
        </view>
        <view class="inform disflex justify-sb">
          <image src="/static/home/trumpet.png" mode="" class="inform-img"></image>
          <text>公告信息</text>
          <!-- <image src="/static/home/rightArrow.png" mode="" class="inform-img1"></image> -->
          <text></text>
        </view>
      </view>
    </view>
    <homeList v-if="listConfig.BILLNO" :MODULEID="listConfig.BILLNO" :PAGEID="listConfig.ACTION" :operationalMotion="operationalMotion" />
  </view>
</template>

<script setup>
import {
  onLoad,
  onShow,
  onTabItemTap,
  onPullDownRefresh,
  onReachBottom,
  onNavigationBarButtonTap,
} from '@dcloudio/uni-app'
import {
  ref,
  reactive,
  computed,
  watch,
  getCurrentInstance
} from 'vue';

import {
  getForm,
  getShowCol,
  getFormValue
} from '@/common/form.js'

import useUserStore from '@/store/user.js'
const userStore = computed(() => useUserStore().userInfo)

import {
  goPage,
  getMyMenu
} from '@/common'


import commonTable from "@/components/table";
import noData from "@/components/noData/index.vue"
import homeList from "@/components/homeList.vue"


// const { proxy } = getCurrentInstance();
// const emit = defineEmits(["treeClick"]);

const {
  appContext: {
    config: {
      globalProperties: global
    }
  }
} = getCurrentInstance();

const menuList = ref([])
const entryMenu = ref([])
const leftTopMenu = ref([])
const rightTopMenu = ref([])

const chooseTab = ref('抢单')
const listConfig = ref({})
const titleConfig = ref({})
const scanConfig = ref({})
const operationalMotion = ref('')

import useTabStore from '@/store/menus.js'
const tab01Menu = computed(() => useTabStore().tab01)

onLoad(() => {
  let conifg = tab01Menu.value
  if (!conifg) return
  try {
    entryMenu.value = conifg.CHILDREN[2].CHILDREN
    leftTopMenu.value = conifg.CHILDREN[2].CHILDREN.filter(ele => ele.VCODE == 'GOODS')
    rightTopMenu.value = conifg.CHILDREN[2].CHILDREN.filter(ele => ele.VCODE == 'HALL')
    titleConfig.value = conifg.CHILDREN[0].CHILDREN; //标题栏信息
    if (userStore.value.CERTIFICATIONSTATUS == 1) {
      listConfig.value = conifg.CHILDREN[3];
    }
  } catch (e) {
    console.log(444, e);
  }
})


const commonData = ref({})
const showCOLUMNS = ref([])
const allCOLUMNS = ref([])
const showButton = ref([])
const allButton = ref([])
const SLOTCFG = ref(null)
const QUERY = ref([])

const queryForm = {}

const pageInfo = reactive({
  currentPage: 1,
  pageSize: 10,
  totalResult: 0,
  sortName: "",
  sortOrder: "",
});


// 下拉刷新
onPullDownRefresh(() => {
  // pageInfo.currentPage = 1
  // setTimeout(function() {
  // 	uni.stopPullDownRefresh();
  // }, 1000);
  // queryList()
  operationalMotion.value = 'onPullDownRefresh'

  uni.$on("clearOperationalMotion", res => {
    operationalMotion.value = ''
  })

})


/**
 * 点击标题栏按钮事件
 */
onNavigationBarButtonTap((e) => {
  // e.index==1 扫一扫   e.index==0  消息

  if (e.index == 1) {
    titleConfig.value.forEach(function (item, index) {
      //扫一扫， 获取扫一扫信息
      if (item.VCODE == "SYS") {
        //console.log("getListConfig",getListConfig(item));
        getListConfig(item);
      }
    });
  }

  if (e.index == 0) {
    titleConfig.value.forEach(function (item, index) {
      if (item.VCODE == "XSTZ") {
      console.log(11,item);
        goPage(item);
      }
    });
  }
})

const getListConfig = (item) => {
  let data = {
    MODULEID: item.BILLNO,
    PAGEID: item.ACTION,
  }
 

  global.$u.api.getConifg(data).then(res => {
    scanConfig.value = res.RESULT.MAINTABLE.length ? res.RESULT.MAINTABLE : [];
    uni.scanCode({
      success: function (res) {
        console.log("res1:", res)
        validateQrcode(res.result);
      }
    });
  })
}


const validateQrcode = (billno) => {
  let data = {
    BILLNO: billno,
  }
  const url = '/oms/app/tsdepute/validateQrcode'
  global.$axios(url, data, 'POST').then(res => {
    console.log("res2:", res)
    let billno = res.RESULT.BILLNO;
    let type = res.RESULT.TYPE;
    console.log("billno:", billno)
    scanConfig.value.forEach(function (item, index) {
      if (type == "2") {
        if (item.FIELD == 'DEF1') {
          getApp().globalData.activeMenuID = {
            "MODULEID": item.PK_MODULE,
            "PAGEID": item.BILLNO,
          }
          console.log("billno:", billno)
          uni.navigateTo({
            url: `/pages/common/detail/entrustQR?BILLNO=${billno}`
          })
        }
      } else {
        uni.showToast({
          title: '二维码无效！',
          icon: 'none'
        })
      }

    })
  }).catch(err => { })
}

// 加载更多
onReachBottom(() => {
  operationalMotion.value = 'onReachBottom'
})

</script>

<style scoped lang="scss">
// .gradualEnveloping {
// 	background: linear-gradient(to bottom, #D4E5FB, #F3F3F3);
// }

.home {
  background-color: #f3f3f3;

  .top {
    margin-bottom: 30rpx;
    color: #ffffff;
    font-size: 24rpx;
    font-weight: 400;

    &-left {
      // width: calc(55% - 10rpx);
      width: 400rpx;
      // height: 52rpx;
      background: linear-gradient(to right, #0b6fff, #2e8dfa);
      border-radius: 12rpx;
      padding: 28rpx;

      .icon-plus {
        max-width: 60rpx;
        height: 72rpx;
      }
    }

    &-right {
      width: 300rpx;
      // width: calc(46% - 10rpx);
      // height: 52rpx;
      background: linear-gradient(to right, #33bb93, #4bcaa2);
      border-radius: 12rpx;
      padding: 28rpx;

      .icon-plus {
        width: 80rpx;
        height: 80rpx;
      }
    }

    &-title {
      font-size: 32rpx;
      font-weight: bold;
      margin-bottom: 20rpx;
    }

    &-explain {
    }
  }

  .skipArea {
    margin-bottom: 30rpx;
    text-align: center;
    display: grid;
    grid-template-columns: 20% 20% 20% 20% 20%;

    // grid-column-gap: 20px;
    // grid-row-gap: 35rpx;
    &-item {
      // width: 20%;
      margin-bottom: 20rpx;
    }

    &-text {
      font-size: 24rpx;
      font-weight: 500;
      color: #091b36;
      margin-top: 12rpx;
    }

    &-img {
      width: 58rpx;
      height: 58rpx;
    }
  }

  .inform {
    height: 47rpx;
    background: rgba(1, 102, 255, 0.8);
    border-radius: 6rpx;
    padding: 12rpx 30rpx;
    font-size: 24rpx;
    font-weight: 500;
    color: #ffffff;
    line-height: 48rpx;
    // margin-bottom: 38rpx;

    &-img {
      width: 32rpx;
      height: 28rpx;
    }

    &-img1 {
      width: 13rpx;
      height: 21rpx;
    }
  }
}
</style>
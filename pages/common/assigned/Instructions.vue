<template>
	<view class="u-content">
		<!-- <u-parse :html="detailData.CONTENT"></u-parse> -->
		<view class="" v-html="detailData.NOTICECONTENT">
			
		</view>
	<!-- 	<u-button type="primary" shape="circle" @click=" $u.debounce(querenEvent(), 2000) "
			class="queren-btn">确认知晓
		</u-button> -->
		
	</view>
</template>

<script setup>
import { nextTick } from 'vue'
	import {
		onLoad,
		onShow,
		onHide,
		onPullDownRefresh,
		onReachBottom
	} from '@dcloudio/uni-app'
import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance
	} from 'vue';
const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
const imageViewer = reactive({
  visible: false,
  imageList: [],
  index: 0
})
const loading = ref(false)   //加载状态
const detailData = ref({})  //富文本内容
const queryId = ref('')
const querenEvent = () => {
	uni.navigateBack({
		url: '/pages/tab03/tab03',
			
	})
}
	onLoad((options) => {
		console.log("-----------")
		console.log('options', options)
		queryId.value = options.BILLNO
		search()
		//getCode()
	})
const search = () => {
  loading.value = true
  
  let Verify = "base/bdFactoryNotice/getFactoryNotice"
  let data = {
  	"PKBILLNO":queryId.value
  }
  global.$axios(Verify, data, 'POST').then((res) => {
  	console.log(res)
  			
  	loading.value = false
  	detailData.value = res.RESULT
  });
}

// search()
</script>

<style lang="scss" scoped>
	.u-content {
		margin-top: 10rpx;
		color: $u-content-color;
		font-size: 32rpx;
		line-height: 1.8;
		margin-bottom: 100rpx;
		// 标签形式无效
		p {
			color: $u-tips-color;
		}
		
	}
	.queren-btn{
		margin-bottom: 100rpx;
		
	}
</style>
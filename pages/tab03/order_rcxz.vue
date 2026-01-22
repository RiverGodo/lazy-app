<template>
	<view class="u-content">
		<!-- <u-parse :html="detailData.CONTENT"></u-parse> -->


		<view class="" v-html="detailData">
		</view>
	</view>
</template>

<script setup>
	import {
		nextTick
	} from 'vue'
	import {
		onLoad,
		onShow,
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
	onLoad((options) => {
		queryId.value = options.BILLNO
		queryUrl.value = options.url
		search();
	})
	const queryUrl = ref('')
	const queryId = ref('')
	const loading = ref(false) //加载状态
	const detailData = ref(null) //富文本内容
	const search = () => {
		loading.value = true
		let URL = "base/bdFactoryNotice/getFactoryNotice"
		let data = {
			PKBILLNO: queryId.value,
		}
		global.$axios(URL, data, 'POST').then((res) => {
			loading.value = false
			detailData.value = res.RESULT.NOTICECONTENT
		});
	}
	
</script>

<style lang="scss" scoped>
	.u-content {
		margin-top: 10rpx;
		color: $u-content-color;
		font-size: 32rpx;
		line-height: 1.8;

		// 标签形式无效
		p {
			color: $u-tips-color;
		}

	}
</style>
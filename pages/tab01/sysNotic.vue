<template>
	<view class="content currentBack">
		<view class="content-item mt-10" v-html="sysNoticContent">
		</view>
	<!-- 	<view class="mb-10 mt-10">异常图片：</view>
		<ImagePreview :src="sysNoticImg" /> -->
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
	import ImagePreview from "@/components/Upload/preview"
	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
	
	import indexStore from '@/store/index.js'
	
	const imageUrl = computed(()=> getApp().globalData.BaseURL )
	// const sysNoticContent = computed(() => indexStore().sysNoticContent)

	const sysNoticContent = computed(() => {
		return indexStore().sysNoticContent.includes('http')? indexStore().sysNoticContent : indexStore().sysNoticContent.replace(/<img src="/gi,`<img class="showImg" src="${imageUrl.value}`)
	})
	
	// const sysNoticImg = computed(() => indexStore().sysNoticImg ? indexStore().sysNoticImg.split(',') : [])
	const sysNoticImg = computed(() => indexStore().sysNoticImg)
	// const imageViewer = reactive({
	// 	visible: false,
	// 	imageList: [],
	// 	index: 0
	// })
	onLoad((options) => {
		// #ifdef APP-PLUS
		uni.setNavigationBarTitle({
			title: options.pageTitle
		});
		// #endif

	})
</script>

<style lang="scss" scoped>
	.noticImg {
		// :deep(.preview-item){
		// 	width: 50% !important;
		// }
	}

	.currentBack {
		overflow-x: auto;
	}
	:deep(.showImg){
		width: 100%;
		height: auto;
	}
</style>
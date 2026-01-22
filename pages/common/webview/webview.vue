<template>
	<view class="web-wrap">
		<web-view :src="webURL" :update-title="false" :fullscreen="false" v-if="showWeb"></web-view>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch
	} from 'vue';
	

	const showWeb = ref(false)
	const webURL = ref('')
	const linkMenu = getApp().globalData.linkMenu
	onLoad((params) => {
		webURL.value = linkMenu.VURL
		showWeb.value = true
		console.log('webview',linkMenu )
		
	})
</script>

<style lang="scss">
	.web-wrap{
		width: 100%;
		height: 100%;
	}
</style>
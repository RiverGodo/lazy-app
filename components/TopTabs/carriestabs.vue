<template>
	<view class="header disflex justify-sb">
		<view class="disflex">
			<view class="header-tabs " :class="currentTab == item.VALUE?'active':''" v-for="(item,index) in tabsList"
				:key="item.VALUE" @click="clickStatus(item.VALUE)">
				{{item.LABEL}}
			</view>
		</view>
		<view class="disflex header-screen" @click="filtrateBtn" v-if="hasQuery">筛选</view>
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
	const currentTab =ref(null)
	const emits = defineEmits(['tabsChange', 'queryChange']);

	const props = defineProps({
		tabsList: {
			type: Array,
			default: []
		},
		hasQuery: {
			type: Boolean,
			default: false
		}
	})
	
	currentTab.value = props.tabsList[0].VALUE

	const clickStatus = (t) => {
		currentTab.value = t 
		emits('tabsChange', t)
	}
	
	const filtrateBtn = () => {
		emits('queryChange')
	}
</script>

<style lang="scss">
	.header {
		position: -webkit-sticky;
		position: sticky;
		z-index: 999;
		top: 0;
		background: #FFFFFF;
		// box-shadow: 0rpx 0rpx 9rpx 0rpx rgba(73, 73, 73, 0.35);
		padding: 10rpx 36rpx 0 50rpx;
		margin-bottom: 15rpx;
		  width: 100%; /* 或者你可以设置一个固定的宽度，例如 500px */  
		    overflow-x: auto; /* 当内容超出容器宽度时显示横向滚动条 */  
		    white-space: nowrap; /* 防止内容换行 */  
		    box-sizing: border-box; /* 包括边框和填充在宽度计算中 */  
		    /* 可选的样式，用于美化滚动容器 */  
		    border: 1px solid #ccc;  
	
		&-tabs {
			font-size: 26rpx;
			font-weight: 400;
			color: rgba(0, 0, 0, 0.8);
			margin-right: 20rpx;
			padding-bottom: 20rpx;
			padding-top: 20rpx;
			&.active {
				font-size: 20rpx;
				font-weight: bold;
				color: #000000;
				border-bottom: 7rpx solid #2C76FF;
				border-radius: 3rpx;
			}
		}
		&-screen {
			padding-bottom: 20rpx;
			font-size: 26rpx;
			font-weight: 500;
			color: #2C76FF;
		}
	}
</style>
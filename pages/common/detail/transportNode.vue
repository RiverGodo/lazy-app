<template>
	<view>
		<view class="trip-wrap bg-white mt-20" id="box3">
		<u-time-line>
			<u-time-line-item v-for="item in stepsList">
				<!-- 此处自定义了左边内容，用一个图标替代 -->
				<template v-slot:node>
					<view class="u-node" :style="{background:item.time ?' #1864f8':'#ccc'}">
						<u-icon name="pushpin-fill" color="#fff" :size="24"></u-icon>
					</view>
				</template>
				<template v-slot:content>
					<view>
						<view class="u-order-title">{{ item.nodename }}</view>
						<view class="u-order-desc">
							{{ item.desc }}
						</view>
						<view class="u-order-time">{{ item.time }}</view>
						<view v-if="item.URL">
							<image class="u-order-img" :src="srcItem.includes('http')? srcItem : BaseURL+srcItem"
								mode="" v-for="srcItem in computedImage(item.URL)" @click="checkImage(srcItem)"></image>
						</view>
					</view>
				</template>
			</u-time-line-item>
		</u-time-line>
		</view>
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
	const stepsList = ref([])
	const protUrl = ref('')
	const PKBILLNO = ref('')
	const BILLSTATUS = ref('')
	onLoad((options) => {
		// let menuHeight = uni.getSystemInfoSync().screenHeight - uni.getSystemInfoSync().statusBarHeight - 150
		// scrollHeight.value = menuHeight
		// queryId.value = options.BILLNO
		// // console.log(getApp().globalData.BaseURL)
		// BaseURL.value = getApp().globalData.BaseURL
		// getPageConfig()
		console.log(options)
		protUrl.value = options.url
		PKBILLNO.value = options.PKBILLNO
		BILLSTATUS.value = options.BILLSTATUS
		getNode()
		
	})
	const getNode =()=>{
		let data = {
			// PK_SENDCAR: queryId.value,
			
			PK_BILLNO:PKBILLNO.value,
			PK_CLASS: PKBILLNO.value,
			PK_ORG:PKBILLNO.value,
			
		}
		global.$axios(protUrl.value, data, 'POST').then(res => {
			// let newList = res.RESULT.map(i => {
			// 	i.name = setExOrderStatus(i)
			// 	return i
			// })
			// stepsList.value = newList
			stepsList.value = res.RESULT
		})
	}
	
</script>

<style scoped lang="scss">
.trip-wrap {
		margin-top: 20rpx !important;
		border-radius: $borderR;
		padding: $padding;
		margin: $pageLFP;

		.map-btn {
			font-size: 20rpx;
			color: $primary;
			font-weight: 100;
			float: right;
		}

		.u-node {
			width: 44rpx;
			height: 44rpx;
			border-radius: 100rpx;
			display: flex;
			justify-content: center;
			align-items: center;
			background: #d0d0d0;
		}

		.u-order-title {
			color: #333333;
			font-weight: bold;
			font-size: 32rpx;
		}

		.u-order-desc {
			color: rgb(150, 150, 150);
			font-size: 28rpx;
			margin-bottom: 6rpx;
		}

		.u-order-time {
			color: rgb(200, 200, 200);
			font-size: 26rpx;
		}

		.u-order-img {
			width: 150rpx;
			height: 100rpx;
			border: 1rpx solid #ebf1f6;
			margin-top: 20rpx;
			border-radius: 6rpx;
		}
	}

</style>
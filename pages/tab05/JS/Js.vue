<template>
	<view class="mine">
		<view class="content">
	
			<view class="content-item">
				
				<view class="workbenc">
					<view v-for="item in moreServeList" :key="item.BILLLNO" @click="goPage(item)">
						
						
						
						<view class="disflex justify-sb triggerArea">
							<view class="disflex">
								<image v-if=" item.META.VIMG" :src="'/static/mine/'+ item.META.VIMG " mode=""
									class="wh30 mr-25"></image>
								<text class="workbencContent">{{item.NAME}}</text>
							</view>
							<image src="/static/mine/icon9.png" mode="" style="width:14rpx;height: 23rpx;"></image>
						</view>
						
						
						<!-- <view>
							<image v-if=" item.META.VIMG" :src="'/static/mine/'+ item.META.VIMG " mode=""
								class="moreServe-img"></image>
						</view>
						<view class="moreServe-text">{{ item.NAME }}</view> -->
					</view>
				</view>
			</view>

		</view>
	
	</view>
</template>

<script setup>
	import { onLoad, onShow  } from '@dcloudio/uni-app'
	import { ref, reactive, computed, watch } from 'vue';
	import {
		goPage
	} from '@/common'
	import {
		getMyMenu,
		getUrlParams
	} from '@/common'
	
	const version = ref('V 1.0.0')
	const oftenList = ref([])
	const moreServeList = ref([])
	onLoad((option)=>{
	    console.log('App onload =======',option)
		let AllMenu = getApp().globalData.menuConfig
		let conifg = getMyMenu(AllMenu, 'tab05')[0];
		let oftenList = getMyMenu(conifg.CHILDREN, 'OFTEN')[0].CHILDREN;
		moreServeList.value = getMyMenu(oftenList, 'APPCYSWDCYGNJS')[0].CHILDREN;
		// /
		console.log('App onload =======',conifg.CHILDREN)
		console.log('+++++++++++++=',moreServeList)
	})


	
</script>

<style lang="scss" scoped>
	
	.password{
	/* 	background-color: #206EEE; */
		padding: 28rpx 30rpx;
		
		
		font-size: 24rpx;
		font-weight: 400;
	}
	.moreServe {
		text-align: center;
		display: grid;
		grid-template-columns: 25% 25% 25% 25%;
		// grid-column-gap: 20px;
		grid-row-gap: 35rpx;
	
		&-text {
			margin-top: 22rpx;
		}
	
		&-img {
			width: 54rpx;
			height: 54rpx;
		}
	}
	.mine {
		.personal {
			margin-bottom: 38rpx;

			.username {
				font-size: 40rpx;
				font-weight: bold;
				color: #151515;
			}

			.tag {
				background: rgba(34, 106, 250, 0.25);
				border-radius: 28rpx;
				padding: 8rpx 16rpx;
				font-size: 22rpx;
				font-weight: 500;
				color: #226AFA;

				&.red {
					color: #f93a4a;
					background: #FFEDEA;
				}
			}

			.company {
				font-size: 26rpx;
				font-weight: 500;
				color: rgba(21, 21, 21, 0.82);
			}

			.companyImg {
				width: 24rpx;
				height: 24rpx;
			}

			&-img {
				width: 24rpx;
				height: 28rpx;
			}

			&-cut {
				width: 120rpx;
				height: 52rpx;
				background: #226AFA;
				border-radius: 26rpx 0 0 26rpx;
				text-align: center;
				font-size: 22rpx;
				font-weight: 500;
				color: #FFFFFF;
				transform: translateX(16rpx);
			}
		}

		.commonly {
			font-size: 23rpx;
			font-weight: 500;
			color: #151515;
			margin-top: 30rpx;
			text-align: center;
			&-img {
				width: 60rpx;
				height: 60rpx;
			}
			&-text {
				margin-top: 10rpx;
			}
		}

		.property {
			// background-color: #2A77FB;
			color: #FFFFFF;
			overflow: hidden;
			// padding: 24rpx 0 0 0;
			padding: 0;

			&-title {
				font-size: 27rpx;
				font-weight: 500;
			}

			&-number {
				font-size: 52rpx;
				font-weight: bold;
			}

			&-btn {
				width: 137rpx;
				height: 48rpx;
				background: #FFFFFF;
				box-shadow: 0rpx 0rpx 10rpx 0rpx rgba(75, 134, 234, 0.8);
				background: linear-gradient(to right, #EAF3FF, #CFE4FE);
				border-radius: 24rpx;
				font-size: 24rpx;
				font-weight: 500;
				color: #174AA2;
				text-align: center;
				line-height: 48rpx;
			}

			&-explain {
				font-size: 24rpx;
				font-weight: 400;
				color: rgba(255, 255, 255, 0.8);
				margin-top: 15rpx;
				// margin-bottom: 25rpx;
				padding-bottom: 25rpx;
			}

			&-top {
				padding: 24rpx 30rpx 0 30rpx;
				// padding: 0 30rpx;
				background: url("/static/mine/bg1.png") no-repeat center center;
				background-size: cover;
			}

			&-fotter {
				background-color: #206EEE;
				padding: 28rpx 30rpx;
				font-size: 24rpx;
				font-weight: 400;
				color: #FFFFFF;
				display: flex;
				align-items: center;
				justify-content: space-between;
				&-number {
					font-size: 32rpx;
					font-weight: bold;
					margin: 0 6rpx 0 10rpx;
				}
			}

			&-img {
				width: 24rpx;
				height: 18rpx;
			}
		}

		.moreServe {
			text-align: center;
			display: grid;
			grid-template-columns: 25% 25% 25% 25%;
			// grid-column-gap: 20px;
			grid-row-gap: 35rpx;

			&-text {
				margin-top: 22rpx;
			}

			&-img {
				width: 54rpx;
				height: 54rpx;
			}
		}

		.logout {
			font-size: 26rpx;
			font-family: PingFang SC;
			font-weight: 500;
			color: #151515;
			padding: 30rpx;
		}
		
		
		.workbenc {
			
			.triggerArea {
				padding: 30rpx 10rpx;
				border-bottom: 1rpx solid #DBDBDB;
			}
				
			.workbencContent{
			
				
				font-size: 26rpx;
				font-family: PingFang SC;
				font-weight: 500;
				color: #151515;
			}
		
		}
		
		

	}
</style>

<template>
	<view class="mine">
		<!-- 个人中心页面 -->
		<view class="gradualEnveloping">
			<view class="content">
				<view class="personal disflex justify-sb">
					<view class="disflex">
						<view class="mr-20 u-avatar">
							<u-avatar :src="userStore.AVATAR" v-if="userStore.AVATAR"></u-avatar>
							<u-avatar :text="userStore.VNAME?.substr(0, 1)" v-else bg-color="#307CFF"
								style="color:#fff"></u-avatar>
						</view>
						<view>
							<view class="disflex" >
								<view class="username mr-20">{{ userStore.VNAME }} </view>
								<view class="tag">{{ userStore.ROLENAME }}</view>
							</view>
							<view class="disflex mt-10" v-if="userStore.COMPANYNAME">
								<view class="mr-10">
									<image src="/static/mine/company.png" mode="" class="companyImg"></image>
								</view>
								<view class="company">{{ userStore.COMPANYNAME }}</view>
							</view>
						</view>
					</view>
				</view>

				<view class="content-item" v-show="APPHZWDCYGNList.length>0">
					<view class="content-commonTitle">档案管理</view>
					<view class="commonly disflex justify-sb">
						<view class="commonly-item" v-for="item in APPHZWDCYGNList" :key="item.BILLNO"
							@click="goPage(item)">
							<view>
								<image v-if=" item.META.VIMG" :src="'/static/mine/'+ item.META.VIMG " mode=""
									class="commonly-img"></image>
							</view>
							<view class="commonly-text">{{ item.NAME }}</view>
						</view>
					</view>
				</view>

			</view>
		</view>

		<view class="content">
			<view class="reconciliation" v-show="APPHZJIESUANList.length>0">
				<view class="reconciliationTitle ">结算服务</view>
				<view class="reconciliationcontent">
					<view v-for="item in APPHZJIESUANList" :key="item.BILLLNO" @click="goPage(item)">
						<view class="disflex justify-sb reconciliationItem ">
							<image class="reconciliationImg" v-if=" item.META.VIMG"
								:src="'/static/mine/'+ item.META.VIMG " mode=""></image>
							<text class="reconciliationText">{{item.NAME}}</text>
							<text class="reconciliationText1">></text>
						</view>
					</view>
				</view>
			</view>

			<view class="content-item">
				<view class="content-commonTitle">其他服务</view>
				<view class="workbenc">
					<view v-for="item in APPHZGONGlist" :key="item.BILLLNO" @click="goPage(item)">
						<view class="disflex justify-sb triggerArea">
							<view class="disflex">
								<image v-if=" item.META.VIMG" :src="'/static/mine/'+ item.META.VIMG " mode=""
									class="wh30 mr-25"></image>
								<text class="workbencContent">{{item.NAME}}</text>
							</view>
							<image src="/static/mine/icon9.png" mode="" style="width:14rpx;height: 23rpx;"></image>
						</view>
					</view>

					</view>

				</view>

			</view>
			<view>
			</view>

		</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onPullDownRefresh
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance
	} from 'vue';
	import {
		goPage
	} from '@/common'
	import {
		getMyMenu,
		getUrlParams
	} from '@/common'

	import useTabStore from '@/store/menus.js'
	const menuList = computed(() => useTabStore().tab05)

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	import useUserStore from '@/store/user.js'
	const userStore = computed(() => useUserStore().userInfo)
	const personalConfig = ref(null)
	const APPHZWDCYGNList = ref([]);
	const APPHZJIESUANList = ref([])
	const APPHZGONGlist = ref(null)



	// console.log(userStore.value);

	const authStatus = {
		0: '未认证',
		1: '已认证',
		2: '审核中'
	}

	onLoad((p) => {
		let conifg = menuList.value
		APPHZWDCYGNList.value = getMyMenu(conifg.CHILDREN, 'APPHZWDCYGN')[0]?.CHILDREN;
		APPHZGONGlist.value = getMyMenu(conifg.CHILDREN, 'APPHZGONG')[0]?.CHILDREN;
		
		if(getMyMenu(conifg.CHILDREN, 'APPHZJIESUAN').length ){
			APPHZJIESUANList.value = getMyMenu(conifg.CHILDREN, 'APPHZJIESUAN')[0]?.CHILDREN;
		}
		
	})

	const getOut = () => {
		uni.reLaunch({
			url: '/pages/index/login?by=5'
		})
	}



// 下拉刷新
	onPullDownRefresh(() => {
	
		setTimeout(function() {
			uni.stopPullDownRefresh();
		}, 500);
	})

	const switchRole = () => {
		uni.getStorage({
			key: 'userInfoCache',
			success: function(res) {
				let cacheData = JSON.parse(res.data)
				if (res.data && cacheData.userInfo.USERNAME) {
					let uutype = cacheData.userInfo.USERTYPE == 1 ? 2 : 1;
					uni.reLaunch({
						url: '/pages/index/login?by=0&ut=' + uutype
					})
				} else {
					uni.reLaunch({
						url: '/pages/index/login?by=5'
					})
				}
			}
		})
	}
</script>

<style lang="scss" scoped>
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

		.reconciliation {
			background: #ffffff;
			margin-bottom: $listMB;
			border-radius: $borderR;

			.reconciliationTitle {
				font-size: 28rpx;
				font-family: PingFang SC;
				font-weight: bold;
				color: #151515;
				padding: 42rpx 30rpx 30rpx 30rpx;
				border-radius: $borderR;
				background: linear-gradient(to bottom, #D4E5FB, #ffffff);
			}

			.reconciliationcontent {

				display: flex;
				align-items: center;
				flex-direction: row;
				flex-wrap: wrap;
				margin-left: 30rpx;
				margin-right: 30rpx;
				padding-bottom: 30rpx;
				justify-content: space-between;

				.reconciliationItem {
					background: #F1F6FB;
					border-radius: 18rpx;
					height: 86rpx;
					width: 300rpx;
					margin-top: 19rpx;

					.reconciliationImg {
						width: 42rpx;
						height: 42rpx;
						margin-left: 27rpx;
					}

					.reconciliationText {

						font-size: 26rpx;
						font-family: PingFang SC;
						font-weight: 500;
						color: #226AFA;
						margin-left: 18rpx;
					}

					.reconciliationText1 {
						font-size: 26rpx;
						font-family: PingFang SC;
						font-weight: 500;
						color: #226AFA;
						text-align: center;
						margin-left: 50rpx;
						padding-right: 10rpx;
					}

				}
			}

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
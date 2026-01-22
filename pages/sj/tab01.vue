<template>
	<view class="home">
		<view class="gradualEnveloping">
			<view class="content">
				<view class="disflex justify-sb top">
					<view class="top-left disflex justify-sb" @click="goPage(leftTopMenu[0])">
						<view>
							<view class="top-title">订阅货源</view>
							<view class="top-explain">今日新增</view>
							<view class="top-explain">货源{{todaySubSourceCount}}单等你来抢！</view>
						</view>
						<view>
							<image src="/static/home/top-left.png" mode="" class="icon-plus"></image>
						</view>
					</view>
					<view class="top-right disflex justify-sb" @click="goPage(rightTopMenu[0])">
						<view>
							<view class="top-title">{{USERTYPE == 1 ?'抢单记录' :'竞价大厅' }}</view>
							<view class="top-explain">{{USERTYPE == 1 ?'查看' :`您有${rushOrderCount}单` }}</view>
							<view class="top-explain">{{USERTYPE == 1 ?'抢单记录' :'正在竞价中...' }}</view>
						</view>
						<view>
							<image src="/static/home/top-right.png" mode="" class="icon-plus"></image>
						</view>
					</view>
				</view>
				<view class="skipArea">
					<view class="skipArea-item" @click="goPage(item)" v-for="item in entryMenu" :key="item.BILLNO">
						<image v-if="item.META.VIMG" :src=" '/static/home/' +item.META.VIMG " mode=""
							class="skipArea-img"></image>
						<view class="skipArea-text">{{ item.NAME }}</view>
					</view>
				</view>
				<view class="inform disflex justify-sb">
					<image src="/static/home/trumpet.png" mode="" class="inform-img"></image>
					<text v-if="sysCode == 'LAZY'">欢迎使用智运平台</text>
					<text v-else>本月运输统计报表已生成! </text>
					<!-- <image src="/static/home/rightArrow.png" mode="" class="inform-img1"></image> -->
					<text></text>
				</view>
			</view>
		</view>
		<!-- 旧的逻辑走单独配置，司机用这个 -->
		<template v-if="listConfig.BILLNO ">
			<homeList v-if="USERTYPE == 1" :MODULEID="listConfig.BILLNO" :PAGEID="listConfig.ACTION"
				:operationalMotion="operationalMotion" />
			<!-- 新逻辑从抢单和竞价拿数据，承运商走这个 -->
			<homeList v-else :mentList="supplyHallList" />
		</template>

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
	const sysCode = getApp().globalData.sysCode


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
	const tabStore = useTabStore()
	const USERTYPE = ref(getApp().globalData.userType)
	const supplyHallList = ref([])
	const rushOrderCount = ref(0)
	const getRushOrderCount = () => {
		const url = 'oms/app/bidProject/getRushOrderCount'
		global.$axios(url, {}, 'POST').then(res => {
			rushOrderCount.value = res.RESULT
		}).catch(err => {})
	}
	const todaySubSourceCount = ref(0)
	const getTodaySubSourceCount = () => {
		const url = 'oms/app/subscriptionLine/getTodaySubSourceCount'
		global.$axios(url, {}, 'POST').then(res => {
			todaySubSourceCount.value = res.RESULT.COUNT
		}).catch(err => {})
	}
	// watch(() => USERTYPE.value, (val) => {
	// 	if (val == 2) {
	// 		getRushOrderCount()
	// 	}
	// }, {
	// 	immediate: true,
	// });
	onLoad(() => {
		uni.getStorage({
			key: 'userInfoCache',
			success: function(res) {
				let cacheData = JSON.parse(res.data)
				if (res.data && cacheData.userInfo.USERNAME) {
					// USERTYPE.value = cacheData.userInfo.USERTYPE == 1 ? 2 : 1;
					USERTYPE.value = cacheData.userInfo.USERTYPE;
				}
			}
		})
		let conifg = tab01Menu.value
		let inletMenu = conifg.CHILDREN[2].CHILDREN // 快捷入口
		if (!conifg) return
		try {
			// entryMenu.value = conifg.CHILDREN[2].CHILDREN
			leftTopMenu.value = conifg.CHILDREN[2].CHILDREN.filter(ele => ele.VCODE == 'GOODS')
			let filterCode = 'JJCODE,QDCODE,GOODS,HALL,JDHISTORY' // 需要过滤的的菜单编码 竞价，抢单，货源，交易大厅
			if (USERTYPE.value == 1) {
				rightTopMenu.value = conifg.CHILDREN[2].CHILDREN.filter(ele => ele.VCODE == 'JDHISTORY')
				console.log("rightTopMenu.value ：", rightTopMenu.value)
			} else {
				rightTopMenu.value = conifg.CHILDREN[2].CHILDREN.filter(ele => ele.VCODE == 'HALL')
			}
			entryMenu.value = inletMenu.filter(ele => !filterCode.includes(ele.VCODE))
			titleConfig.value = conifg.CHILDREN[0].CHILDREN; //标题栏信息
			if (userStore.value.CERTIFICATIONSTATUS == 1) {
				listConfig.value = conifg.CHILDREN[3];
			}
			supplyHallList.value = inletMenu.filter(ele => ele.VCODE == 'QDCODE' || ele.VCODE ==
				'JJCODE')
		} catch (e) {
			console.log(444, e);
		}
		// if (USERTYPE.value == 2) {
		// 	getRushOrderCount()

		// }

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

	onShow(() => {
		getTodaySubSourceCount()
		if (USERTYPE.value == 2) {
			getRushOrderCount()
		}
	})

	// 下拉刷新
	onPullDownRefresh(() => {
		// pageInfo.currentPage = 1
		// setTimeout(function() {
		// 	uni.stopPullDownRefresh();
		// }, 1000);
		// queryList()
		if (userStore.value.CERTIFICATIONSTATUS == 1) { // 如果是已经认证过的 没认证不能下拉出来

			if (USERTYPE.value == 2) {
				getMenu()
				setTimeout(function() {
					uni.stopPullDownRefresh();
				}, 1000);
			} else {

				operationalMotion.value = 'onPullDownRefresh'
				uni.$on("clearOperationalMotion", res => {
					operationalMotion.value = ''
				})


			}
		}else{
			uni.stopPullDownRefresh();
		}
	})


	/**
	 * 点击标题栏按钮事件
	 */
	onNavigationBarButtonTap((e) => {
		// e.index==1 扫一扫   e.index==0  消息

		if (e.index == 1) {
			titleConfig.value.forEach(function(item, index) {
				//扫一扫， 获取扫一扫信息
				if (item.VCODE == "SYS") {
					//console.log("getListConfig",getListConfig(item));
					getListConfig(item);




				}
			});
		}

		// if (e.index == 0) {
		// 	titleConfig.value.forEach(function(item, index) {
		// 		if (item.VCODE == "XSTZ") {
		// 			goPage(item);
		// 		}
		// 	});
		// }
	})




	const getMenu = () => {
		listConfig.value = {}
		global.$u.api.getUserMenu({
			"BILLFROM": "1"
		}).then(res => {
			let {
				RESULT
			} = res
			let menus = RESULT.length ? RESULT[0].CHILDREN : []
			getApp().globalData.menuConfig = menus
			tabStore.setTabs(menus)
			listConfig.value = menus[0].CHILDREN[3];

		})
	}

	const getListConfig = (item) => {
		let data = {
			MODULEID: item.BILLNO,
			PAGEID: item.ACTION,
		}
		

		global.$u.api.getConifg(data).then(res => {
			uni.hideLoading()
			scanConfig.value = res.RESULT.MAINTABLE.length ? res.RESULT.MAINTABLE : [];
			uni.scanCode({
				success: function(res) {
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
			scanConfig.value.forEach(function(item, index) {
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
				} else if (type == "1") {
					if (item.FIELD == 'DEF2') {
						getApp().globalData.activeMenuID = {
							"MODULEID": item.PK_MODULE,
							"PAGEID": item.BILLNO,
						}

						console.log("billno1:", item.PK_MODULE)
						console.log("billno21:", item.BILLNO)
						console.log("billno32:", billno)
						uni.navigateTo({
							url: `/pages/hz/common/form/detail_from?BILLNO=${billno}&flag=QR`
						})
					}
					if (item.FIELD == 'DEF3') {
						getApp().globalData.activeMenuID = {
							"MODULEID": item.PK_MODULE,
							"PAGEID": item.BILLNO,
						}
						console.log("billno1:", item.PK_MODULE)
						console.log("billno21:", item.BILLNO)
						console.log("billno32:", billno)
						uni.navigateTo({
							url: `/pages/hz/common/form/detail_from?BILLNO=${billno}&flag=QR`
						})
					}
				} else {
					uni.showToast({
						title: '二维码无效！',
						icon: 'none'
					})
				}

			})
		}).catch(err => {})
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
		background-color: #F3F3F3;

		.top {
			margin-bottom: 30rpx;
			color: #FFFFFF;
			font-size: 24rpx;
			font-weight: 400;

			&-left {
				// width: calc(55% - 10rpx);
				width: 400rpx;
				// height: 52rpx;
				background: linear-gradient(to right, #0B6FFF, #2E8DFA);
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
				background: linear-gradient(to right, #33BB93, #4BCAA2);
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

			&-explain {}
		}

		.skipArea {
			// margin-bottom: 30rpx;
			text-align: center;
			// display: grid;
			// grid-template-columns: 20% 20% 20% 20% 20%;

			display: flex;
			align-items: center;
			justify-content: flex-start;
			flex-wrap: wrap;


			// grid-column-gap: 20px;
			// grid-row-gap: 35rpx;
			&-item {
				width: 20%;
				margin-bottom: 20rpx;
			}

			&-text {
				font-size: 24rpx;
				font-weight: 500;
				color: #091B36;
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
			color: #FFFFFF;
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
<template>
	<view class="notic">
		<view class="notic-top">
			<u-row gutter="16">
				<u-col :span="item.COL" v-for="(item,index) in tabsList" :key="item.BILLNO"
					@click="clickTabs(item,index)">
					<view class="pr notic-tabsAlone" :class="chooeseValIndex == item.FIELD?'active':''">
						{{item.LABEL}}
						<u-badge type="error" bgColor="#EF5D44" :offset="[-14,14]"
							v-if="redFlagData[resetID[item.FIELD]]" :count="redFlagData[resetID[item.FIELD]]"></u-badge>
					</view>
				</u-col>
			</u-row>
		</view>
		<template v-if="chooeseValIndex == 'yujing'">
			<view class="notic-content content" v-for="item in tableData" :key="item.BILLNO" @click="goToDetail(item)">
				<view class="notic-content-warntime">{{item.WARNTIME}}</view>
				<view class="content-item">
					<view class="notic-content-title disflex justify-sb">
						<view class="disflex">
							<image src="@/static/notic/notic1.png" mode="" class="titleImg"></image>
							{{item.VNAME}}预警
							<u-badge :is-dot="true" type="error" :offset="  [-0,-20] "
								v-if="item.READFLAG==0 "></u-badge>
						</view>
						<!-- <view>arrow-right</view> -->
						<u-icon name="arrow-right" color="#848484" size="22"></u-icon>
					</view>
					<view class="transverseLine "></view>
					<view class="notic-content-text">
						运单：{{ item.PKBILLNO}},车辆：{{item.CARNO}},{{item.WARNTIME}}{{item.VNAME}} {{item.VTYPE}}
					</view>
				</view>
			</view>
		</template>
		<template v-else-if="chooeseValIndex == 'zhaobiao'">
			<view class="notic-content content" v-for="item in tableData" :key="item.BILLNO" @click="goToDetail(item)">
				<template v-if="item.SOURCETYPE == 0">
					<view class="notic-content-warntime">{{item.PUBLISHDATE}}</view>
					<view class="content-item">
						<view class="notic-content-title  notic-content-name disflex justify-sb">
							<view class="disflex">
								{{item.VNAME}}
								<u-badge :is-dot="true" type="error" :offset="  [-0,-20] "
									v-if="item.READFLAG==0 "></u-badge>
							</view>
							<!-- <view>arrow-right</view> -->
							<u-icon name="arrow-right" color="#848484" size="22"></u-icon>
						</view>
						<view class="transverseLine "></view>
						<!-- VTYPE -->
						<view class="notic-content-text">{{ item.MANAGENAME}}
						</view>
					</view>
				</template>
				<template v-else>
					<view class="notic-content-warntime">{{item.UNEFFECTTIME}}</view>
					<view class="content-item">
						<view class="notic-content-title disflex justify-sb notic-content-name">
							<view class="disflex">
								<view class="notic-vnameClass">{{item.VNAME}}</view>
								<u-badge :is-dot="true" type="error" :offset="  [-0,-20] "
									v-if="item.READFLAG==0 "></u-badge>

								<!-- <view class="notic-status">{{showStatus(item.PROJBILLSTATUS)}}</view> -->
							</view>
							<!-- <view>arrow-right</view> -->
							<view class="disflex">
								<view class="notic-status">{{showStatus(item.PROJBILLSTATUS)}}</view>
								<u-icon name="arrow-right" color="#848484" size="22"></u-icon>
							</view>
						</view>
						<view class="transverseLine "></view>
						<view class="notic-content-gird">
							<view class="notic-content-startPos">装</view>
							<view class="notic-content-textPos">{{item.SENDSSQ}}</view>
						</view>
						<view class="notic-content-gird">
							<view class="notic-content-line"></view>
							<!-- <view class="notic-content-textPos">{{item.SENDADDRESS}}</view> -->
						</view>
						<view class="notic-content-gird">
							<view class="notic-content-endPos">卸</view>
							<view class="notic-content-textPos">{{item.RECEIVESSQ}}</view>
						</view>
						<view class="notic-content-materialBlock" v-for="items in item.SUBLIST" :key="items.BILLNO">
							<div class="notic-content-materialBlock-gird">
								<view>物料名称：</view>
								<view>{{items.MATERIALNAME}}</view>
							</div>
							<div class="notic-content-materialBlock-gird">
								<view>运输数量：</view>
								<view>{{items.ORDERNUM}}{{items.TRANSUNIT}}</view>
							</div>
							<div class="notic-content-materialBlock-gird">
								<view>报名时间：</view>
								<view>{{item.SIGNSTARTTIME}}</view>
							</div>
							<div class="notic-content-materialBlock-gird">
								<view>竞价时间：</view>
								<view>{{item.BIDSTARTTIME}}</view>
							</div>
						</view>
					</view>
				</template>
			</view>
		</template>
		<template v-else-if="chooeseValIndex == 'huoyuan'">
			<view class="notic-content content" v-for="item in tableData" :key="item.BILLNO" @click="goToDetail(item)">
				<view class="notic-content-warntime">{{item.EFFECTTIME}}</view>
				<view class="content-item">
					<view class="notic-content-title disflex justify-sb" style="color: #2C76FF;">
						<view class="disflex">
							<image src="@/static/notic/notic2.png" mode="" class="titleImg"></image>
							<view>{{item.VNAME}}</view>
							<u-badge :is-dot="true" type="error" :offset="  [-0,-20] "
								v-if="item.READFLAG==0 "></u-badge>
						</view>
						<!-- <view>arrow-right</view> -->
						<u-icon name="arrow-right" color="#848484" size="22"></u-icon>
					</view>
					<view class="transverseLine "></view>
					<view class="notic-content-gird">
						<view class="notic-content-startPos">装</view>
						<view class="notic-content-textPos">{{item.SENDADDRESS}}</view>
					</view>
					<view class="notic-content-gird">
						<view class="notic-content-line"></view>
						<!-- <view class="notic-content-textPos">{{item.SENDADDRESS}}</view> -->
					</view>
					<view class="notic-content-gird">
						<view class="notic-content-endPos">卸</view>
						<view class="notic-content-textPos">{{item.RECVADDRESS}}</view>
					</view>
					<view class="notic-content-materialBlock">
						<div class="notic-content-materialBlock-gird">
							<view>物料名称：</view>
							<view>{{item.MATERIALNAME}}</view>
						</div>
						<div class="notic-content-materialBlock-gird">
							<view>运输数量：</view>
							<view class="disflex">
								<view>{{item.NWEIGHT}}</view>
								<view>{{item.WTUNIT}}</view>
							</view>
						</div>
						<!-- 	<div class="notic-content-materialBlock-gird">
							<view>装货地址：</view>
							<view>{{item.SENDADDRESSDETAIL}}</view>
						</div>
						<div class="notic-content-materialBlock-gird">
							<view>送货地址：</view>
							<view>{{item.RECVADDRESSDETAIL}}</view>
						</div> -->
					</view>
				</view>
			</view>
		</template>
		<template v-else-if="chooeseValIndex == 'xitong'">
			<view class="notic-content content" v-for="item in tableData" :key="item.BILLNO" @click="goToDetail(item)">
				<view class="notic-content-warntime">{{item.STARTDATE}}</view>
				<view class="content-item">
					<view class="notic-content-title disflex justify-sb" style="color: #32A878;">
						<view class="disflex">
							<image src="@/static/notic/notic3.png" mode="" class="titleImg"></image>
							<view>系统公告</view>
							<u-badge :is-dot="true" type="error" :offset="  [-0,-20] "
								v-if="item.READFLAG==0 "></u-badge>
						</view>
						<!-- <view>arrow-right</view> -->
						<u-icon name="arrow-right" color="#848484" size="22"></u-icon>
					</view>
					<view class="transverseLine "></view>
					<view class="notic-content-text">{{item.TITLE}}
					</view>
				</view>
			</view>
		</template>
		<!-- <template v-else-if>
		</template> -->
		<noData v-if="showNoData" text="暂无数据" />
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onNavigationBarButtonTap,
		onPullDownRefresh,
		onReachBottom,
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance
	} from 'vue';

	import useTabStore from '@/store/menus.js'
	const tab01Menu = computed(() => useTabStore().tab01)

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
	import indexStore from '@/store/index.js'
	import {
		getDicts
	} from "../../api/dict.js"

	const indexStores = indexStore()
	const menuList = ref([])
	const currentList = ref([])
	const tabsList = ref([])
	const chooeseValIndex = ref(null)

	const pageInfo = reactive({
		currentPage: 1,
		pageSize: 10,
		totalResult: 0,
		sortName: "",
		sortOrder: "",
		totalPages: 0,
	});

	const tableData = ref([])
	const totalData = ref(0)
	const USERTYPE = ref(null)

	onLoad((options) => {
		menuList.value = tab01Menu.value.CHILDREN[0].CHILDREN
		currentList.value = menuList.value.filter(ele => ele.VCODE == 'APPCYSSYBTLXX' || ele.VCODE == 'XSTZ')

		console.log(777, menuList.value);
		if (currentList.value.length > 0) {
			uni.showLoading()
			getPageConfig()
		}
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
		queryStatus()
	})
	onPullDownRefresh(() => {
		pageInfo.currentPage = 1
		setTimeout(function() {
			uni.stopPullDownRefresh();
		}, 1000);
		queryList()
	})

	onReachBottom(() => {
		if (pageInfo.currentPage > pageInfo.totalPages) {
			return global.$_showToast('没有更多数据了。')
		}
		queryList()
	})

	const statusList = ref([])
	const queryStatus = () => {
		// statusList.value = getDicts("AppTenderStatus").value.RESULT
		// console.log(getDicts("AppTenderStatus"))
		getDicts("AppTenderStatus").then(resp => {
			statusList.value = resp.RESULT
		})
	}
	const showStatus = (val) => {
		try {
			let arr = statusList.value.filter(ele => ele.VALUE == val)
			return arr[0].LABEL || ''
		} catch (error) {
			console.error("showStatus异常", error);
			return '';
		}

	}

	const getPageConfig = () => {
		let portData = {
			MODULEID: currentList.value[0].BILLNO,
			PAGEID: currentList.value[0].ACTION,
		}
		global.$u.api.getConifg(portData).then(res => {
			// commonData.value = res.RESULT
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE,
				PAGES,
				VCODE
			} = res.RESULT
			tabsList.value = QUERY
			// chooeseValIndex.value = 0
			chooeseValIndex.value = tabsList.value[0].FIELD
			queryList()
			getRedFlag()
		})
	}
	const clickTabs = (item, index) => {
		chooeseValIndex.value = item.FIELD
		totalData.value = []
		pageInfo.currentPage = 1
		uni.showLoading()
		queryList()
	}
	const huoyuanModuleId = ref('')
	const huoyuanPageId = ref('')
	const resetID = ref({
		yujing: 'WARNCOUNT',
		huoyuan: 'GOODSCOUNT',
		zhaobiao: 'BIDCOUNT',
		xitong: 'SYSCOUNT'
	})

	// 未读
	const redFlagData = ref({})
	const getRedFlag = () => {
		global.$axios('sys/messageRecord/app/getNoReadCount', {}, 'POST', true, true).then(res => {
			let {
				RESULT
			} = res
			redFlagData.value = RESULT
		})
	}
	const showNoData = ref(false)
	const queryList = () => {
		// console.log("queryForm:", queryForm.value)
		showNoData.value = false
		// let portData = {}
		let portData = {
			PAGENUM: pageInfo.currentPage,
			PAGESIZE: pageInfo.pageSize,
		};
		let url = ''
		if (!chooeseValIndex.value) return uni.hideLoading()
		switch (chooeseValIndex.value) {
			case 'yujing':
				url = '/tms/tmsWarninfoMsg/getPageList'
				break;;
			case 'zhaobiao':
				url = '/oms/tenderNotice/app/getTenderNoticeInfo'
				break;;
			case 'huoyuan':

				url = 'oms/goodsSource/getSpecialAppGoodSource'
				portData = {
					PAGENUM: pageInfo.currentPage,
					PAGESIZE: pageInfo.pageSize,
					SENDTYPE: USERTYPE.value
				}
				break;;
			case 'xitong':
				url = 'sys/notice/getSysMessage'
				portData = {
					PAGENUM: pageInfo.currentPage,
					PAGESIZE: pageInfo.pageSize,
					MODULEID: "MU221012772756",
					PAGEID: "PG221012151975",
					PUBLISHSTATUS: 1
				}
				break;
		}

		// 	let data = {
		// 		PAGENUM: pageInfo.currentPage,
		// 		PAGESIZE: pageInfo.pageSize,
		// 		SORTNAME: pageInfo.sortName,
		// 		REVERSE: pageInfo.sortOrder,
		// 		PARENTPAGE: "",
		// 		// BILLSTATUS:pageCode.value == 'APPQD'?2:null,
		// 		...queryForm.value
		// 	};


		// data.KEYWORD = queryForm.value.KEYWORD || ''
		// getApp().globalData.activeMenuID.PAGEID = initPageID
		global.$axios(url, portData, 'POST', true, true).then(res => {
			uni.hideLoading()
			let {
				TOTAL,
				RECORDS,
				TOTALDATA,
				PAGES,
			} = res.RESULT;
			if (pageInfo.currentPage == 1) {
				tableData.value = []
				tableData.value = RECORDS
				showNoData.value = !RECORDS.length ? true : false

			} else {
				tableData.value = [...tableData.value, ...RECORDS]
			}
			if (pageInfo.currentPage <= PAGES) {
				pageInfo.currentPage += 1
			}
			totalData.value = TOTAL ? JSON.parse(TOTAL) : 0;
			pageInfo.totalResult = TOTAL // 
			pageInfo.totalPages = PAGES // 总页数

		})
	}

	// 设置已读
	const goToDetail = (item) => {
		item.READFLAG == 0 ? setRead(item) : openDetail(item)
	}
	const setRead = (item) => {
		// 1-预警消息2-货源公告3招标公告4-系统公告
		let resetNum = {
			yujing: 1,
			huoyuan: 2,
			zhaobiao: 3,
			xitong: 4
		}
		let portData = {
			"MESSAGEID": item.BILLNO,
			"MESSAGETYPE": resetNum[chooeseValIndex.value]
		}
		pageInfo.currentPage = 1
		global.$axios('sys/messageRecord/app/recordReadMessage', portData, 'POST', true, true).then(res => {
			queryList()
			getRedFlag()
			openDetail(item)
		})
	}

	const openDetail = (item) => {
		switch (chooeseValIndex.value) {
			case 'yujing':
				// indexStores.setSysNoticContent(item.EXCEPTIONINFO)
				// indexStores.setSysNoticImg(item.PICURL1)
				// uni.navigateTo({
				// 	url: '/pages/tab01/sysNotic?pageTitle=' + '预警消息'
				// })

				const currentData = tabsList.value.filter(ele => ele.REVERFIELD == 'yujing')[0]
				const MODULEID = currentData.OTHER.split(',')[0]
				const PAGEID = currentData.OTHER.split(',')[1]

				getApp().globalData.activeMenuID = {
					PAGEID: PAGEID,
					MODULEID: MODULEID,
				}
				let yujingPath = '/pages/common/detail/detail' + `?BILLNO=${item.BILLNO}&url=${currentData.SLOTCFG}`
				return uni.navigateTo({
					url: yujingPath
				})

				break;;
			case 'zhaobiao':
				indexStores.setSysNoticContent(item.CONTENT)
				indexStores.setSysNoticImg(null)
				uni.navigateTo({
					url: '/pages/tab01/sysNotic?pageTitle=' + '招标公告'
				})
				break;;
			case 'huoyuan':
				const huoyuanData = tabsList.value.filter(ele => ele.REVERFIELD == 'huoyuan')[0]
				huoyuanModuleId.value = huoyuanData.OTHER.split(',')[0]
				huoyuanPageId.value = huoyuanData.OTHER.split(',')[1]
				// getApp().globalData.activeMenuID.PAGEID = huoyuanPageId.value
				// getApp().globalData.activeMenuID.MODULEID = huoyuanModuleId.value

				getApp().globalData.activeMenuID = {
					PAGEID: huoyuanPageId.value,
					MODULEID: huoyuanModuleId.value,
				}

				let path = '/pages/common/detail/detail' + `?BILLNO=${item.BILLNO}&url=${huoyuanData.SLOTCFG}`
				return uni.navigateTo({
					url: path
				})

				break;;
			case 'xitong':
				indexStores.setSysNoticContent(item.CONTENT)
				indexStores.setSysNoticImg(null)
				uni.navigateTo({
					url: '/pages/tab01/sysNotic?pageTitle=' + '系统公告'
				})
				break;
		}
	}
</script>

<style lang="scss" scoped>
	.notic {
		.titleImg {
			width: 35rpx;
			height: 35rpx;
			margin-right: 10rpx;
		}

		&-status {
			border: 1px solid #0466FF;
			border-radius: 7rpx;
			font-size: 24rpx;
			font-weight: 500;
			color: #2E80FF;
			padding: 2rpx;
			margin-right: 5rpx;
		}

		&-vnameClass {
			max-width: 400rpx;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;

		}

		&-top {
			background-color: #fff;
			padding: 10px 14px;
			font-size: 26rpx;
			font-weight: 400;
			color: #808080;
			position: sticky;
			top: 0;
		}

		&-tabsAlone {

			&.active {
				font-size: 26rpx;
				font-weight: bold;
				color: #000000;
			}
		}

		&-content {

			&-warntime {
				font-size: 24rpx;
				font-weight: 400;
				color: rgba(0, 0, 0, 0.6);
				text-align: center;
				margin: 35rpx 0 25rpx 0;
			}

			&-title {
				font-size: 28rpx;
				// font-weight: 500;
				color: #FF5C40;
				font-weight: bold;

				.disflex {
					position: relative;
				}
			}

			&-name {
				color: #1C1C1C;
			}

			&-text {

				font-size: 26rpx;
				font-weight: 400;
				color: #000000;
			}


			&-gird {
				display: grid;
				grid-template-columns: calc(15% - 20rpx) calc(85% - 20rpx);
				grid-column-gap: 20rpx;
				align-items: center;
			}

			&-startPos {
				width: 26rpx;
				height: 26rpx;
				background: #52B18C;
				border-radius: 6rpx;

				font-size: 18rpx;
				font-weight: 500;
				color: #FFFFFF;
				line-height: 26rpx;
				text-align: center;
			}

			&-line {
				width: 2rpx;
				height: 27rpx;
				background: #B3B3B3;
				// border: 1px solid #B3B3B3;
				margin-left: 12rpx;
			}

			&-endPos {
				width: 26rpx;
				height: 26rpx;
				background: #E7927B;
				border-radius: 6rpx;

				font-size: 18rpx;
				font-weight: 500;
				color: #FFFFFF;
				line-height: 26rpx;
				text-align: center;
			}

			&-textPos {
				font-size: 28rpx;
				font-weight: bold;
				color: #101010;
			}

			&-materialBlock {
				margin-top: 22rpx;
				padding: 16rpx;
				background: #F2F6FC;
				border-radius: 16rpx;
				font-size: 24rpx;
				font-weight: 400;
				color: rgba(0, 0, 0, 0.8);

				&-gird {
					display: grid;
					grid-template-columns: calc(25% - 10rpx) calc(75% - 10rpx);
					grid-column-gap: 10rpx;
				}
			}

		}

		.transverseLine {
			margin: 20rpx 0;
		}

	}
</style>
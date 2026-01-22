<!-- 排队信息 -->
<template>
	<view class="queueList content">
		<!-- <view class="content-item" v-for="(item,index) in tableData" :key="item.BILLNO"> -->
		<view class="" v-for="(item,index) in tableData" :key="item.BILLNO">
			<!-- <view class="content-item" > -->
			<view class="queueList-backImg">
				<view class="queueList-smallTitle" v-if="item.queueNo">当前序号</view>
				<view class="queueList-queueNo" v-if="item.queueNo">{{item.queueNo}}</view>
				<view class="disflex justify-sa">
					<view>
						<image src="../../../static/list/status2.png" mode="widthFix" class="queueList-statusImg" v-if="item.vtype == 1">
						</image>
						<image src="../../../static/list/status1.png" mode="widthFix" class="queueList-statusImg" v-else>
						</image>
						<view class="queueList-statusText" :class="item.vtype == 1?'active':''">排队</view>
					</view>
					<view class="queueList-rowLine"></view>
					<view>
						<image src="../../../static/list/status4.png" mode="widthFix" class="queueList-statusImg" v-if="item.vtype ==2">
						</image>
						<image src="../../../static/list/status3.png" mode="widthFix" class="queueList-statusImg" v-else>
						</image>
						<view class="queueList-statusText" :class="item.vtype == 2?'active':''">叫号</view>
					</view>
					<view class="queueList-rowLine"></view>
					<view>
						<image src="../../../static/list/status6.png" mode="widthFix" class="queueList-statusImg" v-if="item.vtype == 3">
						</image>
						<image src="../../../static/list/status5.png" mode="widthFix" class="queueList-statusImg" v-else>
						</image>
						<view class="queueList-statusText" :class="item.vtype == 3?'active':''">过号</view>
					</view>
				</view>

				<!-- <view class="queueList-ranking">进前20名</view> -->
				<view class="queueList-rank">当前准备中，前面还有{{item.queueNo-1}}辆。</view>
				<view class="p20">
					<view class="disflex mb-10 mt-40">
						<view class="queueList-label">司机：</view>
						<view class="queueList-value">{{item.driverName || item.DRIVERNAME}}</view>
					</view>
					<view class="disflex mb-10">
						<view class="queueList-label">车号：</view>
						<view class="queueList-value">{{item.carNo || item.CARNAME}}</view>
					</view>
					<view class="disflex">
						<view class="queueList-label">物料：</view>
						<view class="queueList-value">{{item.tranMaterialName || item.MATERIAL}}</view>
					</view>
				</view>
			<view class="queueList-time">排队时间：{{item.queueTime || item.CREATIONTIME}}</view>




				<!-- <view class="DRIVERNAME">
					<view class="queueList-CARNAME">{{item.CARNAME}}</view>
					<view>{{item.DRIVERNAME}}</view>
					<view>{{item.RODERDATE}}</view>
				</view>
				<view class="queueList-status"
					:style="{color:(item.GHSTATUS == 1?'#E62929' :item.JHSTATUS == 1?'#33C121' :item.JHSTATUS == 0?'#2C76FF' : '#2C76FF')}">
					{{item.GHSTATUS == 1?'已过号' :item.JHSTATUS == 1?'已叫号' :item.JHSTATUS == 0?'未叫号' : ''}}
				</view> -->
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		onLoad,
		// onShow,
		onPullDownRefresh,
		onReachBottom,
		// onNavigationBarButtonTap,
		onHide,
		// onBackPress
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance,
		onMounted,
		// nextTick
	} from 'vue';

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	const listUrl = ref('')
	const BILLNO = ref('')
	const isTSLY = ref(false)

	const pageInfo = reactive({
		currentPage: 1,
		pageSize: 1000,
		totalResult: 0,
		sortName: "",
		sortOrder: "",
		totalPages: 0,
	});

	const tableData = ref([
		// {
		// 	queueNo: 1,
		// 	carNo: '晋A123456',
		// 	driverName: '李鹏',
		// 	tranMaterialName: '无烟煤 ',
		// 	queueTime: '2024-01-11 15:48:29',
		// 	queueSt: 1
		// }, {
		// 	queueNo: 1,
		// 	carNo: '晋A123456',
		// 	driverName: '李鹏',
		// 	tranMaterialName: '无烟煤 ',
		// 	queueTime: '2024-01-11 15:48:29',
		// 	queueSt: 2
		// },
		// {
		// 	queueNo: 1,
		// 	carNo: '晋A123456',
		// 	driverName: '李鹏',
		// 	tranMaterialName: '无烟煤 ',
		// 	queueTime: '2024-01-11 15:48:29',
		// 	queueSt: 3
		// },
	])
	const totalData = ref(null)

	onLoad((options) => {
		console.log(options)
		listUrl.value = options.url
		BILLNO.value = options.BILLNO
		queryList()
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

	const queryList = () => {
		// console.log("queryForm:", queryForm.value)

		let data = {
			PAGENUM: pageInfo.currentPage,
			PAGESIZE: pageInfo.pageSize,
			BILLNO: BILLNO.value,
			TYPE: '1', // 1-排队 2-叫号 3-过号
			// BILLSTATUS:pageCode.value == 'APPQD'?2:null,
			// ...queryForm.value
		};

		global.$axios(listUrl.value, data, 'POST', true, true).then(res => {

			let {
				TOTAL,
				RECORDS,
				TOTALDATA,
				PAGES,
			} = res.RESULT;
			if (RECORDS) {
				tableData.value = RECORDS
			} else {
				isTSLY.value = true
				tableData.value = res.RESULT
			}

			// if (pageInfo.currentPage == 1) {
			// 	tableData.value = []
			// 	tableData.value = RECORDS
			// } else {
			// 	tableData.value = [...tableData.value, ...RECORDS]
			// }
			// if (pageInfo.currentPage <= PAGES) {
			// 	pageInfo.currentPage += 1
			// }
			// totalData.value = TOTALDATA ? JSON.parse(TOTALDATA) : null;
			// pageInfo.totalResult = TOTAL // 
			// pageInfo.totalPages = PAGES // 总页数

		})
	}
</script>

<style lang="scss" scoped>
	.p-10 {
		padding: 10rpx 0;
	}

	.queueList {

		font-size: 24rpx;
		font-weight: 400;
		color: #535353;
		
		background-color: #EBEBEB;
		min-height: calc(100vh - 90rpx);
		
		padding-top: 20rpx;

		&-backImg {
			// background: url("/static/list/queueInfo.png") no-repeat center center;
			background: url("/static/list/queueInfo.png") no-repeat center center;
			background-size: cover;
			
			padding: 50rpx 20rpx 20rpx 20rpx;
		}

		&-smallTitle {
			font-size: 28rpx;
			font-weight: 500;
			color: #191919;
			text-align: center;
			margin-bottom: 20rpx;
		}

		&-queueNo {
			font-size: 48rpx;
			font-weight: bold;
			color: #131313;
			text-align: center;
			margin-bottom: 50rpx;
		}

		&-statusImg {
			width: 41rpx;
		}

		&-statusText {
			font-size: 22rpx;
			font-weight: 500;
			color: #C0C0C0;
			margin-top: 20rpx;
			&.active{
				color: #161616;
			}
		}

		&-rowLine {
			width: 100rpx;
			height: 2rpx;
			border-top: 1rpx dashed #c0c0c0;
		}

		&-ranking {

			background: #F0F0F0;
			border-radius: 28rpx;
			padding: 12rpx 40rpx;
			max-width: 200rpx;
			margin: 50rpx auto;
		}

		&-rank {
			font-size: 24rpx;
			font-weight: 400;
			color: #7B7B7B;
			text-align: center;
			margin-bottom:100rpx;
			margin-top: 100rpx;
		}


		// &-CARNAME {
		// 	// font-size: 23rpx;
		// 	// font-weight: bold;
		// 	// color: #2C76FF;
		// 	margin-bottom: 20rpx;
		// 	font-size: 26rpx;
		// 	font-weight: bold;
		// 	color: #131313;

		// }

		// &-status {
		// 	font-size: 28rpx;
		// 	font-weight: bold;
		// 	// color: #2C76FF;
		// }

		// &-num {
		// 	width: 27rpx;
		// 	height: 27rpx;
		// 	background: #297BFC;
		// 	border-radius: 4rpx;
		// 	font-size: 22rpx;
		// 	font-weight: 500;
		// 	color: #FFFFFF;
		// 	text-align: center;
		// 	line-height: 27rpx;
		// 	margin-right: 10rpx;
		// }


		// &-carNo {
		// 	font-size: 28rpx;
		// 	font-weight: bold;
		// 	color: #131313;


		// }


		&-label {
			color: #636363;
			font-size: 26rpx;
			width: 90rpx;
		}

		&-value {
			color: #191919;
			font-size: 26rpx;
		}
		&-time{
			border-top:1rpx solid #CFCFCF;
			// padding-top: 20rpx;
			padding: 20rpx;
			// margin-top: 20rpx;
			margin: 20rpx;
			
		}



	}
</style>
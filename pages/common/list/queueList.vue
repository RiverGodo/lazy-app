<!-- 排队信息 -->
<template>
	<view class="queueList content">
		<template v-if="tableData.length" >
		<view class="content-item" v-for="(item,index) in tableData" :key="item.BILLNO">
			<!-- <view class="queueList-CARNAME">{{item.CARNAME}}</view> -->
			<!-- <view class="disflex justify-sb" v-if="isTSLY"> -->
			<view class="disflex justify-sb mb-20">

				<view class="disflex">
					<view class="queueList-num">{{index+1}}</view>
					<view class="queueList-carNo">{{item.carNo || item.CARNAME}}</view>
				</view>
				<view class="queueList-status"
					:style="{color:(item.vtype == 3 ?'#EC3434' :item.vtype == 1?'#297BFC' :item.vtype == 2?'#DFBF38' : '#297BFC')}">
					{{item.vtype == 3 ?'过号' :item.vtype == 1?'排队' :item.vtype == 2?'叫号' : ''}}
				</view>
			</view>

			<view class="disflex justify-sb">
				<view>
					<view class="disflex mb-10">
						<view class="queueList-label">司机：</view>
						<view class="queueList-value">{{item.driverName || item.DRIVERNAME}}</view>
					</view>
					<view class="disflex">
						<view class="queueList-label">物料：</view>
						<view class="queueList-value">{{item.tranMaterialName || item.MATERIAL}}</view>
					</view>
				</view>
				<view>
					<image v-if="item.vtype == 1" src="../../../static/list/status2.png" mode="widthFix" class="queueList-statusImg">
					</image>
					<image v-else-if="item.vtype == 2" src="../../../static/list/status4.png" mode="widthFix" class="queueList-statusImg">
					</image>
					<image v-else-if="item.vtype == 3" src="../../../static/list/status5.png" mode="widthFix" class="queueList-statusImg">
					</image>
				</view>
			</view>
			<view class="queueList-time">排队时间：{{item.queueTime || item.CREATIONTIME}}</view>
		</view>
		</template>
		<noData v-if="showNoData" />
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
	import noData from "@/components/noData/index.vue"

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
const showNoData = ref(false)
	const queryList = () => {
		// console.log("queryForm:", queryForm.value)
showNoData.value = false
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
				showNoData.value = !RECORDS.length ? true : false
			} else {
				isTSLY.value = true
				tableData.value = res.RESULT
				showNoData.value = !res.RESULT.length ? true : false
				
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



		&-CARNAME {
			// font-size: 23rpx;
			// font-weight: bold;
			// color: #2C76FF;
			margin-bottom: 20rpx;
			font-size: 26rpx;
			font-weight: bold;
			color: #131313;

		}

		&-status {
			font-size: 28rpx;
			font-weight: bold;
			// color: #2C76FF;
		}

		&-num {
			width: 27rpx;
			height: 27rpx;
			background: #297BFC;
			border-radius: 4rpx;
			font-size: 22rpx;
			font-weight: 500;
			color: #FFFFFF;
			text-align: center;
			line-height: 27rpx;
			margin-right: 10rpx;
		}


		&-carNo {
			font-size: 28rpx;
			font-weight: bold;
			color: #131313;


		}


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
			padding-top: 20rpx;
			margin-top: 20rpx;
		}
		&-statusImg{
			width: 56rpx;
		}
	

	}
</style>
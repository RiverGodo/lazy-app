<template>
	<view class="chartPage ">
		<view class="dataScreening">
			<view class="disflex justify-sb mb-15">
				<view class="title">数据总览</view>
				<view class="dateSelect disflex" v-show="false">
					<uni-datetime-picker type="date" v-model="dataScreeningDate" :border="false" :clear-icon="false"
						@change="changeDataScreeningDate" />
					<u-icon name="arrow-down" size="22" class="ml-5 pt-5"></u-icon>
				</view>
			</view>
			<view class="disflex mt-30">
				<view>
					<view class="total">运费总金额(万元)</view>
					<view class="amount ">{{TotalData.ACCOUNTCOST}}</view>
					<view class="compare "></view>
				</view>
				<view class=" ml-50">
					<view class="total">运单数(个)</view>
					<view class="amount">{{TotalData.SENDCARNUMS}}</view>
					<view class="compare"></view>
				</view>
			</view>
		</view>
		<view class="live disflex justify-sb mt-30  ">
			<view>
				<view class="num">{{TotalData.SENDCARAMOUNT}}<text class="unit"> 吨</text></view>
				<view class="explain">派车量</view>
			</view>
			<view>
				<view class="num">{{TotalData.SIGNAMOUNT}}<text class="unit"> 吨</text></view>
				<view class="explain">签收量</view>
			</view>
			<view v-show="false">
				<view class="num">{{}}<text class="unit">吨</text></view>
				<view class="explain">对账量</view>
			</view>
			<view>
				<view class="num">{{TotalData.SETTLEAMOUNT}}<text class="unit">吨</text></view>
				<view class="explain">结算量</view>
			</view>
		</view>
		<view v-show="false" class="cards waitDo" v-if="waitDoData && waitDoData.length > 0">
			<view class="titleLine mb-10">
				<view class="title">紧急待办 <text class="waitDoNum">({{3}})</text> </view>
				<view class="time" @click="goDetail('waitDo')">所有待办
					<u-icon name="arrow-right" size="22"></u-icon>
				</view>
			</view>
			<view class="disflex waitDoContent" v-for="(item,index) in waitDoData" :key="item.BILLNO"
				:style="index == waitDoData.length - 1?'border: none;':''">
				<view class="waitDoLeft">
					<!-- <view class="date">{{item.BILLDATE}}</view> -->
					<view class="date">{{item.CREATIONTIME.split(' ')[0]}}</view>
					<view class="time">{{item.CREATIONTIME.split(' ')[1]}}</view>
				</view>
				<view class="divisionLine"></view>
				<view class="waitDoRight">
					<view v-if="item.APPROVALNAME" class="smallTitle">{{item.APPROVALNAME}}</view>
					<view class="smallText">{{item.VDEMO}}</view>
				</view>
			</view>
		</view>

		<view class="safetyWarning cards" style="padding: 0;" v-if="false">
			<view class="titleLine mb-40 gradient">
				<view class="title disflex">
					<image src="../../static/home/warning.png" mode="" class="mr-10 wh38"></image>
					<text class="">安全预警</text>
				</view>
				<view class="time" @click="goPage(leftTopMenu[0])">更多<u-icon name="arrow-right" size="22"></u-icon>
				</view>
			</view>
			<view class="safetyWarningContent1 disflex">
				<scroll-view :scroll-x="true" class="scrollview-box">
					<block v-for="item in safetyWarning" :key="item">
						<view class="item">
							<view class="labelback">
								<text class="label">{{item.CARNO}}</text>
							</view>
							<text class="value">{{item.CARNO}}</text>
							<image class="car" src="/static/home/car.png" style="width: 32rpx;height: 32rpx;">
							</image>
						</view>
					</block>
				</scroll-view>
			</view>
		</view>

		<view class="capacityData">
			<view class="cards capacityDataRight tc">
				<view class="titleLine mb-20">
					<view class="title">实时数据</view>
					<view class="dropDown disflex" @click="dropDownDate(1)">
						<text>{{day}}</text>
					</view>
				</view>
				<view class="capacityDataRightTop">
					<view class="capacityDataRightContet">
						<view class="disflex justify-sb">
							<view>
								<text class="capacityDataLeftNum">{{RealTimeData.SIGNAMOUNT}}</text>
								<text class="capacityDataLeftUnit">吨</text>
							</view>
							<view class="mt-10 disflex">
								<text class="capacityDataLeftDate mr-10">今日新增 <text
										class="capacityDataLeftDateNum">{{RealTimeData.TDYORDERNUMSCOPE}}单</text></text>
							</view>
						</view>
					</view>
				</view>
				<view class="disflex justify-sa capacityDataRightBottom pt-30">
					<view class="capacityDataRightContet w50">
						<view class="capacityDataRightTitle">派车数量</view>
						<view>
							<text class="capacityDataRightNum">{{ RealTimeData.ORDERNUMS}}</text>
							<text class="capacityDataRightUnit">单</text>
						</view>
						<view class="mt-10">
							<text class="capacityDataRightDate">昨日</text>
							<text class="capacityDataRightRange"
								:style="{color:imgSrcComputed(RealTimeData.ORDERNUMSCOPE).color}">{{RealTimeData.ORDERNUMSCOPE}}</text>
							<image v-if="true" :src="imgSrcComputed(RealTimeData.ORDERNUMSCOPE).src" mode=""
								style="height: 16rpx;width:13rpx"></image>
							<text v-else :style="{color:imgSrcComputed(RealTimeData.ORDERNUMSCOPE).color}"></text>
						</view>
					</view>
					<view class="capacityDataRightContet w50">
						<view class="capacityDataRightTitle">订单数量 </view>
						<view>
							<text class="capacityDataRightNum">{{RealTimeData.SENDCARNUMS}}</text>
							<text class="capacityDataRightUnit">单</text>
						</view>
						<view class="mt-10">
							<text class="capacityDataRightDate">昨日</text>
							<text class="capacityDataRightRange"
								:style="{color:imgSrcComputed(RealTimeData.SENDCARNUMSCOPE).color}">{{RealTimeData.SENDCARNUMSCOPE}}</text>
							<image v-if="true" :src="imgSrcComputed(RealTimeData.SENDCARNUMSCOPE).src" mode=""
								style="height: 16rpx;width:13rpx"></image>
							<text v-else :style="{color:imgSrcComputed(RealTimeData.SENDCARNUMSCOPE).color}">-</text>
						</view>
					</view>

					<view class="capacityDataRightContet w50">
						<view class="capacityDataRightTitle">对账数量 </view>
						<view>
							<text class="capacityDataRightNum">{{RealTimeData.ACCOUNTNUMS}}</text>
							<text class="capacityDataRightUnit">单</text>
						</view>
						<view class="mt-10">
							<text class="capacityDataRightDate">昨日</text>
							<text class="capacityDataRightRange"
								:style="{color:imgSrcComputed(RealTimeData.ACCOUNTNUMSCOPE).color}">{{RealTimeData.ACCOUNTNUMSCOPE}}</text>
							<image v-if="true" mode="" style="height: 16rpx;width:13rpx">
							</image>
							<image v-if="true" :src="imgSrcComputed(RealTimeData.ACCOUNTNUMSCOPE).src" mode=""
								style="height: 16rpx;width:13rpx"></image>
							<text v-else :style="{color:imgSrcComputed(RealTimeData.ACCOUNTNUMSCOPE).color}"></text>
						</view>
					</view>
					<view class="capacityDataRightContet w50">
						<view class="capacityDataRightTitle">结算数量 </view>
						<view>
							<text class="capacityDataRightNum">{{RealTimeData.SETTLENUMS}}</text>
							<text class="capacityDataRightUnit">单</text>
						</view>
						<view class="mt-10">
							<text class="capacityDataRightDate">昨日</text>
							<text class="capacityDataRightRange"
								:style="{color:imgSrcComputed(RealTimeData.SETTLENUMSCOPE).color}">{{RealTimeData.SETTLENUMSCOPE}}</text>
							<image v-if="true" :src="imgSrcComputed(RealTimeData.SETTLENUMSCOPE).src" mode=""
								style="height: 16rpx;width:13rpx"></image>
							<text v-else :style="{color:imgSrcComputed(RealTimeData.SETTLENUMSCOPE).color}"></text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<view class="cards" v-if="false">
			<view class="titleLine mb-40">
				<view class="title">销售发货情况 <text class="unit">(吨)</text></view>
				<!-- <view class="time">统计时间: 07-04 10:10</view> -->
			</view>
			<qiun-data-charts type="area" :ontouch="true" :opts="salesShipmentOpts"
				:chartData="salesShipmentChartData" />
		</view>

		<view class="cards">
			<view class="titleLine mb-40">
				<view class="title">派车情况 </view>
				<!-- <view class="time">统计时间: 07-04 10:10</view> -->
			</view>

			<qiun-data-charts type="column" :ontouch="true" :opts="salesShipmentOpts1"
				:chartData="salesShipmentChartData1" />

		</view>

		<view class="cards" v-if="false">
			<view class="titleLine mb-40">
				<view class="title">统计路线</view>
				<view class="dropDown disflex" @click="dropDownDate(1)">
					<text>全国</text>
					<u-icon name="arrow-down" size="16" class="ml-5 pt-5"></u-icon>
				</view>
			</view>
			<view class="table">
				<view class="tr_title">
					<text class="th">排名</text>
					<text class="th">线路名称</text>
					<text class="th">运输量</text>
					<text class="th">预估运费</text>
				</view>
				<view v-for="(item,index) in lineRankData" :key="index" class="tr_content">
					<text class="td">{{index}}</text>
					<text class="td">{{item.LINENAME}}</text>
					<text class="td">{{item.TRANSPORTAMOUNT}}</text>
					<text class="td">{{item.TRANSPORTCOST}}</text>
				</view>
			</view>
		</view>
	</view>
</template>
<script setup>
	import {
		onLoad,
		onReady,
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
		goPage,
		getMyMenu
	} from '@/common'

	import {
		GetDateAfter,
	} from '@/common/util'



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
	const TotalData = ref({})
	const RealTimeData = ref({})
	const MaterialStatData = ref({})

	const day = GetDateAfter('-1');


	const getTotalData = () => {
		let data = {};
		global.$axios("/tms/screenDisplay/getTotalData", data, 'POST', true).then(res => {
			TotalData.value = res.RESULT
		})
	}

	const getRealTimeData = () => {
		let data = {
			VTYPE: "DAY"
		};
		global.$axios("/tms/screenDisplay/getRealTimeData", data, 'POST', true).then(res => {
			RealTimeData.value = res.RESULT
		})
	}

	const getMaterialStatData = () => {
		let data = {
			CREATEDATE: "2024-03-14,2025-05-14"
		};
		global.$axios("/tms/screenDisplay/getMaterialStatData", data, 'POST', true).then(res => {
			MaterialStatData.value = res.RESULT
			salesShipmentChartData.value.categories = res.RESULT.XSMATDATE
			salesShipmentChartData.value.series[0].data = res.RESULT.XSMATAMOUNT
			salesShipmentChartData.value.series[0].name = "销售趋势（万吨）"
		})
	}


	const getDispatchStatData = () => {
		let currentDate = new Date();
			
		let year = currentDate.getFullYear();  
			
		let month = (currentDate.getMonth() + 1).toString().padStart(2, '0');  
			
		let day = currentDate.getDate().toString().padStart(2, '0');  
			
		let currentDateString = `${year}-${month}-${day}`;  
			
			  
			
		let tenDaysAgo = new Date(currentDate);  
			
		tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);  
			
		let yearAgo = tenDaysAgo.getFullYear();  
			
		let monthAgo = (tenDaysAgo.getMonth() + 1).toString().padStart(2, '0');  
			
		let dayAgo = tenDaysAgo.getDate().toString().padStart(2, '0');  
			
		let tenDaysAgoString = `${yearAgo}-${monthAgo}-${dayAgo}`;  
		
		let data = {
			BUSSTYPE: "1",
			CREATEDATE: `${tenDaysAgoString},${currentDateString}`
		};
		global.$axios("/tms/screenDisplay/getDispatchStatData", data, 'POST', true).then(res => {

			let lastFiveData = res.RESULT.slice(-5);

			salesShipmentChartData1.value.categories = lastFiveData.map(item => formatDate(item[0]));
			salesShipmentChartData1.value.series[0].data = lastFiveData.map(item => item[1]);
			salesShipmentChartData1.value.series[1].data = lastFiveData.map(item => item[2]);


		})
	}
	


	const getWarningData = () => {
		let data = {};
		global.$axios("/tms/screenDisplay/getWarningData", data, 'POST', true).then(res => {
			safetyWarning.value = res.RESULT
		})
	}




	function formatDate(dateString) {
		// 验证输入是否为有效的日期字符串  

		const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

		if (!dateRegex.test(dateString)) {
			throw new Error('Invalid date format. Expected format: YYYY-MM-DD');
		}



		// 分割字符串并提取月和日  
		const [_, month, day] = dateString.split('-').map(Number);
		// 使用 padStart 确保月份始终为两位数  
		const formattedMonth = month.toString().padStart(2, '0');
		// 将月和日用斜杠连接起来  

		return `${formattedMonth}/${day}`;
	}






	onLoad(() => {
		getTotalData();
		getRealTimeData();
		getMaterialStatData();
		getDispatchStatData();
		getWarningData();
		// #ifdef APP-PLUS
		// // 先隐藏 右上角新增按钮
		let pages = getCurrentPages();
		let page = pages[pages.length - 1];
		let webView = page.$getAppWebview();
		// webView.setTitleNViewButtonStyle(0, {
		// 	width: 0,
		// });
		webView.setTitleNViewButtonStyle(1, {
			width: 0,
		});
		// #endif
		menuList.value = getApp().globalData.menuConfig
		let conifg = getMyMenu(menuList.value, 'tab01')[0];
		//标题栏信息
		leftTopMenu.value = conifg.CHILDREN;
		let TabsCode = ['tab01', 'tab02', 'tab03', 'tab05'],
			hasTabs = [];
		menuList.value.forEach((i, index) => {
			hasTabs.push(i.VCODE)
			uni.setTabBarItem({
				index: index,
				text: i.NAME,

				// iconPath: '/path/to/iconPath',
				// selectedIconPath: '/path/to/selectedIconPath'
			})
		})
		TabsCode.forEach((j, i) => {
			if (!hasTabs.includes(j)) {
				uni.setTabBarItem({
					index: i,
					visible: false
				})
			} else {
				uni.setTabBarItem({
					index: i,
					visible: true
				})
			}
		})
	})

 // 下拉刷新
	onPullDownRefresh(() => {
		getTotalData();
		getRealTimeData();
		getMaterialStatData();
		getDispatchStatData();
		getWarningData();
		setTimeout(function() {
			uni.stopPullDownRefresh();
		}, 500);
	})
	  
	
	const moreyj = () => {
		console.log("yj")
	}
	// 紧急待办
	const waitDoData = ref([{
			"CREATIONTIME": "11-04 12:12",
			"APPROVALNAME": "审批通过",
			"VDEMO": "运单 D1254658542 已审批通过 请派车"
		},
		{
			"CREATIONTIME": "07-03 09:45",
			"APPROVALNAME": "司机签收",
			"VDEMO": "运单 D1254658542 司机已签收 请签收"
		}
	])



	// 安全预警
	const safetyWarning = ref([])



	const lineRankData = ref([])



	const imgSrcComputed = computed((val) => {
		return (val) => {
			if (val > 0) {
				return {
					color: '#0FBE72',
					src: '/static/home/up.png'
				}
			} else if (val < 0) {
				return {
					color: '#FC1344',
					src: '/static/home/down.png'
				}
			} else {
				return {
					color: '#A8A8A8',
					src: ''
				}
			}
		}
	})



	const salesShipmentOpts = reactive({
		color: ["#0167FE", "#0FBE72"],
		padding: [15, 0, 0, 0],
		dataLabel: false,
		dataPointShape: true,
		enableScroll: false,
		update: true,
		legend: {
			show: true,
		},
		xAxis: {
			disableGrid: true,
			scrollShow: false,
			itemCount: 6,
			boundaryGap: "justify",


		},
		enableScroll: true,
		yAxis: {
			gridType: "dash",
			dashLength: 2,

		},
		extra: {
			line: {
				type: "curve",
				width: 2,
				activeType: "hollow",
				linearType: "custom",
				onShadow: true,
				animation: "horizontal",


			}
		},

	})

	const salesShipmentOpts1 = reactive({
		color: ["#0167FE", "#0FBE72"],
		padding: [15, 0, 0, 0],
		dataLabel: false,
		update: true,
		dataPointShape: true,
		enableScroll: false,
		legend: {
			show: true,
		},
		xAxis: {
			disableGrid: true,
			scrollShow: false,
			itemCount: 5,



		},
		enableScroll: true,
		yAxis: {
			gridType: "dash",
			dashLength: 2,

		},
		extra: {
			line: {
				type: "curve",
				width: 30,
				activeType: "hollow",
				linearType: "custom",
				onShadow: true,
				animation: "horizontal",


			}
		},

	})

	const salesShipmentChartData = ref({
		categories: ["07-02", "07-03", "07-04", "07-05", "07-06", "07-07"],
		series: [{
				name: "采购到货量",
				data: [35, 8, 25, 37, 20, 20]
			}

		]
	})

	const salesShipmentChartData1 = ref(JSON.parse(JSON.stringify({
			categories: ["07-02", "07-03", "07-04", "07-05", "07-06", "07-07"],
			series: [{
					name: "派单",
					data: [35, 8, 25, 37, 20, 20]
				},
				{
					name: "签收",
					data: [70, 40, 65, 100, 44, 68]
				},

			]
		})


	))
</script>

<style lang="scss" scoped>
	.chartPage {
		background-color: #F0F3F6;
		padding: 0 16rpx;
		padding-top: v-bind(pdTop);
		background: linear-gradient(225deg, #e0ebf5, 10%, #f3f4f6);

		// box-sizing: border-box;
		.titleLine {
			display: flex;
			align-items: center;
			justify-content: space-between;

			.tabs {
				display: flex;
			}

			.title {
				font-size: 28rpx;
				font-weight: bold;
				color: #1A1A1A;

				.unit {
					font-size: 26rpx;
					font-weight: 500;
					color: #868686;
				}
			}

			.dropDown {
				// width: 108rpx;
				// height: 37rpx;
				background: #0167FE;
				border-radius: 9rpx;
				color: #fff;
				font-size: 24rpx;
				padding: 8rpx 10rpx;

				// 覆盖原有日期选择器组件样式
				:deep(.uniui-calendar:before) {
					display: none;
				}

				:deep(.uni-date-x) {
					background-color: inherit;
					color: #fff;
				}

				:deep(.uni-date__x-input) {
					padding: 0;
					height: auto;
					line-height: normal;
					font-size: 24rpx;
				}
			}

			.time {
				font-size: 26rpx;
				font-weight: 500;
				color: #6F6F6F;
			}
		}

		.cards {
			background-color: #fff;
			padding: 36rpx 20rpx;
			border-radius: 10rpx;
			margin-bottom: 15rpx;
		}


		.dataScreening {
			// width: 747rpx;
			// height: 1301rpx;
			background: #0C5FF9;
			// padding: 28rpx;
			margin-top: 30rpx;
			padding: 30rpx 30rpx 30rpx 35rpx;
			color: #fff;
			border-radius: 10rpx 10rpx 0rpx 0rpx;

			.title {
				font-size: 28rpx;
				font-weight: bold;
			}

			.dateSelect,
			.dateSelectS {
				background: rgba(255, 255, 255, 0.2);
				border-radius: 9rpx;
				font-size: 24rpx;
				padding: 8rpx 14rpx;

				// 覆盖原有日期选择器组件样式
				:deep(.uniui-calendar:before) {
					display: none;
				}

				:deep(.uni-date-x) {
					background-color: inherit;
					color: #fff;
				}

				:deep(.uni-date__x-input) {
					padding: 0;
					height: auto;
					line-height: normal;
					font-size: 24rpx;
				}
			}


			.borderLine {
				width: 100%;
				height: 1rpx;
				background: rgba(255, 255, 255, 0.18);
				margin: 26rpx 0 24rpx 0;
			}

			.mt-30 {
				margin-top: 30rpx;
			}

			.ml-50 {
				margin-left: 200rpx;
			}

			.total {
				height: 25rpx;
				font-size: 26rpx;
				font-family: PingFang SC;
				font-weight: 500;
				color: #EEEFF3;
			}



			.amount {
				margin-top: 20rpx;
				height: 52rpx;
				font-size: 50rpx;
				font-family: OPPOSans;
				font-weight: 800;
				color: #EEEFF3;
			}


			.compare {
				margin-top: 20rpx;
				height: 25rpx;
				font-size: 20rpx;
				font-family: PingFang SC;
				font-weight: 500;
				color: rgba(238, 239, 243, 0.8);
			}


		}

		.live {
			background: #3978F3;
			margin-bottom: 15rpx;
			border-radius: 0rpx 0rpx 10rpx 10rpx;
			padding: 15rpx 50rpx 15rpx 50rpx;

			.num {
				font-size: 36rpx;
				font-weight: 500;
				color: #FFFFFF;
				margin-bottom: 10rpx;
				text-align: center;


				.unit {
					font-size: 20rpx;
					margin-left: 3rpx;
					font-weight: 400;
					color: #FFFFFF;
				}
			}

			.explain {
				font-size: 22rpx;
				font-weight: 500;
				color: rgba(255, 255, 255, 0.6);
			}
		}

		.waitDo {
			padding-bottom: 0;

			.waitDoNum {
				font-size: 26rpx;
				font-weight: 500;
				color: #868686;
			}

			.waitDoContent {
				padding: 30rpx 0;
				border-bottom: 1rpx solid #DADADA;
				// align-items: flex-start;

				.waitDoLeft {
					// width: 170rpx;
					border-right: 1rpx solid #DADADA;
					margin-right: 20rpx;
				}

				.date {
					width: 140rpx;
					font-size: 24rpx;
					font-weight: 500;
					color: #1E5CDB;
					margin-bottom: 10rpx;
				}

				.time {
					font-size: 22rpx;
					font-weight: 500;
					color: #999999;
				}

				.smallTitle {
					font-size: 26rpx;
					font-weight: bold;
					color: #111111;
					margin-bottom: 10rpx;
				}

				.smallText {
					font-size: 24rpx;
					font-weight: 400;
					color: #797979;
				}
			}



		}

		.safetyWarning {
			overflow: hidden;

			.gradient {
				// background:linear-gradient(0deg, #ffe6e3, 10%, #ffffff);
				background: linear-gradient(#ffe6e3, #ffffff);
				padding: 20rpx 20rpx 0 20rpx;
			}

			.safetyWarningContent {
				padding: 0 20rpx 36rpx 20rpx;

				.safetyWarningContentLeft {
					font-size: 26rpx;
					font-weight: 500;
					color: #595959;

					.label {
						background: #E7724E;
						border-radius: 6rpx;
						padding: 6rpx;
						color: #fff;
						font-size: 24rpx;
						font-weight: 500;
						margin-right: 20rpx;
					}

					.num {
						font-size: 36rpx;
						font-weight: bold;
						color: #ED4A17;
					}
				}

				.safetyWarningContentRight {
					font-size: 26rpx;
					font-weight: 400;
					color: #ED4A17;
				}
			}


			.safetyWarningContent1 {
				.scrollview-box {
					white-space: nowrap;
					/* 滚动必须加的属性 */
					width: 100%;
					padding: 20rpx 20rpx 20rpx 20rpx;
				}

				.item {
					width: 190rpx;
					height: 120rpx;
					margin-right: 20rpx;
					display: inline-flex;
					/* item的外层定义成行内元素才可进行滚动 inline-block / inline-flex 均可 */
					flex-direction: column;
					background-color: #FFF2EE;


					.car {
						position: absolute;
						/* 图标容器设置为绝对定位 */
						margin-top: 80rpx;
						margin-left: 130rpx;
					}

					.labelback {
						background: #E7724E;
						border-radius: 6rpx;
						padding: 1px;
						/* 内边距 */
						margin: 5px;
						margin-right: 15rpx;
						/* 外边距 */
						width: auto;
						/* 宽度自动根据内容变化 */



						.label {
							margin-left: 12rpx;
							margin-top: 18rpx;
							font-family: PingFang SC;
							font-weight: 500;
							font-size: 20rpx;
							color: #FFFFFF
						}
					}



					.value {
						font-family: PingFang SC;
						font-weight: bold;
						font-size: 32rpx;
						color: #000000;
						margin-left: 20rpx;
						margin-top: 10rpx;
					}

					.value1 {
						font-family: PingFang SC;
						font-weight: normal;
						font-size: 18rpx;
						color: #000000;
						margin-left: 5rpx;
						margin-top: 10rpx;
					}


				}

			}



		}


		.capacityData {

			// margin-bottom: 15rpx;
			.capacityDataRight {
				.capacityDataRightTop {
					.capacityDataLeftNum {
						height: 44rpx;
						font-size: 50rpx;
						font-family: OPPOSans;
						font-weight: 800;
						color: #FF9900;
					}

					.capacityDataLeftUnit {
						height: 23rpx;
						font-size: 24rpx;
						font-family: PingFang SC;
						font-weight: bold;
						color: rgba(39, 39, 39, 0.6);
					}

					.capacityDataLeftDate {
						height: 26rpx;
						font-size: 26rpx;
						font-family: PingFang SC;
						font-weight: 500;
						color: #969696;
					}

					.capacityDataLeftDateNum {
						color: #FF9900;
					}


				}


				.divisionLine {
					height: 124rpx;
					width: 1rpx;
					background-color: rgba(168, 168, 168, 0.5);
				}



				.capacityDataRightTitle {
					height: 24rpx;
					font-size: 24rpx;
					font-family: PingFang SC;
					font-weight: 500;
					color: #8D8D8D;
					margin-bottom: 20rpx;
				}

				.capacityDataRightNum {

					height: 24rpx;
					font-size: 32rpx;
					font-family: PingFang SC;
					font-weight: bold;
					color: #090A0C
				}

				.capacityDataRightUnit {
					height: 21rpx;
					font-size: 22rpx;
					font-family: PingFang SC;
					font-weight: 500;
					color: #A8A8A8;
				}

				.capacityDataRightDate {
					height: 19rpx;
					font-size: 20rpx;
					font-family: PingFang SC;
					font-weight: 500;
					color: #979797;
				}

				.capacityDataRightRange {
					height: 16rpx;
					font-size: 20rpx;
					font-family: PingFang SC;
					font-weight: 500;

				}
			}
		}



		.table {

			.tr_title {
				height: 70rpx;
				background: #ECF4FF;
				display: flex;
				flex-direction: row;
				justify-content: flex-start;

				.th {
					height: 26rpx;
					font-size: 26rpx;
					line-height: 70rpx;
					font-family: PingFang SC;
					font-weight: bold;
					color: #0167FE;
					width: 28%;
					/* 文字居中 */
					text-align: center;
				}


				.th:first-child {
					width: 15%;
				}

			}

			.tr_content {
				height: 70rpx;
				display: flex;
				flex-direction: row;
				justify-content: flex-start;

				.td {
					line-height: 70rpx;
					height: 24rpx;
					font-size: 26rpx;
					font-family: PingFang SC;
					font-weight: 400;
					color: #121212;
					width: 28%;
					/* 文字居中 */
					text-align: center;
				}

				.td:first-child {
					width: 15%;
				}
			}




		}


	}
</style>
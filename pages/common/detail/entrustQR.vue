<template>
	<view class=" detail waybill">
		<view class="waybill-head bg-white mb-20">
			<div class="waybill-head-left">
				<view class="title">
					单号：{{ FormValue.BILLNO }}
				</view>
				<view class="desc">
					创建时间：{{ FormValue.CREATIONTIME }}
				</view>
			</div>
			<div class="waybill-head-right" v-if="statusName">
				{{ statusName }}
			</div>
		</view>

		<!-- 线路信息 -->
		<view class="bg-white route-warp mt-40">
			<view class="top mb-20 title">
				线路信息
			</view>
			<view class="start-end">

				<view class="start-end-left">
					<view class="start-icon">
						装
					</view>
					<u-line color="#aaa" border-style='dotted' direction='col' length="50%" margin="0 39rpx" />
					<view class="end-icon">
						卸
					</view>
				</view>
				
				<view class="start-end-right">
					<view class="start-end-top">
						<view class="title-box">
							<text>{{FormValue.SENDAREADTL}}</text>
							<u-icon name="map" size="40" color="#1864f8" class="map-icon"></u-icon>
						</view>
						<view class="desc">
							{{ FormValue.SENDCOMPANY || '发货企业为空' }}
						</view>
					</view>

					<view class="start-end-top mt-40">
						<view class="title-box">
								<text>{{FormValue.RECVAREADTL}}</text>
							<u-icon name="map" size="40" color="#1864f8" class="map-icon"></u-icon>
						</view>
						<view class="desc">
							{{ FormValue.RECVCOMPANY || '收货企业为空' }}
						</view>
					</view>


				</view>
			</view>

			<!-- <view class="route-desc mt-40">
					<view class="text-center" v-for="item in routesNum">
						<view class="title mb-30">
							{{ item.LABEL }}
						</view>
						<view class="num-box">
							<text class="font-w-600"> {{ item.VALUE }} </text>
							<text class="desc">{{ item.UNIT }}</text>
						</view>
					</view>
				</view> -->

		</view>

		<!-- 基础信息 -->
		<view class="bg-white mt-40 base-wrap" id="box1">
			<view class="title  mb-20">
				{{ tabsList[0]?.LABEL || '基础信息' }}
			</view>
			<view class="row-config mb-20">
				<view class="mater-row disflex justify-sb " v-for="config in orderConfig">
					<view class="label">
						{{ config.LABEL }}
					</view>
					<view class="value">
						<view v-if="config.VTYPE == 'exNum'">
							{{setArrToDictLabel(config.OTHER, FormValue[config.FIELD]) || FormValue[config.FIELD] +'SS' }}
						</view>
						<view class="" v-else>
							{{ FormValue[config.FIELD] }}
								<span> {{computedSUFFIX(config,item)}} </span>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 货物信息 -->
		<view class="mater-wrap bg-white" id="box2">
			<view class="title  mb-20">
				{{ tabsList[1]?.LABEL || '货物信息' }}
			</view>
			<view class="row-config mb-20" v-for="item in matersList">
				<view class="order-box ">
					单号：{{ item.BILLNO }}
				</view>
				<view class="mater-row disflex justify-sb" v-for="config in showCOLUMNS">
					<view class="label">
						{{ config.LABEL }}
					</view>
					<view class="value">
					     	{{ item[config.FIELD] }}
							<span> {{computedSUFFIX(config,item)}} </span>
					</view>
				</view>
			</view>
		</view>
	</view>

	<view class="fixed-btn">
		<u-button type="primary" @click="submit" class="sub-btn">{{ BtnName }}</u-button>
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

	import {
		getForm,
		getShowCol,
		getFormValue,
		getRules
	} from '@/common/form.js'

	import TopTabs from "@/components/TopTabs";
	import MasterForm from "@/components/MasterForm"
	import commonTable from "@/components/table";
	import {
		selectDictLabel
	} from "@/common/ruoyi";
	import {
		mapState,
		mapActions
	} from 'pinia'
	// import SendStore from '@/store/detail-ZLZH.js'
	// const SendDetail = SendStore();
	import SendStore from '@/store/assigned.js'
	const SendDetail = SendStore();

	const tabsList = ref([])

	const routesNum = reactive([{
			LABEL: "运输量",
			VALUE: '50',
			UNIT: 'KG',
		},
		{
			LABEL: "预计里程",
			VALUE: '500',
			UNIT: 'KM',
		},
		{
			LABEL: "预估运费",
			VALUE: '7',
			UNIT: '元',
		},
	])

	const stepsList = ref([])

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
	const BtnName = ref('接单')

	const queryUrl = ref('')
	const queryId = ref('')
	const FormRef = ref(null)
	const FormValue = ref({})
	const rules = ref({})
	const MConfig = ref([]) // 主表配置
	const SConfig = ref([]) // 子表配置 集合
	const subTableID = ref(null) // 子表的字段id  SUBLIST
	const sformValue = ref(null) // 子表的初始值
	const statusName = ref(null)
	const statusList = ref(null)

	const intoView = ref('')
	const scrollHeight = ref('200')
	const orderConfig = ref([]) // 基础信息配置
	const matersList = ref([]) // 物料信息
	const showCOLUMNS = ref([]) // 物料信息配置
	const allButton = ref([]) // 按钮

	const showButtonList = ref([])
	let saveURL = ''

	onLoad((options) => {
		queryId.value = options.BILLNO
		console.log("options.BILLNO",options.BILLNO)
		getPageConfig()
	})

	const getPageConfig = () => {
		
		global.$u.api.getConifg().then(res => {
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE,
				PAGES
			} = res.RESULT
			statusList.value = COLUMNS.filter(i => i.FIELD == 'BILLSTATUS')
			orderConfig.value = getShowCol(COLUMNS)
			if (SUBTABLE.length > 0) {
				showCOLUMNS.value = getShowCol(SUBTABLE[0].COLUMNS)
			}
			allButton.value = BUTTON
			queryUrl.value = SLOTCFG
			getDetail()
		})
	}
	const getDetail = () => {
		
		let data = {
			BILLNO: queryId.value,
		}
		global.$axios(queryUrl.value, data, 'POST').then(res => {
			FormValue.value = res.RESULT
			matersList.value = res.RESULT.SUBLIST
			statusList.value.length ? setExOrderStatus(FormValue.value) : null
		})
	}
	
	const submit = () => {
		const {		
			PK_PAGE,
		} = allButton.value[0]
	
		SendDetail.setTableData([FormValue.value])

		uni.navigateTo({
			url: `/pages/common/assigned/entust_driver?PAGEID=${PK_PAGE}&BILLNO=${queryId.value}`
		})
	}

	const computedSUFFIX = computed((config,row) => {
	  return (config,row) => {
		if(config.SUFFIX.includes('@')){
			return row[config.SUFFIX.replace('@','')]
		}else{
			return config.SUFFIX
		}
	  }
	})
	
	function setExOrderStatus(data) {
		try {
			let otherList = JSON.parse(statusList.value[0].OTHER)
			let newVal = otherList.filter(ele => ele.VALUE == data.DEPUTESTATUS)
			statusName.value = newVal[0].LABEL
			return newVal[0].LABEL
		} catch (error) {
			console.log("setExOrderStatus配置出错", error)
		}
	}
	const routeAddress = (address) => {
		if (address && address.includes('-')) {
			let arr = address.split('-');
			return {
				start: arr[0],
				end: arr[1]
			}
		} else {
			return {
				start: '路线起点为空',
				end: '路线终点为空'
			}
		}
	}

	const getSteps = () => {
		let URL = '/tms/tmsTransportNode/getNodeList';
		let data = {
			PK_SENDCAR: queryId.value,
		}
		global.$axios(URL, data, 'POST').then(res => {
			let newList = res.RESULT.map(i => {
				i.name = setExOrderStatus(i)
				return i
			})
			stepsList.value = newList
		})
	}

	const tabsChange = (e) => {
		intoView.value = 'box' + e
	}

	const opneMap = () => {
		uni.navigateTo({
			url: '/pages/common/detail/map-polyline'
		})
	}

	// 处理枚举数据转换的校验
	function setArrToDictLabel(Arr, value) {
		try {
			if (!value) return "";
			let newArr = JSON.parse(Arr);
			if (value.includes(",")) {
				let a = [],
					valueArr = value.split(",");
				valueArr.forEach((i) => {
					a.push(selectDictLabel(newArr, i));
				});
				return a.join(",");
			} else {
				return selectDictLabel(newArr, value);
			}
		} catch (error) {
			return "";
		}
	}
</script>

<style scoped lang="scss">
	.waybill {
		.title {
			font-size: 32rpx;
			font-weight: 600;
		}

		&-head {
			padding: 30rpx 20rpx;
			position: relative;

			&-left {

				.desc {
					color: $desc-color ;
					padding: 20rpx 0;
				}
			}

			&-right {
				position: absolute;
				right: 50rpx;
				top: 30rpx;
				width: 150rpx;
				height: 120rpx;
				font-size: 20rpx;
				line-height: 120rpx;
				text-align: center;
				color: #FE4141;
				background-image: url('../../../static/status-bg.png');
				background-size: 100% 100%;
				transform: rotate(30deg);
				opacity: .7;

				animation: mymove .3s 1;

			}
		}

		.route-warp {
			border-radius: $borderR;
			padding: $padding;
			margin: $pageLFP;
			margin-bottom: 15rpx;

			.top {
				font-weight: 600;
			}

			.start-end {
				padding-top: 20rpx;
				display: flex;

				&-left {
					width: 80rpx;
					text-align: center;
					// background-color: #de5f3e;
					position: relative;

					.start-icon {
						background-color: #56b291;
						color: #fff;
						width: 40rpx;
						height: 40rpx;
						line-height: 40rpx;
						border-radius: 30rpx;
						font-size: 24rpx;
						box-shadow: 0rpx 0rpx 16rpx #56b291;
						margin-left: 20rpx;
					}

					.end-icon {
						background-color: #ee613b;
						color: #fff;
						width: 40rpx;
						height: 40rpx;
						line-height: 40rpx;
						border-radius: 30rpx;
						font-size: 24rpx;
						box-shadow: 0rpx 0rpx 16rpx #ee613b;
						margin-left: 20rpx;
					}
				}

				&-right {
					width: 100%;

					.title-box {
						font-weight: 600;
						width: 100%;
						display: flex;
						justify-content: space-between;
					}

					.desc {
						color: $desc-color;
						padding-top: 10rpx;
					}
				}
			}
		}


		.base-wrap {
			border-radius: $borderR;
			padding: $padding;
			margin: $pageLFP;
			margin-bottom: 20rpx;

			.mater-row {
				padding: 20rpx 0;
			}
		}

		.route-desc {
			display: flex;
			border-radius: $borderR;
			padding: 20rpx;
			justify-content: space-around;
			background-color: #f6f8fc;
			width: 100%;
			text-align: center;

			.font-w-600 {
				font-weight: 600;
				font-size: 40rpx;
				padding-right: 10rpx;
			}

		}

		.mater-wrap {
			border-radius: $borderR;
			padding: $padding;
			margin: $pageLFP;

			.title {
				font-weight: 600;

			}

			.mater-row {
				padding: 16rpx;
				border-bottom: 1rpx solid #ededed;
				padding: $padding;
			}

			.row-config {
				background-color: #f5f7fb;
				border-radius: $listMB;

				.order-box {
					background-color: #ebf1f6;
					padding: $padding;
					border-radius: 12rpx 12rpx 0 0;
				}
			}
		}
	}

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
	}

	@keyframes mymove {
		from {
			top: 40rpx;
			right: -10rpx;
			width: 220rpx;
			height: 180rpx;
			line-height: 180rpx;
		}

		to {
			top: 30rpx;
			right: 50rpx;
			width: 150rpx;
			height: 120rpx;
			line-height: 120rpx;
		}
	}

	.detail {
		padding-bottom: 100rpx;
	}

	.fixed-btn {
		padding: 10rpx;
		background-color: $uni-bg-color;
		position: fixed;
		bottom: 0;
		left: 0;
		z-index: 10;
		width: 100%;

		.sub-btn {
			width: 100%;
		}
	}
</style>
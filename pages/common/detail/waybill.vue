<template>
	<!-- 运单详情 -->
	<view class="detail waybill">
		<view class="waybill-head bg-white">
			<div class="waybill-head-left">
				<view class="title">
					单号：{{ FormValue.BILLNO }}
				</view>
				<view class="desc">
					派车时间：{{ FormValue.CREATIONTIME }}
				</view>
			</div>
			<div class="waybill-head-right" v-if="statusName">
				{{ statusName }}
			</div>
		</view>

		<TopTabs :tabsList="tabsList" :hasQuery="false" @tabsChange="tabsChange" v-if="tabsList.length"></TopTabs>

		<scroll-view scroll-y="true" :scroll-into-view="intoView" :style="{'height':scrollHeight + 'px' }"
			@scroll="scroll" scroll-with-animation="true">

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
								<text> {{ FormValue.SENDCOMPANY }} </text>
								<u-icon name="map" size="40" color="#1864f8" class="map-icon"></u-icon>
							</view>
							<view class="desc">
								{{ FormValue.SENDADDRESSDTL || '' }}
							</view>
						</view>

						<view class="start-end-top mt-40">
							<view class="title-box">
								<text> {{ FormValue.RECVCOMPANY }} </text>
								<u-icon name="map" size="40" color="#1864f8" class="map-icon"></u-icon>
							</view>
							<view class="desc">
								{{ FormValue.RECVADDRESSDTL  || '' }}
							</view>
						</view>

					</view>
				</view>

				<view class="route-desc mt-40">

					<template v-for="item in routesNum">
						<view class="text-center" v-if=" !(item.ISSHOW == 2 && FormValue.ASSIGNMENTUNIT ==4) ">
							<view class="title mb-30">
								{{ item.LABEL }}
							</view>
							<view class="num-box">
								<text class="font-w-600"> {{ item.VALUE }} </text>
								<text class="desc">{{ item.UNIT }}</text>
							</view>
						</view>
					</template>
				</view>

			</view>

			<!-- 基础信息 -->
			<view class="bg-white mt-40 base-wrap" id="box1">
				<view class="title  mb-20">
					{{ tabsList[0]?.LABEL || '基础信息' }}
				</view>
				<view class="row-config mb-20">
					<template v-for="config in orderConfig">
						<view class="mater-row disflex justify-sb " v-if="setColShow(config, FormValue)">
							<view class="label">
								{{ config.LABEL }}
							</view>
							<view class="value">
								<view v-if="config.VTYPE == 'exNum'">
									{{setArrToDictLabel(config.OTHER, FormValue[config.FIELD]) }}
								</view>
								<view class="" v-else>
									{{ FormValue[config.FIELD] }}
								</view>
							</view>
						</view>
					</template>
				</view>
			</view>


			<!-- 货物信息 -->
			<view class="mater-wrap bg-white" id="box2" v-if="matersList.length">
				<view class="title  mb-20">
					{{ tabsList[1]?.LABEL || '货物信息' }}
				</view>

				<view class="row-config mb-20" v-for="item in matersList">
					<!-- 	<view class="order-box ">
						单号：{{ item.BILLNO }}
					</view> -->

					<template v-for="config in showCOLUMNS">
						<view class="mater-row disflex justify-sb" v-if="setShow(config)">
							<view class="label">
								{{ config.LABEL }}
							</view>
							<view class="value">
								<view v-if="config.VTYPE == 'exNum'">
									{{setArrToDictLabel(config.OTHER, FormValue[config.FIELD]) || FormValue[config.FIELD] +'SS' }}
								</view>
								<view class="" v-else>
									{{ item[config.FIELD] }}
									<span> {{computedSUFFIX(config,item)}} </span>
								</view>

							</view>
						</view>
					</template>

				</view>
			</view>


		
				<!-- 预约信息 -->
				<view class="trip-wrap bg-white mt-20" id="box3" v-if="YYINFOList.length>0">
					<view class="title  mb-20" >
						{{ tabsList[2]?.LABEL || '' }}
					</view>
					<view class="row-config mb-20">
						<template v-for="config in YYINFOConfig">
							<view class="mater-row disflex justify-sb " v-if="setColShow(config, FormValue)">
								<view class="label">
									{{ config.LABEL }}
								</view>
								<view class="value">
									<view v-if="config.VTYPE == 'exNum'">
										{{setArrToDictLabel(config.OTHER, FormValue[config.FIELD]) }}
									</view>
									<view class="" v-else>
										{{ FormValue[config.FIELD] }}
									</view>
								</view>
							</view>
						</template>
					</view>
				</view>
				<!-- 节点信息 -->
				<view class="trip-wrap bg-white mt-20" :id="YYINFOList.length > 0 ? 'box4' : 'box3'">
				
					<view class="title  mb-20">
						{{ tabsList[3]?.LABEL || '节点信息' }}
						<text class="map-btn" @click="opneMap">
							<u-icon name="map" size="30" color="#1864f8" class="map-icon"></u-icon>
							轨迹
						</text>
					</view>

					<u-time-line>
						<u-time-line-item nodeTop="2" v-for="item in stepsList">
							<!-- 此处自定义了左边内容，用一个图标替代 -->
							<template v-slot:node>
								<view class="u-node" style="background: #1864f8;">
									<u-icon name="pushpin-fill" color="#fff" :size="24"></u-icon>
								</view>
							</template>
							<template v-slot:content>
								<view>
									<view class="u-order-title">{{ item.name }}</view>
									<view class="u-order-desc">
										{{ item.VMEMO }}
									</view>
									<view class="u-order-time">{{ item.CREATIONTIME }}</view>
									<view v-if="item.URL && item.URL != '图片' ">
										<image class="u-order-img"
											:src="srcItem.includes('http')? srcItem : BaseURL+srcItem" mode=""
											v-for="srcItem in computedImage(item.URL)" @click="checkImage(srcItem)">
										</image>
									</view>
								</view>
							</template>
						</u-time-line-item>
					</u-time-line>
				</view>


			
		</scroll-view>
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
	import SendStore from '@/store/detail-ZLZH.js'
	const sysCode = ref(getApp().globalData.sysCode)
	const SendDetail = SendStore();


	const tabsList = ref([])

	const routesNum = reactive([{
			LABEL: "运输量",
			VALUE: '50',
			UNIT: 'KG',
			ISSHOW: 2,
		},
		{
			LABEL: "预计里程",
			VALUE: '500',
			UNIT: 'KM',
			ISSHOW: 1,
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
	const YYINFOList = ref(null)
	const intoView = ref('')
	const scrollHeight = ref('200')

	const orderConfig = ref([]) // 基础信息配置
	const YYINFOConfig = ref([]) // 预约信息配置
	const matersList = ref([]) // 物料信息
	const showCOLUMNS = ref([]) // 物料信息配置
	const showButtonList = ref([])
	let saveURL = ''
	const BaseURL = ref('')

	onLoad((options) => {
		let menuHeight = uni.getSystemInfoSync().screenHeight - uni.getSystemInfoSync().statusBarHeight - 150
		scrollHeight.value = menuHeight
		queryId.value = options.BILLNO
		BaseURL.value = getApp().globalData.BaseURL
		getPageConfig()
	})

	const setColShow = (config, row) => {
		if (config.ISSHOW == 1) return true
		let DATA = row;
		// console.log(config, row.BUSSTYPE)

		if (config.ISSHOW == 2 && config.SCRNCONDITION && evalFn(DATA, config)) {
			return false
		}
		return true
	}

	function evalFn(DATA, config) {
		return eval(config.SCRNCONDITION)
	}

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
	
				YYINFOList.value = COLUMNS.filter(i => i.FIELD == 'YYINFO')
			
			console.log("YYINFOList.value:",YYINFOList.value)
			queryUrl.value = SLOTCFG
			getDetail()
			getSteps()
			if (SUBTABLE.length > 1) {
				showCOLUMNS.value = getShowCol(SUBTABLE[1].COLUMNS)
				orderConfig.value = getShowCol(SUBTABLE[0].COLUMNS)

				YYINFOConfig.value = getShowCol(SUBTABLE[2].COLUMNS)
				let menu = {
					PAGEID: SUBTABLE[1].BILLNO,
					MODULEID: ''
				}
				getMaters(SUBTABLE[1].SLOTCFG, menu)

				let newTablist = SUBTABLE.map((t, i) => {
					let tt = {
						LABEL: t.VNAME,
						VALUE: i + 1,
					}
					return tt;
				})
				tabsList.value = newTablist
			}

		})
	}

	const setShow = (config) => {
		if (matersList.value.length == 0 || !config.SCRNCONDITION) return true
		var MDATA = FormValue.value || {}
		try {
			if (config.SCRNCONDITION && eval(config.SCRNCONDITION)) {
				return false
			} else {
				return true
			}
		} catch (e) {
			return true
		}
	}


	const getDetail = () => {
		
		let data = {
			BILLNO: queryId.value,
		}
		global.$axios(queryUrl.value, data, 'POST').then(res => {
			uni.hideLoading()
			FormValue.value = res.RESULT
			console.log("FormValue.value：", FormValue.value)
			statusList.value.length ? statusName.value = setExOrderStatus(FormValue.value) : null
			routesNum[0].VALUE = FormValue.value.TOTALWEIGHT
			routesNum[0].UNIT = FormValue.value.UNIT
			routesNum[1].VALUE = FormValue.value.MILEAGE

			// routesNum[2].VALUE = FormValue.value.DZL
			// routesNum[3].VALUE = FormValue.value.JSL

			if (sysCode.value == 'LAZY') {
				// routesNum[0].LABEL = '预估运输量'
				// routesNum[0].ISSHOW = '1'
				routesNum.push({
					LABEL: "对账量",
					VALUE: FormValue.value.DZL,
					UNIT: FormValue.value.DZLUNIT,
					ISSHOW: 1,
				}, {
					LABEL: "结算量",
					VALUE: FormValue.value.JSL,
					UNIT: FormValue.value.JSLUNIT,
					ISSHOW: 1,
				})
			}


		})
	}


	const computedSUFFIX = computed((config, row) => {
		return (config, row) => {
			if (config.SUFFIX && config.SUFFIX.includes('@')) {
				return row[config.SUFFIX.replace('@', '')]
			} else {
				return config.SUFFIX
			}
		}
	})



	const computedImage = (list) => {
		return list.split(',')
	}
	const checkImage = (url) => {
		uni.previewImage({
			urls: url.includes('http') ? [url] : [BaseURL.value + url],
			current: 0,
			indicator: "number",
			longPressActions: null,
		})
	}
	const getMaters = (URL, menu) => {
		matersList.value = []
		let data = {
			PK_BILLNO: queryId.value,
			PAGEID: menu.PAGEID,
			MODULEID: menu.MODULEID
		}
		global.$axios(URL, data, 'POST').then(res => {
			matersList.value = res.RESULT
		})
	}


	function setExOrderStatus(data) {
		try {
			console.log(data)
			let otherList = JSON.parse(statusList.value[0].OTHER)
			// console.log(otherList)
			let newVal = otherList.filter(ele => ele.VALUE == data.BILLSTATUS)
			console.log(newVal)
			// statusName.value = newVal[0].LABEL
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
		console.log("e1111111111", e)
		intoView.value = 'box' + e
	}

	const opneMap = () => {
		let BILLNO = FormValue.value.BILLNO
		if (sysCode.value != 'JDWL') {
			uni.navigateTo({
				url: '/pages/common/detail/map-polyline?BILLNO=' + BILLNO
			})
		} else {
			uni.navigateTo({
				url: '/pages/JDWL/map/map-polyline?BILLNO=' + BILLNO
			})
		}
	}


	// 处理枚举数据转换的校验
	function setArrToDictLabel(Arr, value) {
		try {
			if (!value) return "";
			let newArr = JSON.parse(Arr);
			if (value) {
				console.log('newArr', newArr);
			}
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
	.detail {}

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
					color: $desc-color;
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
				color: #fe4141;
				background-image: url("../../../static/status-bg.png");
				background-size: 100% 100%;
				transform: rotate(30deg);
				opacity: 0.7;

				animation: mymove 0.3s 1;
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

		.u-order-img {
			width: 150rpx;
			height: 100rpx;
			border: 1rpx solid #ebf1f6;
			margin-top: 20rpx;
			border-radius: 6rpx;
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
	
	.label{
		width: 220rpx;
	}
</style>
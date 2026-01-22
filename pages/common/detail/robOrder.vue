<template>
	<!-- 抢单详情 -->
	<!-- <view class="detail waybill" v-if="FormValue.BILLNO" :style="{paddingBottom:showBtnStatus(btnList[0],FormValue)?'':'0rpx'}"> -->
	<view class="detail waybill" v-if="FormValue.BILLNO">
		<view class="waybill-head bg-white">
			<div class="waybill-head-left">
				<view class="title">
					订单号：{{ FormValue.BILLNO }}
				</view>
				<view class="desc">
					创建时间：{{ FormValue.CREATIONTIME }}
					<!-- {{ FormValue.CREATIONTIME }} -->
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
								<!-- <text> {{ routeAddress(FormValue.LINENAME).start }} </text> -->
								<text>{{FormValue.SENDADDRESS}}</text>
								<u-icon name="map" size="40" color="#1864f8" class="map-icon"></u-icon>
							</view>
							<view class="desc">
								{{ FormValue.SENDCOMPANY || '发货企业为空' }}
							</view>
						</view>

						<view class="start-end-top mt-40">
							<view class="title-box">
								<!-- <text> {{ routeAddress(FormValue.LINENAME).end }} </text> -->
								<text>{{FormValue.RECVADDRESS}}</text>
								<u-icon name="map" size="40" color="#1864f8" class="map-icon"></u-icon>
							</view>
							<view class="desc">
								{{ FormValue.RECVCOMPANY || '收货企业为空' }}
							</view>
						</view>


					</view>
				</view>

				<view v-show="false" class="route-desc mt-40" >
					<view class="text-center" v-for="item in routesNum">
						<view class="title mb-30">
							{{ item.LABEL }}
						</view>
						<view class="num-box">
							<text class="font-w-600"> {{ item.VALUE }} </text>
							<text class="desc">{{ item.UNIT }}</text>
						</view>
					</view>
				</view>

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
							<view v-if="config.CONTROLS == 'ExSelect'">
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
		</scroll-view>
		<!-- <view class="waybill-footer" @click="goToConfirmOrder" v-if="btnList.length > 0 && FormValue.BILLSTATUS == 2 && FormValue.ALREADYROB != 1">立即抢单</view> -->
		<!-- <view class="waybill-footer" @click="goToConfirmOrder" v-if="showBtnStatus()">立即抢单</view> -->
		<template v-if="btnList.length"  v-for="item in btnList" :key="item.BILLNO">
			<view class="waybill-footer" @click="clickBtn(item,FormValue)" v-if="showBtnStatus(item,FormValue)" >{{item.VNAME}}</view>
		</template>
	</view>
	<noData v-else />
	<u-modal v-model="showModel" show-cancel-button @confirm="confirmModel" :async-close="true"
		:content="modelContent">
	</u-modal>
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
	import noData from "@/components/noData/index.vue"
	import {
		selectDictLabel
	} from "@/common/ruoyi";
	import {
		getMyMenu,
		getUrlParams
	} from '@/common'
	
	
	import {
		mapState,
		mapActions
	} from 'pinia'
	import subscriptionSourceStore from '@/store/subscriptionSource.js'
	const SendDetail = subscriptionSourceStore();

	const tabsList = ref([])

	const routesNum = reactive([
		// {
		// 	LABEL: "距装货地",
		// 	VALUE: '50',
		// 	UNIT: 'K',
		// },
		// {
		// 	LABEL: "预计运输里程",
		// 	VALUE: '500',
		// 	UNIT: 'KM',
		// },
		// {
		// 	LABEL: "预估运费",
		// 	VALUE: '7',
		// 	UNIT: '元',
		// },
		{
			LABEL: "预计运输里程",
			VALUE: '500',
			UNIT: 'KM',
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

	const intoView = ref('')
	const scrollHeight = ref('200')

	const orderConfig = ref([]) // 基础信息配置
	const matersList = ref([]) // 物料信息
	const showCOLUMNS = ref([]) // 物料信息配置
	const showButtonList = ref([])
	const btnList = ref([])
	let saveURL = ''
	
	onLoad((options) => {
		console.log(options)
		let menuHeight = uni.getSystemInfoSync().screenHeight - uni.getSystemInfoSync().statusBarHeight - 200
		scrollHeight.value = menuHeight
		queryId.value = options.BILLNO
		getPageConfig()
	})
	

	const showBtnStatus = computed((btn, row)=> {
	 //  return () => {
		// return btnList.value.length > 0 && FormValue.value.BILLSTATUS == 2 && FormValue.value.ALREADYROB != 1 ?true :false
	 //  }
	
	  return (btn, row) => {
	  	if (!btn.SCRNCONDITION) return true
	  	try {
	  		if (btn.SCRNCONDITION.includes('DATA')) {
	  			let DATA = row
	  				// USERINFO = userStore.value;
	  				// USERINFO = {};
	  			if (eval(btn.SCRNCONDITION)) {
	  				return false
	  			}
	  			if (btn.OTHER) { //如果配置了代表要判断子表的数据
	  				let obj = JSON.stringify(btn.OTHER)
	  				let arr = row.SUBLIST.filter(ele => ele[obj.id] == obj.value)
	  				if (arr.length > 0) {
	  					return true
	  				} else {
	  					return false
	  				}
	  
	  			}
	  			return true
	  		}
	  	} catch (e) {
	  		console.error('按钮状态解析异常', e);
	  		return true
	  	}
	  	return false
	  }
	})
	
	
	// const scrollHeight = computed( ()=> {
	//   return () => {
	// 	// return showBtnStatus(btnList.value[0],FormValue.value)?uni.getSystemInfoSync().screenHeight - uni.getSystemInfoSync().statusBarHeight - 150 - 100:uni.getSystemInfoSync().screenHeight - uni.getSystemInfoSync().statusBarHeight - 100
	// 	return 1
	//   }
	// })

	
	const getPageConfig = () => {
		
		global.$u.api.getConifg().then(res => {
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE,
				PAGES,
				SUBLIST
			} = res.RESULT
			statusList.value = COLUMNS.filter(i => i.FIELD == 'BILLSTATUS')
			btnList.value = BUTTON
			if(btnList.value.length == 0){
				let menuHeight = uni.getSystemInfoSync().screenHeight - uni.getSystemInfoSync().statusBarHeight - 150
				// scrollHeight.value = menuHeight
			}
			
			if (SUBTABLE.length > 1) {
				showCOLUMNS.value = getShowCol(SUBTABLE[1].COLUMNS)
				orderConfig.value = getShowCol(SUBTABLE[0].COLUMNS)
				let menu = {
					PAGEID: SUBTABLE[1].BILLNO,
					MODULEID: ''
				}
				// getMaters(SUBTABLE[1].SLOTCFG, menu)
				console.log("showCOLUMNS",showCOLUMNS)
				let newTablist = SUBTABLE.map((t, i) => {
					let tt = {
						LABEL: t.VNAME,
						VALUE: i + 1,
					}
					return tt;
				})
				tabsList.value = newTablist
			}
			// matersList.value = SUBLIST
			queryUrl.value = SLOTCFG
			getDetail()
			// getSteps()
		})
	}


	const getDetail = () => {
		
		let data = {
			BILLNO: queryId.value,
		}
		global.$axios(queryUrl.value, data, 'POST').then(res => {
			FormValue.value = res.RESULT
			statusList.value.length ? setExOrderStatus(FormValue.value) : null
			// routesNum[0].VALUE = FormValue.value.TOTALWEIGHT
			// routesNum[1].VALUE = FormValue.value.MILEAGE
			// routesNum[2].VALUE = FormValue.value.MATEMONEY
			routesNum[0].VALUE = FormValue.value.MILEAGE
			
			matersList.value = res.RESULT.SUBLIST
		})
	}

	// const getMaters = (URL, menu) => {
	// 	matersList.value = []
	// 	let data = {
	// 		PK_BILLNO: queryId.value,
	// 		PAGEID: menu.PAGEID,
	// 		MODULEID: menu.MODULEID
	// 	}
	// 	global.$axios(URL, data, 'POST').then(res => {
	// 		matersList.value = res.RESULT
	// 	})
	// }

	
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
			let newVal = otherList.filter(ele => ele.VALUE == data.BILLSTATUS)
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
	
	const opneMap=()=>{
		uni.navigateTo({
			url:'./map-polyline'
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
	
	const modelContent = ref('')
	const showModel = ref(false)
	const saveDataModel = ref({})
	
	const confirmModel = () => {
		const url = saveDataModel.value.btn.ACTIONADDRESS
		let data = null
		if (saveDataModel.value.NODE) {
			data = {
				NODE: saveDataModel.value.NODE,
				BILLNO: saveDataModel.value.row.BILLNO
			}
		}else {
			data = [saveDataModel.value.row.BILLNO]
		}
		global.$axios(url, data, 'POST').then(res => {
			showModel.value = false
			global.$_showToast(res.MESSAGE || '提交成功')
			setTimeout(() => {
				pageInfo.currentPage = 1
				queryList()
				uni.navigateBack()
			}, 2000)
		}).catch(err => {
			showModel.value = false
		})
	}
	
	const clickBtn = (btn, row) => {
		const {
			VTYPE,
			ACTIONADDRESS,
			VNAME,
			ACTION,
			BILLNO,
			OTHER,
			PK_PAGE,
			PAGEPATH
		} = btn
	
		switch (VTYPE) {
			case "1": // 打开页面
					let confirmOrderData = {
						FormValues:FormValue.value,
						btnLists:btnList.value
					}
					SendDetail.setConfirmOrderData(confirmOrderData)
					uni.navigateTo({
						url: '/pages/subscriptionSource/confirmOrder'
					})
				break;
			case "3":
				let content = `您确定要${VNAME}(${row.BILLNO})吗？`;
				modelContent.value = content
				showModel.value = true
				saveDataModel.value = {
					btn: btn,
					row,
					...getUrlParams(ACTIONADDRESS)
				}

				break;
	
		
	
			default:
	
				break;
		}
	}
	
	
	// const goToConfirmOrder = ()=>{
	// 	let confirmOrderData = {
	// 		FormValues:FormValue.value,
	// 		btnLists:btnList.value
	// 	}
	// 	SendDetail.setConfirmOrderData(confirmOrderData)
	// 	uni.navigateTo({
	// 		url: '/pages/subscriptionSource/confirmOrder'
	// 	})
	// }
</script>

<style scoped lang="scss">
	.detail {}

	.waybill {
		padding-bottom: 120rpx;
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
				
				animation:mymove .3s 1;
				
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
				font-size: 36rpx;
				font-weight: bold;
				color: #000000;
				padding-right: 10rpx;
			}
			.title{
				font-size: 26rpx;
				font-weight: 500;
				color: rgba(0, 0, 0, 0.54);
			}
			.desc{
				font-size: 24rpx;
				font-weight: 500;
				color: rgba(0, 0, 0, 0.51);
			}

		}

		.mater-wrap {
			border-radius: $borderR;
			padding: $padding;
			margin: $pageLFP;

			.title {
				// font-weight: 600;
				font-size: 30rpx;
				font-weight: bold;
				color: #131212;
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
		&-footer{
			height: 98rpx;
			background: #226AFA;
			font-size: 28rpx;
			font-weight: 500;
			color: #FFFFFF;
			text-align: center;
			line-height: 98rpx;
			position: fixed;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 99;
		}
	}

	.trip-wrap {
		margin-top: 20rpx !important;
		border-radius: $borderR;
		padding: $padding;
		margin: $pageLFP;
		.map-btn{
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
	
	@keyframes mymove
	{
		from {
			top: 40rpx;
			right: -10rpx;
			width: 220rpx;
			height: 180rpx;
			line-height:  180rpx;
		}
		to {
			top: 30rpx;
			right:50rpx;
			width: 150rpx;
			height: 120rpx;
			line-height:  120rpx;
		}
	}
	
	.label{
		width: 220rpx;
	}
</style>
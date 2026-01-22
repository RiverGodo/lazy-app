<template>
	<!-- 运单详情 -->
	<view class="detail waybill">
		<view class="waybill-head bg-white">
			<div class="waybill-head-left">
				<view class="title">
					单号：{{ FormValue.BILLNO }}
				</view>
				<view class="desc">
					企业：{{ FormValue.COMPANYNAME }}
				</view>
			</div>
			<div class="waybill-head-right" v-if="statusName">
				{{ statusName }}
			</div>
		</view>

		<TopTabs :tabsList="tabsList" :hasQuery="false" @tabsChange="tabsChange" v-if="tabsList.length"></TopTabs>

		<scroll-view scroll-y="true" :scroll-into-view="intoView" :style="{'height':scrollHeight + 'px' }"
			@scroll="scroll" scroll-with-animation="true">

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
								{{setArrToDictLabel(config.OTHER, FormValue[config.FIELD])}}
							</view>
							<view class="" v-else>
								{{ FormValue[config.FIELD] }}
								{{ setSuffix( FormValue, config) }}
							</view>
						</view>
					</view>
				</view>
			</view>
			<!-- 货物信息 -->
			
			<view class="mater-wrap bg-white" id="box2">
				<view class="title  mb-20">
					{{ tabsList[1]?.LABEL || '结算信息' }}
				</view>
				<view class="row-config mb-20" v-for="(item,index) in matersList">
					<view class="mater-row disflex justify-sb " v-for="config in showCOLUMNS">
						<view class="label">
							{{ config.LABEL }}
						</view>
						<view class="value">

							<view v-if="config.VTYPE == 'exNum'">
								{{setArrToDictLabel(config.OTHER, item[config.FIELD]) }}
							</view>
							<view class="" v-else>
								{{ item[config.FIELD] }}
								<span> {{computedSUFFIX(config,item)}} </span>
							</view>
						</view>
					</view>
				</view>

			</view>
			<!-- 存疑信息 -->
			<view class="mater-wrap bg-white" id="box3">
				<view class="title  mb-20">
					{{ tabsList[2]?.LABEL || '' }}
				</view>

				<view class="row-config mb-20" v-for="(item,index) in koukList">

					<view class="mater-row disflex justify-sb" v-for="config in koukCOLUMNS">

						<view class="label">
							{{ config.LABEL }}


						</view>
						<view class="value">
							<view v-if="config.VTYPE == 'exNum'">

								{{setArrToDictLabel(config.OTHER, item[config.FIELD]) }}
							</view>
							<view class="" v-else>
								{{ item[config.FIELD] }}
								<span> {{computedSUFFIX(config,item)}} </span>
							</view>

						</view>

					</view>
				</view>
			</view>			
			<!-- 存疑信息 -->
			<view class="mater-wrap bg-white" id="box4">
				<view class="title  mb-20">
					{{ tabsList[3]?.LABEL || '存疑信息' }}
				</view>

				<view class="row-config mb-20" v-for="(item,index) in cunyiList">

					<view class="mater-row disflex justify-sb" v-for="config in cunyiCOLUMNS">

						<view class="label">
							{{ config.LABEL }}

						</view>
						<view class="value">
							<view v-if="config.VTYPE == 'exNum'">

								{{setArrToDictLabel(config.OTHER, item[config.FIELD]) }}
							</view>
							<view class="" v-else>
								{{ item[config.FIELD] }}
								<span> {{computedSUFFIX(config,item)}} </span>
							</view>

						</view>

					</view>
				</view>
			</view>
			
			<!-- 调量信息 -->
			<view class="mater-wrap bg-white" id="box5">
				<view class="title  mb-20">
					{{ tabsList[4]?.LABEL || '调量信息' }}
				</view>
			
				<view class="row-config mb-20" v-for="(item,index) in tiaoLiangList">
					
					<view class="mater-row disflex justify-sb" v-for="config in tiaoLiangCOLUMNS">
								
						<view class="label">
							{{ config.LABEL }}
			
						</view>
						<view class="value">
							<view v-if="config.VTYPE == 'exNum'">
								
							  {{setArrToDictLabel(config.OTHER, item[config.FIELD]) }}
							</view>
							<view class="" v-else>
								{{ item[config.FIELD] }}
								<span> {{computedSUFFIX(config,item)}} </span>
							</view>
							
						</view>
				
					</view>
				</view>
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
	const queryUrl = ref('')
	const queryId = ref('')
	const FormRef = ref(null)
	const FormValue = ref({})
	const dzValue = ref({
		PK_SENDCAR: "",
		RECECOMPANY: ""
	})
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
	
	const cunyiList = ref([]) // 存疑
	const cunyiCOLUMNS = ref([]) //
	const tiaoLiangList = ref([]) //调量
	const tiaoLiangCOLUMNS = ref([]) // 
	
	const koukList = ref([]) //扣款
	const koukCOLUMNS = ref([]) // 

	const showButtonList = ref([])
	let saveURL = ''
	

	onLoad((options) => {
		let menuHeight = uni.getSystemInfoSync().screenHeight - uni.getSystemInfoSync().statusBarHeight - 150
		scrollHeight.value = menuHeight
		queryId.value = options.BILLNO
		console.log(options)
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
			if (SUBTABLE.length > 1) {
				
				orderConfig.value = getShowCol(SUBTABLE[0].COLUMNS)
				showCOLUMNS.value = getShowCol(SUBTABLE[1].COLUMNS)
				koukCOLUMNS.value = getShowCol(SUBTABLE[2].COLUMNS)
				cunyiCOLUMNS.value = getShowCol(SUBTABLE[3].COLUMNS)
				tiaoLiangCOLUMNS.value = getShowCol(SUBTABLE[4].COLUMNS)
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
			queryUrl.value = SLOTCFG
			getDetail()
			getSteps()
		})
	}

	const getDetail = () => {
		
		let data = {
			BILLNO: queryId.value,

		}
		console.log(queryUrl.value, data)
		global.$axios(queryUrl.value, data, 'POST').then(res => {

			FormValue.value = res.RESULT
	     	cunyiList.value= FormValue.value.DOULIST
			tiaoLiangList.value= FormValue.value.CHGLIST
			koukList.value= FormValue.value.DEDUCTIONLIST
			console.log(FormValue.value,222)
			console.log(FormValue.value.CHGLIST,333)
			



			statusList.value.length ? setExOrderStatus(FormValue.value) : null
			routesNum[0].VALUE = FormValue.value.DTLNUM
			routesNum[1].VALUE = FormValue.value.DTLMILEAGE
			routesNum[2].VALUE = FormValue.value.MILEAGE
		})

	}

	// 拼接数据的后缀   携带@符号标识是变量  否则是常量
	const setSuffix = (data, cf) => {

		if (cf.SUFFIX.indexOf("|") < 0) {
			if (cf.SUFFIX.indexOf("@") < 0) return cf.SUFFIX;
			let suffixID = cf.SUFFIX.replace("@", "");
			return data[suffixID];
		}
		let arr = cf.SUFFIX.split("|"),
			unit = "";
		arr.forEach((item, index) => {
			if (item.indexOf("@") < 0) {
				unit = unit + (index == 0 ? "" : "/") + item;
			} else {
				unit = unit + (index == 0 ? "" : "/") + data[item.replace("@", "")];
			}
		});
		return unit;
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
			let otherList = JSON.parse(statusList.value[0].OTHER)
			let newVal = otherList.filter(ele => ele.VALUE == data.BILLSTATUS)
			statusName.value = newVal[0].LABEL
			return newVal[0].LABEL
		} catch (error) {
			console.log("setExOrderStatus配置出错", error)
		}
	}
	const computedSUFFIX = computed((config, row) => {
		return (config, row) => {
			if (config.SUFFIX.includes('@')) {
				return row[config.SUFFIX.replace('@', '')]
			} else {
				return config.SUFFIX
			}
		}
	})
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
		console.log(e, 131);
		intoView.value = 'box' + e
	}

	const opneMap = () => {
		uni.navigateTo({
			url: './map-polyline'
		})
	}

	// 处理枚举数据转换的校验
	function setArrToDictLabel(Arr, value) {
		console.log(Arr, 11, value);

		try {
			if (!value) return "";
			let newArr = JSON.parse(Arr);
			if (value.includes(",")) {
				let a = [],
					valueArr = value.split(",");
				valueArr.forEach((i) => {
					a.push(selectDictLabel(newArr, i));
				});
				console.log(Arr, 22, value, newArr);
				return a.join(",");
			} else {
				console.log(Arr, 33, value, newArr);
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
</style>
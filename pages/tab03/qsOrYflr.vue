<template>
	<!-- 运单详情 -->
	<view class="detail waybill">
		
		
		<tms-app-list v-if="matersList.length>0" :showCOLUMNS="showCOLUMNS" :allCOLUMNS="allCOLUMNS"
			:tableData="matersList" :btnList="showButton" @clickBtn="clickBtn" @clickAlone="clickAlone" />
		
		
		<view style="padding:0 16rpx;">
			<MasterForm ref="FormRef" v-model="FormValue" :mConfig="MConfig" 
				:detail="isDetail" />
		</view>
		
		<!-- 点击回显司机上传的数据，后台返回字段IS_EDIT=0允许司机修改， IS_EDIT=1不允许修改(隐藏提交按钮)  众联的逻辑 -->
		<view class="fixed-btn" @click="SubmitEvent" v-if="FormValue.IS_EDIT != 1">
			<view class="">
				提交
			</view>
		</view>

		<u-picker v-model="TimePickShow" mode="time" :default-time="TimePickValue" :params="TimePickParams"
			@confirm="setTimePickValue"></u-picker>

	</view>
</template>

<script setup>
	// /tms/tmsTransport/execution
	// {
	//     "NODE": "18",
	//     "BILLNO": "TP230901000003",
	//     "COORDINATE": "106.235871,38.497065",
	//     "LOADPOINTDESC": "宁夏回族自治区银川市金凤区建材大厦",
	//     "SIGNSTATUS": "1",
	//     "SIGNURL": "图片",
	//     "VMEMO": "",
	//     "SIGNLIST": [
	//         {
	//             "SIGNNUM": "1",
	//             "BILLNO": "TP2309010000032500"
	//         },
	//         {
	//             "SIGNNUM": "1",
	//             "BILLNO": "TP2309010000032511"
	//         }
	//     ]
	// }

	import ImageUpload from "@/components/Upload/img"
	import ImagePreview from "@/components/Upload/preview.vue"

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
	
	import {getToDay,getDateTime} from "@/common/util.js"

	import MasterForm from "@/components/MasterForm"
	import {
		selectDictLabel
	} from "@/common/ruoyi";
	import {
		mapState,
		mapActions
	} from 'pinia'
	
	
	
	import SendStore from '@/store/assigned.js'
	const SendDetail = SendStore();
	const LAZYUploadData=ref({})

	const UESRTYPE = ref(getApp().globalData.userType)


	const pageType = ref(1) // 是1签收，2原发录入 3卸货磅单


	const imgURL = ref(null)

	const TimePickShow = ref(false)
	const TimePickType = ref(null)
	const TimePickIndex = ref(0)
	const TimePickField = ref('')
	
	const TimePickParams = ref({
		year: true,
		month: true,
		day: true,
		hour: true,
		minute: true,
		second: true
	})

	const openTimePick = (t, i,Field) => {
		TimePickShow.value = !TimePickShow.value
		TimePickType.value = t
		TimePickIndex.value = i
		TimePickField.value = Field
	}
	
	const TimePickValue = ref(getToDay())

	const setTimePickValue = val => {
		let {
			year,
			month,
			day,
			hour,
			minute,
			second
		} = val
		let timeval = ""
		switch (TimePickType.value) {
			case "time":
				timeval = `${hour}:${minute}:${second}`
				break;
			case "date":
				timeval = `${year}-${month}-${day}`
				break;
			default:
				timeval = `${year}-${month}-${day} ${hour}:${minute}:${second}`
				break;
		}
		// matersList.value[TimePickIndex.value].ORIGINALTIME = timeval
		matersList.value[TimePickIndex.value][TimePickField.value] = timeval

	}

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

	const statusList = ref(null)

	const intoView = ref('')
	const scrollHeight = ref('200')

	const SIGNNUM = ref(0)

	const orderConfig = ref([]) // 基础信息配置
	const matersList = ref([]) // 物料信息
	const showCOLUMNS = ref([]) // 物料信息配置
	const showButtonList = ref([])
	let saveURL = ''
	
	
	
	const commonData = ref({})
	// const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	const showButton = ref([])
	const allButton = ref([])
	const ADDButton = ref([])
	const SLOTCFG = ref(null)
	const QUERY = ref([])
	const queryForm = ref(null)
	
	
	// const FormRef = ref(null)
	// const FormValue = ref({})
	// const rules = ref({})
	const MConfig = ref([]) // 主表配置
	const SConfig = ref([]) // 子表配置 集合
	
	
	

	const fileList1 = ref([])
	const url = ref("")
	const action = ref(getApp().globalData.BaseURL + "eos-api/sys/file/upload")
	const name = ref("file")
	const header = ref({
		Authorization: 'Bearer ' + getApp().globalData.Token
	})
	const formData = ref({
		BILLFROM: "0"
	})
	const sysCode = ref(getApp().globalData.sysCode)
	const cansetQsNum = ref(true) // 是否允许修改签收量
	onLoad((options) => {
		let menuHeight = uni.getSystemInfoSync().screenHeight - uni.getSystemInfoSync().statusBarHeight - 150
		scrollHeight.value = menuHeight
		queryId.value = options.BILLNO
		getPageConfig()
		let newMater = []
		SendDetail.tableData[0].SUBLIST.forEach(i => {
			console.log('SendDetail---',i)
			i.isCheck = false
			const UESRTYPE = getApp().globalData.userType
			let verify = UESRTYPE == '0' || UESRTYPE == '4' ? 0 : 1
			
			//货主或客户签收逻辑
			if (verify == 0) {
				if (i.COMPANYSIGN == 0) {
					if (getApp().globalData.systemName == '我找车企业') {
						i.TOTALNUM = i.METERSUTTLE
						// cansetQsNum.value = false
					}
					newMater.push(i)
				}
			} else { //司机签收
				if (i.DRIVERSIGN == 0) {
					if (getApp().globalData.systemName == '我找车企业') {
						i.TOTALNUM = i.METERSUTTLE
						// cansetQsNum.value = false
					}
					newMater.push(i)
				}
			}
					
					
		})
		// matersList.value = newMater
		matersList.value = JSON.parse(JSON.stringify(newMater))
		// console.log('METERSUTTLE', matersList.value);
		getLocation()
	})


	/** 地图获取坐标和位置 */
	const getLocation = (cfg) => {
		uni.getLocation({
			type: "gcj02",
			geocode: true, // 是否解析地址信息
			success: res => {
				let {
					province,
					city,
					district,
					poiName
				} = res.address
				let address = province + city + district + poiName,
					latLon = res.longitude + ',' + res.latitude;
				FormValue.value.address = address
				FormValue.value.COORDINATE = latLon
				LAZYUploadData.value = {LOCATION:"right-bottom","WATERMARKTEXT":address+'|'+getDateTime()}
			},
			fail: (err) => {
				console.log("address:", err)
			},
		});
	}

	
	const getPageConfig = () => {
		global.$u.api.getConifg().then(res => {
			commonData.value = res.RESULT
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE,
				PAGES,
				VNAME
			} = commonData.value
			
			statusList.value = COLUMNS.filter(i => i.FIELD == 'BILLSTATUS')
			if (VNAME.includes('原发') || VNAME.includes('装货磅单')) {
				pageType.value = 2
			}
			console.log(VNAME)
			if (VNAME.includes('卸货磅单')) {
				pageType.value = 3
			}
			
			
			
			showCOLUMNS.value = getShowCol(SUBTABLE[0].COLUMNS)
			allCOLUMNS.value = SUBTABLE[0].COLUMNS
			
			FormValue.value = getForm(COLUMNS)
			MConfig.value = COLUMNS
			rules.value = getRules(COLUMNS)
			
			
			console.log(FormValue.value)

		})
	}
	

	const SubmitEvent = () => {
		let URL = '/tms/tmsTransport/execution';
		let data = {
			"NODE": UESRTYPE.value == '0' ? 95 : 90, // 90 司机签收，  95货主签收
			"BILLNO": SendDetail.tableData[0].BILLNO,
			"COORDINATE": FormValue.value.COORDINATE,
			"LOADPOINTDESC": FormValue.value.address,
			
			...FormValue.value
			
			// "SIGNSTATUS": "1",
			// "SIGNURL": imgURL.value,
			// "VMEMO": FormValue.value.VMENO,
			// "SIGNLIST": [],
		}
		let newSub = [],
			vaildSub = true

		if (pageType.value == 2) {
			data.NODE = "18"
		}
		if (pageType.value == 3) {
			data.NODE = "63"
		}

		matersList.value.forEach(i => {
			let tnt = {
				"SIGNNUM": i.TOTALNUM ? i.TOTALNUM + '' : '',
				"BILLNO": i.BILLNO,
				"GROSS": i.GROSS ? i.GROSS + '' : '',
				"TARE": i.TARE ? i.TARE + '' : '',
				"SUTTLE": i.SUTTLE + '',
				"ORIGINALENTRYTIME": i.ORIGINALENTRYTIME,
				// "UNLOADENTRYTIME": i.UNLOADENTRYTIME,
			}


			if (pageType.value == 2 && !i.SUTTLE) {
				vaildSub = false
			}
			// if (i.isCheck || pageType.value == 2) {
			// 	newSub.push(tnt)
			// }

			if (pageType.value == 3 && !i.SUTTLE) {
				vaildSub = false
			}
			if (i.isCheck || pageType.value == 3 || pageType.value == 2) {
				newSub.push(tnt)
			}
		})

	// console.log(matersList.value)
	// console.log(newSub)

		// if (sysCode.value == 'LAZY') {
		// 	let haveGROSS = matersList.value.filter(ele => ele.GROSS == '' || !ele.GROSS)
		// 	if (haveGROSS.length) return global.$_showToast('请输入毛重~')
		// 	let haveTARE = matersList.value.filter(ele => ele.TARE == '' || !ele.TARE)
		// 	if (haveTARE.length) return global.$_showToast('请输入皮重~')

		// 	if (!imgURL.value || imgURL.value == '') {
		// 		return global.$_showToast('请上传图片~')
		// 	}
		// 	if(!item.ORIGINALENTRYTIME){
		// 		return global.$_showToast('请选择实际过磅时间~')
		// 	}
		// }



		// if (!vaildSub) {
		// 	return global.$_showToast('毛重必须大于皮重,请检查数据')
		// }
		// data.SIGNLIST = newSub
		
		data.SIGNLIST = matersList.value
		
		// console.log(data)
		
		global.$axios(URL, data, 'POST').then(res => {
			global.$_showToast('提交成功')
			setTimeout(() => {
				uni.$emit('reload')
				uni.navigateBack()
			}, 2000)
		})
	}

	function setSuffix(suffix, row) {
		if (!suffix) return ''
		if (suffix.includes('@')) {
			let id = suffix.replace('@', '');
			return row[id]
		} else {
			suffix
		}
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
	.detail {}

	.mustFill {
		color: #EC353D;
	}

	.my-number {
		padding: 20rpx 30rpx;

		.ExNumber-left {
			color: $red ;
			flex-shrink: 0;
			display: flex;
		}
	}

	.fixed-btn {
		width: 100%;
		padding: 20rpx;
		position: fixed;
		bottom: 0;
		background-color: $primary;
		text-align: center;
		font-size: 40rpx;
		color: #fff;
		z-index: 999;
	}

	.waybill {
		padding-bottom: 200rpx;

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
					display: flex;
					justify-content: space-between;

					.right {
						text-align: right;
					}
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

	.qs-num {
		font-size: 30rpx;
		color: #FE4141;
		font-weight: 600;
	}
</style>
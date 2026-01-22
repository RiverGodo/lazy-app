<template>
	<!-- 运单详情 -->
	<view class="detail waybill">
		<!-- 货物信息 -->
		<view class="mater-wrap bg-white" id="box2">
			<view class="title  mb-20">
				{{ '货物信息' }}
			</view>

			<view class="row-config mb-40" v-for="(item,index) in matersList">
				<view class="order-box " @click=" item.isCheck = !item.isCheck ">
					<view class="left disflex">
						单号：{{ item.BILLNO }}
					</view>
					<view class="right" v-if="pageType ==1 ">
						<image v-if="item.isCheck" src="/static/assigned/choeckboxhave.png" mode=""
							class="customCheckbox-image">
						</image>
						<image v-else src="/static/assigned/choeckboxno.png" mode="" class="customCheckbox-image">
						</image>
					</view>
				</view>
				<view class="order-box " v-if="item.CARNO">
					<view class="left">
						车号：{{ item.CARNO }}
					</view>
				</view>
				<view class="order-box" v-if="item.DRIVERNAME">
					<view class="left">
						司机：{{ item.DRIVERNAME }}
					</view>
				</view>
				<view class="order-box" v-if="item.MATERIALNAME">
					<view class="left">
						物料：{{ item.MATERIALNAME }}
					</view>
				</view>
				<view class="mater-row disflex justify-sb" v-for="config in showCOLUMNS">
					<view class="label">
						{{ config.LABEL }}
					</view>
					<view class="value">
						{{ item[config.FIELD] }}
						{{ setSuffix(config.SUFFIX,item)   }}
					</view>
				</view>

				<!-- 报量 -->
				<view class=" disflex justify-sb mb-30 my-number" v-if="pageType==1">
					<view class="ExNumber-left">
						<!-- {{ pageType==1?'签收量':'原发量' }}	 -->
						签收量
					</view>
					<view class="disflex">
						<u-number-box v-if="cansetQsNum" v-model="item.TOTALNUM" bg-color="#fff" size="32"
							:positive-integer="false" color="red"></u-number-box>
						<view class="qs-num" v-else>
							{{ item.TOTALNUM }}
						</view>
					</view>
				</view>

				<view v-if="pageType==2 || pageType==3">
					<view class=" disflex justify-sb mb-30 my-number">
						<view class="ExNumber-left">
							<view class="mustFill" v-if="sysCode == 'LAZY'">*</view>
							毛重
						</view>
						<view class="disflex">
							<u-input v-model="item.GROSS" type="number" border :height="50" style="width: 200rpx;"
								:disabled="FormValue.IS_EDIT != 1?false:true" @input="calcNum($event, index,'GROSS')"
								@blur="inputBlur(index,'GROSS')" />
						</view>
					</view>
					<view class=" disflex justify-sb mb-30 my-number">
						<view class="ExNumber-left">
							<view class="mustFill" v-if="sysCode == 'LAZY'">*</view>
							皮重
						</view>
						<view class="disflex">
							<u-input v-model="item.TARE" type="number" border :height="50" style="width: 200rpx;"
								:disabled="FormValue.IS_EDIT != 1?false:true" @input="calcNum($event, index,'TARE')"
								@blur="inputBlur(index,'TARE')" />
						</view>
					</view>
					<view class=" disflex justify-sb mb-30 my-number">
						<view class="ExNumber-left">
							<view class="mustFill" v-if="sysCode == 'LAZY'">*</view>
							净重
						</view>
						<view class="disflex">
							<u-input v-model="item.SUTTLE" type="number" border :height="50" disabled
								@blur="inputBlur(index,'SUTTLE')" style="width: 200rpx;" />
						</view>
					</view>


					<view class=" disflex justify-sb mb-30 my-number" v-if="sysCode == 'LAZY'">
						<view class="ExNumber-left">
							<view class="mustFill" v-if="sysCode == 'LAZY'">*</view>
							实际过磅时间
						</view>
						<view class="disflex">
							<!-- <u-input  v-model="item.ORIGINALENTRYTIME"  border :height="50" disabled
								@click="FormValue.IS_EDIT != 1?openTimePick('datetime',index,'ORIGINALENTRYTIME'):''" style="width: 320rpx;" /> -->
							<view @click="FormValue.IS_EDIT != 1?openTimePick('datetime',index,'ORIGINALENTRYTIME'):''">{{item.ORIGINALENTRYTIME ||'请选择'}}</view>	
							
						</view>
					</view>

				</view>
			</view>
			<view class=" disflex justify-sb mb-30 my-number">
				<view class="label">
					备注
				</view>
				<view style="width: 500rpx;">
					<u-input v-model="FormValue.VMENO" type="textarea" :border="true"
						:disabled="FormValue.IS_EDIT != 1?false:true" />
				</view>
			</view>
			<view class=" disflex justify-sb mb-30 my-number">
				<view class="label disflex">
					<view class="mustFill" v-if="sysCode == 'LAZY'">*</view>
					{{sysCode == 'LAZY'?'上传磅单':'上传图片'}}
				</view>
				<view class="disflex">
					<!-- <u-number-box v-model="item.SIGNURL" bg-color="#fff" size="32" :positive-integer="false"
						color="red"></u-number-box> -->
					<!-- <u-upload @on-change="chang" @on-remove="remove" :action="action" :auto-upload="true" max-count="5"
						:header="header" :form-data="formData" :name="name" :file-list="fileList"
						:upload="upload"></u-upload> -->
					<ImagePreview v-if="FormValue.IS_EDIT == 1" :src="imgURL" />
					<ImageUpload v-else v-model="imgURL" :limit="3" :data="sysCode == 'LAZY'?LAZYUploadData:''" />

				</view>
			</view>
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
	
	
	
	import SendStore from '@/store/assigned.js'
	const SendDetail = SendStore();
	const LAZYUploadData=ref({})

	const tabsList = ref([])
	const UESRTYPE = ref(getApp().globalData.userType)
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

	const pageType = ref(1) // 是1签收，2原发录入 3卸货磅单

	const stepsList = ref([])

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
			i.isCheck = false
			if (sysCode.value == 'LAZY') {
				i.ORIGINALENTRYTIME =  i.ORIGINALENTRYTIME ? i.ORIGINALENTRYTIME : ''
				// i.UNLOADENTRYTIME =  i.UNLOADENTRYTIME ? i.UNLOADENTRYTIME : ''
				newMater.push(i)
			} else {
				if (i.DRIVERSIGN == 0 && i.COMPANYSIGN == 0) {
					if (getApp().globalData.systemName == '我找车企业') {
						i.TOTALNUM = i.METERSUTTLE
						// cansetQsNum.value = false
					}
					newMater.push(i)
				}
			}
		})
		matersList.value = newMater
		console.log('METERSUTTLE', matersList.value);
		getLocation()
	})


	const chang = (res, index, lists) => {
		let data = JSON.parse(res.data)
		if (data.SUCCESS) {
			let url = data.RESULT.FILEPATH
			fileList1.value = [...fileList1.value, url];
		} else {
			uni.showToast({
				title: `图片上传失败:${data.Message}`,
				duration: 2000,
				icon: "none",
			});
		}
	}

	const remove = (index, lists, name) => {
		fileList1.value.splice(index)
	}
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
	const inputBlur = (index, fildId) => {
		if (matersList.value[index][fildId] < 0) {
			matersList.value[index][fildId] = ''
			return global.$_showToast('输入值不可小于 0')
		}
		if (matersList.value[index].GROSS * 1 < matersList.value[index].TARE * 1) {
			matersList.value[index].TARE = ''
			return global.$_showToast('毛重必须大于皮重,请重新输入皮重')
		}
		matersList.value[index][fildId] = Number(matersList.value[index][fildId])?.toFixed(2) || 0
	}

	function calcNum(v, i, t) {
		let a = 0,
			b = 0;
		if (t == 'GROSS') {
			a = v
			b = matersList.value[i].TARE || 0
		} else if (t == 'TARE') {
			a = matersList.value[i].GROSS || 0
			b = v
		}
		let res = (Number(a)?.toFixed(2) - Number(b)?.toFixed(2)).toFixed(2)
		matersList.value[i].SUTTLE = res > 0 ? res : ''

		// matersList.value[i].SUTTLE = a - b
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
				PAGES,
				VNAME
			} = res.RESULT
			statusList.value = COLUMNS.filter(i => i.FIELD == 'BILLSTATUS')
			if (VNAME.includes('原发') || VNAME.includes('装货磅单')) {
				pageType.value = 2
			}
			console.log(VNAME)
			if (VNAME.includes('卸货磅单')) {
				pageType.value = 3
			}

			// #ifdef APP-PLUS
			uni.setNavigationBarTitle({
				title: VNAME
			});
			// #endif

			if (SUBTABLE.length) {
				showCOLUMNS.value = getShowCol(SUBTABLE[0].COLUMNS)
				// orderConfig.value = getShowCol(SUBTABLE[0].COLUMNS)
			}
			if (sysCode.value == 'LAZY') { //如果是的项目，需要有回显功能
				if (pageType.value == 2) { //原发录入回显
					let data = {
						PKBILLNO: queryId.value
					}
					global.$axios('/tms/tmsTransportOriginal/getOrinfo', data, 'POST').then(res => {
						let obtainedData = res.RESULT
						matersList.value.forEach((item, index) => {
							item.TOTALNUM = obtainedData[index].TOTALNUM
							item.GROSS = obtainedData[index].GROSS
							item.TARE = obtainedData[index].TARE
							item.SUTTLE = obtainedData[index].SUTTLE
							item.ORIGINALENTRYTIME = obtainedData[index].ORIGINALENTRYTIME
							// item.UNLOADENTRYTIME = obtainedData[index].UNLOADENTRYTIME
							// item.VMENO = obtainedData[index].VMEMO
							FormValue.value.VMENO = obtainedData[index].VMEMO
							imgURL.value = obtainedData[index].SIGNURL
							item.IS_EDIT = obtainedData[index].ORIGINALENTRYTIME.IS_EDIT
							FormValue.value.IS_EDIT = obtainedData[index].IS_EDIT
							// 图片上传的回显还没有
						})

						console.log(999, imgURL.value)

					})
				} else { //签收回显
					let data = {
						PKBILLNO: queryId.value
					}
					// global.$axios('/tms/tmsTransportSign/getSinfo', data, 'POST').then(res => {
					global.$axios('/tms/tmsTransportOriginal/getUNinfo', data, 'POST').then(res => {
						console.log(res.RESULT)
						let obtainedData = res.RESULT
						matersList.value.forEach((item, index) => {
							item.TOTALNUM = obtainedData[index].TOTALNUM
							item.DRIVERSIGNNUM = obtainedData[index].DRIVERSIGNNUM
							item.GROSS = obtainedData[index].GROSS
							item.TARE = obtainedData[index].TARE
							item.SUTTLE = obtainedData[index].SUTTLE
							item.ORIGINALENTRYTIME = obtainedData[index].ORIGINALENTRYTIME
							item.IS_EDIT = obtainedData[index].ORIGINALENTRYTIME.IS_EDIT
							// item.UNLOADENTRYTIME = obtainedData[index].UNLOADENTRYTIME
							// item.VMENO = obtainedData[index].VMEMO
							FormValue.value.VMENO = obtainedData[index].VMEMO
							FormValue.value.IS_EDIT = obtainedData[index].IS_EDIT
							// 图片上传的回显还没有
							imgURL.value = obtainedData[index].SIGNURL
						})
					})
				}
			}
		})
	}

	const SubmitEvent = () => {
		let URL = '/tms/tmsTransport/execution';
		let data = {
			"NODE": UESRTYPE.value == '0' ? 95 : 90, // 90 司机签收，  95货主签收
			"BILLNO": SendDetail.tableData[0].BILLNO,
			"COORDINATE": FormValue.value.COORDINATE,
			"LOADPOINTDESC": FormValue.value.address,
			"SIGNSTATUS": "1",
			"SIGNURL": imgURL.value,
			"VMEMO": FormValue.value.VMENO,
			"SIGNLIST": [],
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

		if (sysCode.value == 'LAZY' && pageType.value != 1) {
			let haveGROSS = matersList.value.filter(ele => ele.GROSS == '' || !ele.GROSS)
			if (haveGROSS.length) return global.$_showToast('请输入毛重~')
			let haveTARE = matersList.value.filter(ele => ele.TARE == '' || !ele.TARE)
			if (haveTARE.length) return global.$_showToast('请输入皮重~')

			if (!imgURL.value || imgURL.value == '') {
				return global.$_showToast('请上传图片~')
			}
			let haveORIGINALENTRYTIME = matersList.value.filter(ele => ele.ORIGINALENTRYTIME == '' || !ele.ORIGINALENTRYTIME)
			if (haveORIGINALENTRYTIME.length) return global.$_showToast('请选择实际过磅时间~')
			// if(!item.ORIGINALENTRYTIME){
			// 	return global.$_showToast('请选择实际过磅时间~')
			// }
		}



		if (!vaildSub) {
			return global.$_showToast('毛重必须大于皮重,请检查数据')
		}
		data.SIGNLIST = newSub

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
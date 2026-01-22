<template>
	<view class="bills">
		<scroll-view scroll-x="true" class="searchTop">
			<view v-for="row in searchData" class="disflex">
				<view v-for="config in mConfig" class="searchTop-chooese"
					:class="judge(config,highlightList)?'active':''" @click="clickTabs(row,config)">
					<view class="searchTop-chooese-title">{{config.LABEL}}</view>
					<view class="searchTop-chooese-content" v-if="config.CONTROLS == 'ExSelect'">
						{{setArrToDictLabel(config.OTHER, row[config.FIELD]) || '暂无数据'}}
					</view>
					<view class="searchTop-chooese-content" v-else-if="config.CONTROLS == 'ExAptitude'">
						{{setExJoint(config.OTHER,row).newStr}}
					</view>
					<view class="searchTop-chooese-content" v-else>
						{{setExReadCard(config,row) || '暂无数据'}}
					</view>
					<image v-if="judge(config,highlightList)" src="/static/assigned/top.png" mode=""
						class="searchTop-image"></image>
				</view>
			</view>
		</scroll-view>
		<view class="centent mt-20">
			<commonTable v-if="tableData.length>0" :showCOLUMNS="showCOLUMNS" :allCOLUMNS="allCOLUMNS"
				:tableData="tableData">
				<template #customCheckbox={row}>
					<view class="customCheckbox disflex" @click="clickCheckbox(row)">
						<image v-if="judge(row,selectedData)" src="/static/assigned/choeckboxhave.png" mode=""
							class="customCheckbox-image"></image>
						<image v-else src="/static/assigned/choeckboxno.png" mode="" class="customCheckbox-image">
						</image>
					</view>
				</template>
			</commonTable>
			<noData  v-if="showNoData" />
		</view>
		<view class="bills-footer">
			<view class="bills-footer-left">
				<text class="text">已选{{selectedData.length}}单,</text>
				<text class="text">合计:</text>
				<text class="text">{{totalWeight}}吨</text>
				<text class="text" v-show="totalWeight >= LOADWEIGHT">(满一车)</text>
			</view>
			<view class="bills-footer-right" @click="confirm">确认配置</view>
		</view>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onReady,
		onPullDownRefresh,
		onReachBottom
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
	import {
		GetDateAfter,
		evilFn,
		formatDate,
		deepClone,
		// selectDictLabel
	} from "@/common"
	import {
		selectDictLabel
	} from "@/common/ruoyi";

	import {
		setSuffix
	} from "@/common/index";

	import {
		mapState,
		mapActions
	} from 'pinia'
	import SendStore from '@/store/assigned.js'
	const SendDetail = SendStore();

	const {
		proxy
	} = getCurrentInstance();
	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	import commonTable from "@/components/table";

	const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	const tableData = ref([])
	const totalData = ref(null)
	const btnList = ref([])
	const allBUTTON = ref([])

	const showMsg = ref(false)
	const showModel = ref(false)

	// const form = ref({})
	const list = ref([])
	const sConfig = ref([])
	const rules = ref({})
	const modelValue = ref({})
	const formRef = ref(null)
	const mConfig = ref([])
	const allmConfig = ref([])
	const MODULEID = ref(null)
	const PAGEID = ref(null)
	const searchData = ref([])

	const queryForm = ref(null)
	const pageInfo = reactive({
		currentPage: 1,
		pageSize: 10,
		totalResult: 0,
		sortName: "",
		sortOrder: "",
	});

	const listUrl = ref('')
	const LOADWEIGHT = ref(null)
	const TRANSURPLUS = ref(null)
	const driverPAGEID = ref(null)

	onLoad((options) => {
		let aa = options.id.split(',')

		MODULEID.value = aa[0]
		PAGEID.value = aa[1]
		LOADWEIGHT.value = options.LOADWEIGHT //  车辆载重
		TRANSURPLUS.value = options.TRANSURPLUS // 物料余量
		driverPAGEID.value = options.PAGEID

		totalWeight.value = Number(TRANSURPLUS.value).toFixed(2)

		searchData.value = SendDetail.$state.tableData
		getPageConfig()
	})


	const getPageConfig = () => {
		
		global.$u.api.getConifg({
			MODULEID: MODULEID.value,
			PAGEID: PAGEID.value
		}).then(res => {
			// commonData.value = res.RESULT
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE,
				PAGES
			} = res.RESULT

			showCOLUMNS.value = getShowCol(COLUMNS)
			allCOLUMNS.value = COLUMNS
			// showButton.value = getShowCol(BUTTON)
			// mConfig.value = QUERY
			mConfig.value = getShowCol(QUERY)
			allmConfig.value = QUERY
			

			listUrl.value = SLOTCFG
			queryForm.value = getFormValue(QUERY)

			uni.hideLoading()


			// console.log(searchData.value[0].CARTYPEREQUIE)
			// console.log(mConfig.value)
			searchDataDefaultValue()

		})
	}

	const searchDataDefaultValue = ()=>{
		let haveValArr = allmConfig.value.filter(ele=>ele.DEFAULTVAL)
		haveValArr.forEach(item=>{
			if(item.DEFAULTVAL.includes('$')){
				queryForm.value[item.DEFAULTVAL.replace('$', '')] = searchData.value[0][item.DEFAULTVAL.replace('$', '')]
			}else if(item.DEFAULTVAL.includes('S$')){
				queryForm.value[item.DEFAULTVAL.replace('S$', '')] = searchData.value[0].SUBLIST[0][item.DEFAULTVAL.replace('S$', '')]
			}else{
				queryForm.value[item.FIELD] = item.DEFAULTVAL
			}
		})
		queryList()
	}

const showNoData = ref(false)

	const queryList = () => {
		
		showNoData.value = false
		let data = {
			MODULEID: MODULEID.value,
			PAGEID: PAGEID.value,
			PAGENUM: pageInfo.currentPage,
			PAGESIZE: pageInfo.pageSize,
			SORTNAME: pageInfo.sortName,
			REVERSE: pageInfo.sortOrder,
			PARENTPAGE: "",
			// BILLNO:searchData.value[0].BILLNO,
			...queryForm.value
		};
		global.$axios(listUrl.value, data, 'POST', true).then(res => {
			uni.stopPullDownRefresh()
			let {
				TOTAL,
				RECORDS,
				TOTALDATA,
				PAGES,
			} = res.RESULT;
			// console.log(999 , RECORDS);

			let newArr = RECORDS.filter(ele => ele.BILLNO != searchData.value[0].BILLNO)

			if (pageInfo.currentPage == 1) {
				tableData.value = []
				tableData.value = newArr
				showNoData.value = !newArr.length ? true : false
			} else {
				tableData.value = [...tableData.value, ...newArr]
			}
			if (pageInfo.currentPage <= PAGES) {
				pageInfo.currentPage += 1
			}
			totalData.value = TOTALDATA ? JSON.parse(TOTALDATA) : null;
			pageInfo.totalResult = TOTAL // 
			pageInfo.totalPages = PAGES // 总页数

		})
	}

	const highlightList = ref([])

	const clickTabs = (row, config) => {
		console.log(row, config)
		console.log(config.REVERFIELD)

		const fieldArr = config.REVERFIELD.includes(',') ? config.REVERFIELD.split(",") : [] // 如果是有，代表是拼接的参数，需要传多个值
		console.log(fieldArr)
		if (highlightList.value.some(ele => ele.BILLNO == config.BILLNO)) {
			highlightList.value.forEach((item, index) => {
				if (item.BILLNO == config.BILLNO) {
					highlightList.value.splice(index, 1)
					// queryForm.value[config.FIELD.replace('S$', '')] = ''

					console.log(config.REVERFIELD)
					if (fieldArr.length) {
						fieldArr.forEach(fieldArrItem => {
							queryForm.value[fieldArrItem.replace('S$', '')] = ''
						})
					} else {
						queryForm.value[config.REVERFIELD.replace('S$', '')] = ''
					}
				}
			})
		} else {
			console.log('执行了下面')
			highlightList.value.push(config)
			// queryForm.value[config.FIELD.replace('S$', '')] = setExReadCard(config,row)
			if (fieldArr.length) {
				fieldArr.forEach(fieldArrItem => {
					console.log(fieldArrItem)
					// console.log(fieldArrItem, setExReadCard(config, row, 'REVERFIELD'))
					// queryForm.value[fieldArrItem.replace('S$', '')] = setExReadCard(config, row, 'REVERFIELD')
					if(fieldArrItem.includes('S$')){
						queryForm.value[fieldArrItem.replace('S$', '')] = row.SUBLIST[0][fieldArrItem.replace('S$', '')]
					}else{
						queryForm.value[fieldArrItem] = row[fieldArrItem]
					}
				})
			} else {
				queryForm.value[config.REVERFIELD.replace('S$', '')] = setExReadCard(config, row, 'REVERFIELD')
			}
		}
		pageInfo.currentPage = 1
		console.log(queryForm.value)
		queryList()
	}
	const selectedData = ref([])
	const totalWeight = ref(null)
	const clickCheckbox = (row) => {
		if (selectedData.value.some(ele => ele.BILLNO == row.BILLNO)) {
			selectedData.value.forEach((item, index) => {
				if (item.BILLNO == row.BILLNO) {
					selectedData.value.splice(index, 1)
				}
			})
		} else {
			selectedData.value.push(row)
		}

		let num = 0
		selectedData.value.forEach(ele => {
			num += ele.SUBLIST.reduce((sum, e) => sum + Number(e.TRANSURPLUS || 0), 0)
		})

		// let num = selectedData.value.reduce((sum, e) => sum + Number(e.SUBLIST[0].TRANSURPLUS || 0), 0)
		totalWeight.value = (num + Number(TRANSURPLUS.value)).toFixed(2)
		// LOADWEIGHT.value   车辆载重
		// TRANSURPLUS.value  物料余量
	}
	const confirm = () => {
		let arr = [...searchData.value, ...selectedData.value]
		SendDetail.setTableData(arr)
		SendDetail.setBillsSelectedData(selectedData.value)
		uni.navigateTo({
			url: `/pages/common/assigned/driver?PAGEID=${driverPAGEID.value}&flag=bills`
		})
	}

	function judge(config, arr) {
		return arr.some(ele => ele.BILLNO == config.BILLNO)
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

	function setExJoint(config, data, flag = 'main') {
		try {
			let reg = new RegExp("[`~!@#$^&*()=|{}':;',\\[\\].<>《》/?~！@#￥……&*（）——|{}【】‘；：”“'。，、？ ]")
			let reg1 = new RegExp("[a-zA-Z0-9_\u4e00-\u9fa5]+")
			if (flag == 'main') {
				const {
					icon,
					id,
					label
				} = JSON.parse(config)
				let newarr = id.split(',')
				let newStr = ''
				newarr.forEach(item => {
					if (item.includes('$')) { //拼接变量
						let fileid = item.replace('$', '');
						newStr = newStr.concat(data[fileid])
					} else if (item.includes('#')) { //拼接字典
						let fileid = item.replace('#', '');
						let arr = allCOLUMNS.value.filter(ele => ele.FIELD == fileid)
						if (arr.length == 0) return
						if (arr[0].OTHER == '') return
						return newStr = newStr.concat(setArrToDictLabel(arr[0].OTHER, data[fileid]))
					} else {
						newStr = newStr.concat(item)
					}
				})
				return {
					icon: icon || 'car',
					newStr,
					label
				}
			} else if (flag == 'sub') {
				if (!config.id.includes('$')) return data[config.id]
				let newarr = config.id.split(',')
				let newStr = ''

				newarr.forEach(item => {
					let fileid = item.replace('$', '');
					let str = data[fileid] ? data[fileid] : reg.test(fileid) ? fileid : ''
					newStr = newStr.concat(str)
				})
				return reg1.test(newStr) ? newStr : '' //判断必须有个正常字符才显示
				// return newStr
			}
		} catch (error) {
			console.log("setExJoint配置出错", error)
		}
	}

	function setExReadCard(config, row, id = 'FIELD') {
		// console.log(config[id])
		// const fieldArr = config[id].includes(',') ? config.REVERFIELD.split(",") : []// 如果是有，代表是拼接的参数，需要传多个值
		// console.log(fieldArr)
		// if (fieldArr.length) {
		// 	fieldArr.forEach(item => {
		// 		// console.log(row.SUBLIST[0])
		// 		let val = null
		// 		// item.includes('S$') ?  : 
		// 		if (item.includes('S$')) {
		// 			let fileid = item.replace('S$', '')
		// 			console.log('fileidfileidfileid',fileid)
		// 			val = row.SUBLIST[0][fileid]
		// 			return val || ''
		// 			console.log(row.SUBLIST[0])
		// 		} else {
		// 			console.log('row[item]row[item]row[item]',row[item])
		// 			val = row[item]
		// 			return val || ''
		// 		}
		// 		console.log(val)
		// 		// return val || ''
		// 		// return row.SUBLIST[0][fileid] || ''
		// 	})
		// } else {



			if (config[id].includes('S$')) {
				let fileid = config[id].replace('S$', '')
				return row.SUBLIST[0][fileid] || ''
			} else {
				return row[config[id]] || ''
			}

		// }
	}
	// 下拉刷新
	onPullDownRefresh(() => {
		pageInfo.currentPage = 1
		setTimeout(function() {
			uni.stopPullDownRefresh();
		}, 1000);
		queryList()
	})
	// 加载更多
	onReachBottom(() => {
		if (pageInfo.currentPage > pageInfo.totalPages) {
			return global.$_showToast('没有更多数据了。')
		}
		queryList()
	})
</script>

<style scoped lang="scss">
	.bills {
		padding-bottom: 118rpx;

		.searchTop {
			background-color: #fff;
			padding: 16rpx;
			width: calc(750rpx - 32rpx);

			position: sticky;
			top: 0;
			left: 0;
			z-index: 999;

			&-image {
				width: 33rpx;
				height: 32rpx;
				position: absolute;
				bottom: -2rpx;
				right: -2rpx;
				z-index: 999;
			}

			&-chooese {
				flex: 1;
				background: #F5F6F9;
				border-radius: 11rpx;
				padding: 20rpx;
				text-align: center;
				margin-right: 20rpx;
				border: 2px solid #F5F6F9;
				position: relative;

				&-title {
					white-space: nowrap;
					font-size: 28rpx;
					font-weight: bold;
					color: #0C0C0C;
				}

				&-content {
					font-size: 22rpx;
					font-weight: 400;
					color: #0C0C0C;
					white-space: nowrap;
				}

				&.active {
					background: #ECF3FD;
					border: 2px solid #226AFA;
					border-radius: 11rpx;

					&-title {
						font-size: 28rpx;
						font-weight: bold;
						color: #306FED;
					}

					&-content {
						font-size: 22rpx;
						font-weight: 500;
						color: #306FED;
					}
				}
			}

		}

		.customCheckbox {
			margin-right: 25rpx;

			&-image {
				width: 38rpx;
				height: 38rpx;
			}
		}

		&-footer {
			width: 100%;
			height: 98rpx;
			// background-color: #307CFF;
			font-size: 28rpx;
			font-weight: 500;
			// color: #FFFFFF;
			text-align: center;
			line-height: 98rpx;
			position: fixed;
			bottom: 0;
			left: 0;
			z-index: 999;
			font-size: 28rpx;

			display: flex;

			&-left {
				color: #307CFF;
				background-color: #fff;
				width: 65%;
				display: flex;
				// flex-wrap: wrap;
				align-items: center;
				// justify-content: center;
				padding-left: 20rpx;
			}


			&-right {
				background-color: #307CFF;
				color: #fff;
				width: 35%;
			}

			.text:nth-of-type(1) {
				font-size: 26rpx;
				color: #6F6F6F;
			}

			.text:nth-of-type(2) {
				font-size: 26rpx;
				color: #171717;
				font-weight: bold;
			}

			.text:nth-of-type(3) {
				color: #DD1D1D;
				font-size: 30rpx;
				font-weight: bold;

			}

			.text:nth-of-type(4) {
				font-size: 26rpx;
				font-weight: 400;
				color: #4079EC;
			}
		}
	}
</style>
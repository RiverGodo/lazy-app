<template>
	<view class="list">
		<TopTabs :tabsList="tabsList" :hasQuery="hasQuery" @tabsChange="tabsChange" @queryChange="queryChange"
			:key="TopTabsIndex" v-if="tabsList.length"></TopTabs>
			
		<view v-if="pageCode == 'subscriptionSource'" class="mb-20 subscriptionSource">
			<customChooser :list="allLineList" value="BILLNO" :defaultValue="defaultValue"
				@change="clickCustomChooser" />
		</view>

		<view v-else-if="pageCode == 'HALL'" class="mb-20 subscriptionSource">
			<customChooser :list="allLineList" value="BILLNO" :defaultValue="defaultValue" label="VNAME"
				@change="clickCustomChooserHALL" />
		</view>
		<view class="myCar" :class="pageCode == 'subscriptionSource'?'myCarFooter':''">

			<filterSearch :config="queryConfig" :key="queryConfig" @resetPopup="resetPopup" @search="search"
				v-if="pageCode != 'subscriptionSource' && pageCode != 'HALL'  && !tabsList.length " @keywordBlur="keywordBlur" />
				
			<commonTable :showCOLUMNS="showCOLUMNS" :allCOLUMNS="allCOLUMNS" :tableData="tableData" ref="commonTableRef"
				v-if="tableData.length>0" :btnList="showButtonList" @clickBtn="clickBtn" @clickAlone="clickAlone"
				:countDownTime="pageCode == 'HALL'?permissDetailData.BIDENDTIME : ''" @refreshDetails="refreshDetails">
				
			</commonTable>
			<noData v-if="showNoData" />
			<u-modal v-model="showModel" show-cancel-button @confirm="confirmModel" :async-close="true"
				:content="modelContent">
			</u-modal>
		</view>
		<u-popup v-model="showFiltrate" mode="bottom">
			<view class="filtratePop">
				<view class="filtratePop-top">
					<Form ref="mFormRef" :config="queryConfig" v-model="queryForm" />
				</view>
				<view class="filtratePop-footer">
					<u-button type="primary" class="filtratePop-btn mr-20" @click="resetPopup">重置</u-button>
					<u-button type="primary" class="filtratePop-btn" @click="SearchEvent">查询</u-button>
				</view>
			</view>
		</u-popup>
		<view class="footer" v-if="pageCode == 'subscriptionSource'" @click="goSetting">
			订阅设置
		</view>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onPullDownRefresh,
		onTabItemTap,
		onReachBottom,
		onNavigationBarButtonTap,
		onHide,
		onBackPress
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance,
	} from 'vue';

	import {
		getForm,
		getShowCol,
		getFormValue

	} from '@/common/form.js'
	import {
		getMyMenu,
		getUrlParams
	} from '@/common'
	import {
		mapState,
		mapActions
	} from 'pinia'
	
	import Form from "@/components/Form"

	import SendStore from '@/store/detail-ZLZH.js'
	import TopTabs from "@/components/TopTabs"
	const SendDetail = SendStore();
	const emit = defineEmits(['change'])

	const sysCode = ref(getApp().globalData.sysCode)

	// 页签组件的参数
	const hasQuery = ref(false)
	const tabsList = ref([])
	const tabsID = ref(null)
	
	import SendStore2 from '@/store/assigned.js'
	const SendDetail2 = SendStore2();

	// import subscriptionSourceStore from '@/store/subscriptionSource.js'
	// const SendSubscriptionSourceStore = subscriptionSourceStore();

	let initPageID = null;
	const pageTitle = ref('列表')
	import commonTable from "@/components/table/record2";
	import filterSearch from "@/components/filterSearch/index.vue"
	import customChooser from "@/components/customChooser/index.vue"
	import noData from "@/components/noData/index.vue"


	// const { proxy } = getCurrentInstance();
	// const emit = defineEmits(["treeClick"]);

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
	const commonUrl = ref(null)

	const allLineList = ref([])
	const receivingParam = ref({})

	const winBiddingList = ref([{
			title: '第一名分配',
			num: 'ONEPRESENDCARNUM',
		},
		{
			title: '第二名分配',
			num: 'TWOPRESENDCARNUM',
			colorClass: 'two'
		},
		{
			title: '第三名分配',
			num: 'THREEPRESENDCARNUM',
			colorClass: 'tree'
		},
		{
			title: '第四名分配',
			num: 'FOURPRESENDCARNUM',
			colorClass: 'four'
		},
		{
			title: '第五名分配',
			num: 'FIVEPRESENDCARNUM',
			colorClass: 'five'
		},
	])
	const tabsChange = (t) => {
		pageInfo.currentPage = 1
		queryForm.value[tabsID.value] = t
		queryList()
	}
	onLoad((p) => {

		receivingParam.value = p

		commonUrl.value = getApp().globalData.BaseURL

		uni.showLoading()
		pageTitle.value = p.title
		// #ifdef APP-PLUS
		uni.setNavigationBarTitle({
			title: pageTitle.value
		});
		// #endif
		initPageID = getApp().globalData.activeMenuID.PAGEID
		getPageConfig()

		// #ifdef APP-PLUS
		// // 先隐藏 右上角新增按钮
		let pages = getCurrentPages();
		let page = pages[pages.length - 1];
		let webView = page.$getAppWebview();
		webView.setTitleNViewButtonStyle(0, {
			width: 0,
		});
		// #endif


	})

	onShow(() => {
		console.log('onShow要刷新页面了');

		if (pageCode.value == 'subscriptionSource') { //这个是为了在订阅货源页面更新路线
			getAllLine()
		} else if (pageCode.value == 'HALL') {
			clearInterval(timer.value);
			timer.value = null;
			count.value = 0
			getPermissDetail(customChooserVal.value)
		}
	})
	onHide(() => {
		if (pageCode.value == 'HALL') {
			clearInterval(timer.value);
			timer.value = null;
			count.value = 0
		}
	})
	onPullDownRefresh(() => {
		pageInfo.currentPage = 1
		setTimeout(function() {
			uni.stopPullDownRefresh();
		}, 1000);

		if (pageCode.value == 'HALL') {
			clearInterval(timer.value);
			timer.value = null;
			count.value = 0
			getPermissDetail(customChooserVal.value)
		} else {
			queryList()
		}

	})
	const TopTabsIndex = ref(0)
	
	// 获取是否需要开启顶部页签切换
	const getTopTabs = (data) => {  
		let tabs = data.filter(i => {
			return i.CONTROLS == 'ExTopTabs'
		})
		if (tabs.length) {
			hasQuery.value = true
			let statusID = tabs[0].OTHER;
			let tabsListArr = data.filter(i => {
				return i.FIELD == statusID
			});
			tabsID.value = statusID
			try {
				if (tabsListArr.length) {
					tabsList.value = JSON.parse(tabsListArr[0].OTHER)
					queryForm.value[tabsID.value] = tabsList.value[0].VALUE
				}
			} catch (e) {
				console.error('getTopTabs解析异常', e);
			}
		}
	}

	onReachBottom(() => {
		if (pageInfo.currentPage > pageInfo.totalPages) {
			return global.$_showToast('没有更多数据了。')
		}
		queryList()
	})



	const commonData = ref({})
	const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	 const showButtonList = ref([])
	const allButton = ref([])
	const ButtonList = ref([])
	const SLOTCFG = ref(null)
	const QUERY = ref([])

	const queryForm = ref({})
	const queryConfig = ref([])

	const pageInfo = reactive({
		currentPage: 1,
		pageSize: 10,
		totalResult: 0,
		sortName: "",
		sortOrder: "",
		totalPages: 0,
	});

	const tableData = ref([])
	const totalData = ref(null)
	const listUrl = ref('')

	const addBtnList = ref([])
	const pageCode = ref(null)

	onNavigationBarButtonTap((obj) => {
		clickBtn(addBtnList.value[0])
	})
	
	const showFiltrate = ref(false)
	const queryChange = () => {
		showFiltrate.value = true
	}

	const getPageConfig = () => {
		let portData = {}
		if (receivingParam.value.allId) { //如果有这个 代表的走别的页面进的列表
			let strArr = receivingParam.value.allId.split(',')
			portData = {
				BILLNO: receivingParam.value.BILLNO,
				MODULEID: strArr[0],
				PAGEID: strArr[1],
			}
		}
		global.$u.api.getConifg(portData).then(res => {
			commonData.value = res.RESULT
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE,
				PAGES,
				VCODE
			} = commonData.value
			allCOLUMNS.value = COLUMNS
			showCOLUMNS.value = getShowCol(COLUMNS)
			SendDetail.setShowCOLUMNS(showCOLUMNS.value)
			SendDetail.setCOLUMNS(COLUMNS)
			SendDetail.setMAINTABLE(MAINTABLE)
			SendDetail.setSUBTABLE(SUBTABLE)
			ButtonList.value = getShowCol(BUTTON)
			 showButtonList.value = ButtonList.value.filter(ele => ele.ACTION != "ADD" && ele.ISSHOW != 0)
			allButton.value = BUTTON
			listUrl.value = SLOTCFG
			getTopTabs(QUERY)
			queryForm.value = getFormValue(QUERY)
			queryConfig.value = getShowCol(QUERY)  
			pageCode.value = VCODE
			if (pageCode.value == 'subscriptionSource') {
				getAllLine()
			} else if (pageCode.value == 'HALL') {
				uni.showLoading()
				getHALLTopList()
			} else {
				addBtnList.value = ButtonList.value.filter(ele => ele.ACTION == "ADD")
				setPLUSBtn(addBtnList.value)
				queryList()
			}
			
			
		})
	}

	const setPLUSBtn = (arr) => {
		if (arr.length == 0) return
		// #ifdef APP-PLUS
		let pages = getCurrentPages();
		let page = pages[pages.length - 1];
		let webView = page.$getAppWebview();
		webView.setTitleNViewButtonStyle(0, {
			width: 50,
		});
		// #endif
	}

	const uToast = ref(null)
	const customChooserVal = ref(null)
	const showNoData = ref(false)
	const queryList = () => {
		showNoData.value = false
		let data = {
			PAGENUM: pageInfo.currentPage,
			PAGESIZE: pageInfo.pageSize,
			SORTNAME: pageInfo.sortName,
			REVERSE: pageInfo.sortOrder,
			PARENTPAGE: "",
			// BILLSTATUS:pageCode.value == 'APPQD'?2:null,
			...queryForm.value
		};
		
		if (pageCode.value == 'subscriptionSource') data.BILLNO = customChooserVal.value

		if (receivingParam.value.allId) { //如果有这个 代表的走别的页面进的列表
			let strArr = receivingParam.value.allId.split(',')
			data.BILLNO = receivingParam.value.BILLNO
			data.MODULEID = strArr[0]
			data.PAGEID = strArr[1]
		}

		data.KEYWORD = queryForm.value.KEYWORD || ''
		getApp().globalData.activeMenuID.PAGEID = initPageID
		global.$axios(listUrl.value, data, 'POST', true, true).then(res => {
			let {
				TOTAL,
				RECORDS,
				TOTALDATA,
				PAGES,
			} = res.RESULT;
			if (pageInfo.currentPage == 1) {
				tableData.value = []
				tableData.value = RECORDS
				showNoData.value = !RECORDS.length ? true : false
				
			} else {
				tableData.value = [...tableData.value, ...RECORDS]
			}
			if (pageInfo.currentPage <= PAGES) {
				pageInfo.currentPage += 1
			}
			totalData.value = TOTALDATA ? JSON.parse(TOTALDATA) : null;
			pageInfo.totalResult = TOTAL // 
			pageInfo.totalPages = PAGES // 总页数

		})
	}
	const modelContent = ref('')
	const showModel = ref(false)
	const saveDataModel = ref({})
	const clickAlone = (row) => {
		let btnList = allButton.value.filter(ele => ele.ACTION == "DTL")
		btnList.length ? clickBtn(btnList[0], row) : ''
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
		getApp().globalData.activeMenuID.PAGEID = initPageID

		switch (VTYPE) {
			case "1": // 打开页面
				getApp().globalData.activeMenuID.PAGEID = PK_PAGE
				uni.$off('reload')
				uni.$once('reload', () => {
					console.log('要刷新页面了');
					pageInfo.currentPage = 1
					queryList()
					if (pageCode.value == 'subscriptionSource') {
						getAllLine()
					}
				})
				let path = ''
				console.log("ACTIONADDRESS", ACTIONADDRESS)
				console.log("ACTION", ACTION)
				if (ACTION == "ADD") { // 新增
					path = `/pages/common/form/form?title=新增${pageTitle.value}`
				} else if (ACTION == "DTL") { // 详情
					// path = `/pages/common/detail/detail?BILLNO=${row.BILLNO}&title=${pageTitle.value}详情`
					// SendSubscriptionSourceStore.setconfirmOrderSelectedData(row)
					path = (PAGEPATH ? PAGEPATH : '/pages/common/detail/detail') +
						`?BILLNO=${row.BILLNO}&url=${ACTIONADDRESS}`
				} else if (ACTION == "EDIT") { // 编辑
					path = `/pages/common/form/form?isEdit=1&BILLNO=${row.BILLNO}&title=编辑${pageTitle.value}`
				} else {
					path = ACTIONADDRESS + `?BILLNO=${row.BILLNO}`
				}
				console.log('path', path);
				return uni.navigateTo({
					url: path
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

			case "21": // 打开自定义
				getApp().globalData.activeMenuID.PAGEID = PK_PAGE
				uni.$off('reload')
				uni.$once('reload', () => {
					console.log('要刷新页面了');
					pageInfo.currentPage = 1
					queryList()
					if (pageCode.value == 'subscriptionSource') {
						getAllLine()
					}
				})
				SendDetail2.setTableData([row])
				console.log('打开自定义', SendDetail2);
				getApp().globalData.activeMenuID.PAGEID = PK_PAGE
				let path21 = PAGEPATH + `?BILLNO=${row.BILLNO}&url=${ACTIONADDRESS}&title=${VNAME}&OTHER=${OTHER}`
				uni.navigateTo({
					url: path21
				})
				break;

			default:

				break;
		}
	}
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
		// else if(pageCode.value == 'jjcode'){
		// 	data = {
		// 		BILLNO: saveDataModel.value.row.BILLNO
		// 	}
		// }
		
		global.$axios(url, data, 'POST').then(res => {
			showModel.value = false
			global.$_showToast(res.MESSAGE || '提交成功')
			setTimeout(() => {
				pageInfo.currentPage = 1
				queryList()
			}, 2000)
		}).catch(err => {
			showModel.value = false
		})
	}
	const goToForm = () => {
		uni.navigateTo({
			url: '/pages/common/form/form'
		})
	}
	const resetPopup = (val) => {
		queryForm.value = {}
		pageInfo.currentPage = 1
		queryList()
	}
	const SearchEvent = () => {
		showFiltrate.value = false
		pageInfo.currentPage = 1
		queryList()
	}
	const keywordBlur = (val) => {
		queryForm.value.KEYWORD = val
		pageInfo.currentPage = 1
		queryList()
	}
	const goSetting = () => {
		uni.navigateTo({
			url: '/pages/subscriptionSource/setting'
		})
	}

	const defaultValue = ref(null)
	const getAllLine = () => {
		let data = {
			PAGENUM: pageInfo.currentPage,
			PAGESIZE: pageInfo.pageSize,
			// SORTNAME: pageInfo.sortName,
			// REVERSE: pageInfo.sortOrder,
			// PARENTPAGE: "",
		};
		global.$axios('/oms/app/subscriptionLine/getAllLine', data, 'POST', true, true).then(res => {
			let {
				TOTAL,
				RECORDS,
				TOTALDATA,
				PAGES,
			} = res.RESULT;
			// if (pageInfo.currentPage == 1) {
			// 	allLineList.value = []
			// 	allLineList.value = RECORDS
			// } else {
			// 	allLineList.value = [...allLineList.value, ...RECORDS]
			// }
			// allLineList.value = allLineList.value.map(item => {
			// 	return {
			// 		label: `${item.SENDAREASHI=='市辖区'?item.SENDAREASHENG:item.SENDAREASHI}-${item.RECVAREASHI=='市辖区'?item.RECVAREASHENG:item.RECVAREASHI}`,
			// 		...item
			// 	}
			// })

			// if (pageInfo.currentPage <= PAGES) {
			// 	pageInfo.currentPage += 1
			// }
			// pageInfo.totalResult = TOTAL // 
			// pageInfo.totalPages = PAGES // 总页数


			allLineList.value = [{
				label: '全部',
				BILLNO: null
			}]
			let arr = []
			if (RECORDS.length > 0) {
				arr = RECORDS.map(item => {
					return {
						label: `${item.SENDAREASHI == '市辖区' ? item.SENDAREASHENG : item.SENDAREASHI}-${item.RECVAREASHI == '市辖区' ? item.RECVAREASHENG : item.RECVAREASHI}`,
						...item
					}
				})
				allLineList.value.push(...arr)
			}

			if (allLineList.value.length > 0) {
				defaultValue.value = allLineList.value[0].BILLNO
				customChooserVal.value = defaultValue.value
				queryList()
			} else {
				queryList()
			}
		})
	}
	const clickCustomChooser = (e) => {
		customChooserVal.value = e
		pageInfo.currentPage = 1
		queryList()

	}
	// 获取交易大厅上方的横向滚动列表
	const getHALLTopList = () => {
		let url = queryConfig.value[0].OTHER
		let data = {
			PAGENUM: 1,
			PAGESIZE: 99
		}
		global.$axios(url, data, 'POST').then(res => {
			allLineList.value = res.RESULT.RECORDS
			defaultValue.value = res.RESULT.RECORDS[0].BILLNO
			customChooserVal.value = res.RESULT.RECORDS[0].BILLNO
			getDetailNoDynamic(defaultValue.value)

		}).catch(err => {})
	}
	const refreshDetails = () => {
		getDetailNoDynamic(customChooserVal.value)
	}
	const commonTableRef = ref('')
	const clickCustomChooserHALL = (e) => {
		customChooserVal.value = e
		// pageInfo.currentPage = 1
		// queryList()
		clearInterval(timer.value);
		timer.value = null;
		count.value = 0

		commonTableRef.value.clearCountDown()

		getDetailNoDynamic(e)
		uni.showLoading()
	}
	const timer = ref(null)
	const count = ref(0)
	const getDetailNoDynamic = (val) => {
		let data = {
			BILLNO: val
		}
		global.$axios(listUrl.value, data, 'POST').then(res => {
			tableData.value = [res.RESULT]
			// uni.hideLoading()
			getPermissDetail(val)
		}).catch(err => {})
	}
	const permissDetailData = ref({})
	const showTable = ref(true)

	const getPermissDetail = (val) => {
		if (!val) return uni.hideLoading()
		let data = {
			BILLNO: val
		}
		global.$axios(SendDetail.SUBTABLE[0].SLOTCFG, data, 'POST').then(res => {
			uni.hideLoading()
			permissDetailData.value = res.RESULT
			tableData.value[0].BILLSTATUS = permissDetailData.value.BILLSTATUS

			count.value = 10
			Verification()

		}).catch(err => {})
	}
	const Verification = () => {
		timer.value = setInterval(() => {
			if (count.value > 0 && count.value <= 10) {
				count.value--;
			} else if (count.value == 0) {
				getPermissDetail(customChooserVal.value); // 请求数据 
				clearInterval(timer.value);
				timer.value = null;
			}
		}, 1000);
	};


	// onHide((p) => {
	// 	console.log('执行了隐藏')
	// 	clearInterval(timer.value);
	// 	timer.value = null;
	// })
	onBackPress((p) => {
		console.log('执行了fahui')
		clearInterval(timer.value);
		timer.value = null;
	})
</script>

<style scoped lang="scss">
	.myCar {
		&.myCarFooter {
			padding-bottom: 120rpx;
		}

		.myCarItem {}
	}

	.footer {
		background-color: #307cff;
		height: 98rpx;
		font-size: 28rpx;
		font-weight: 500;
		color: #ffffff;
		line-height: 98rpx;
		text-align: center;
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: 99;
	}

	.subscriptionSource {
		padding: 20rpx 30rpx;
		background-color: #fff;
		position: sticky;
		top: 0;
		// left: 0;
		z-index: 99;
	}

	.bidInfo {
		margin-top: 30rpx;

		&-header {
			color: #2c76ff;
			font-size: 24rpx;

			&-left {
				font-weight: bold;
			}
		}

		&-tableBg {
			background-color: #fff;
			// padding: 14rpx 17rpx;
			overflow-y: auto;
			padding-top: 20rpx;

			.u-td {
				border: none;
			}

			.u-tr {
				border-bottom: 1rpx solid #bbbbbb;
			}

			.u-tr:first-child {
				border: none;
			}

			.u-th {
				background: rgba(48, 124, 255, 0.1);
				border: none !important;
				font-size: 28rpx;
				font-weight: 500;
				color: #151515;
			}
		}
	}
</style>
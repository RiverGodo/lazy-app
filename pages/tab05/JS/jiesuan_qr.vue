<template>
	
	<view class="">
<!-- 		<filterSearch :config="queryConfig" :key="queryConfig" @resetPopup="resetPopup" @search="search"
			v-if="pageCode != 'subscriptionSource'" @keywordBlur="keywordBlur" /> -->
			

<!-- 		<view class="filterSearch">
			<u-input v-if="keywordConfig.length > 0" v-model="keywordBlur" type="text" border @input="keywordBlur" @change="keywordBlur" :placeholder="keywordConfig[0].LABEL" />
			<text v-else></text>
		</view>
		<u-popup v-model="showFiltrate" mode="bottom" >
			<view class="filtratePop">
				<view class="filtratePop-top">
					<Form ref="mFormRef" :config="showConfig" v-model="form" />
				</view>
				<view class="filtratePop-footer">
					<u-button type="primary" class="filtratePop-btn mr-20" @click="resetPopup">重置</u-button>
					<u-button type="primary" class="filtratePop-btn" @click="search">查询</u-button>
				</view>
			</view>
		</u-popup>	 -->
		<view v-if="pageCode == 'subscriptionSource'" class="mb-20 subscriptionSource">
			<customChooser :list="allLineList" value="BILLNO" :defaultValue="defaultValue" @change="clickCustomChooser" />
		</view>
		
		<view class="myCar" :class="pageCode == 'subscriptionSource'?'myCarFooter':''">
	
			<commonTable :showCOLUMNS="showCOLUMNS" :allCOLUMNS="allCOLUMNS" :tableData="tableData"
				v-if="tableData.length>0" :btnList="ButtonList" @clickBtn="clickBtn"  @clickAlone="clickAlone" />
			<noData v-if="showNoData" />
			<u-modal v-model="showModel" show-cancel-button @confirm="confirmModel" :async-close="true"
				:content="modelContent">
			</u-modal>
		</view>
		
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
		onReachBottom,
		onNavigationBarButtonTap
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
		mapState,
		mapActions
	} from 'pinia'
	import SendStore from '@/store/detail-ZLZH.js'
	const SendDetail = SendStore();

	const emit = defineEmits(['change'])


	// import subscriptionSourceStore from '@/store/subscriptionSource.js'
	// const SendSubscriptionSourceStore = subscriptionSourceStore();

	let initPageID = null;
	const pageTitle = ref('列表')
	import commonTable from "@/components/table";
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
	const showFiltrate = ref(false)
	const allLineList = ref([])

	onLoad((p) => {
		commonUrl.value = getApp().globalData.BaseURL
		// console.log(p.BILLNO,"111")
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



	const commonData = ref({})
	const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	// const showButtonList = ref([])
	const allButton = ref([])
	const ButtonList = ref([])
	const SLOTCFG = ref(null)
	const QUERY = ref([])

	const queryForm = {}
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
		showFiltrate.value = true
		// clickBtn(addBtnList.value[0])
	})
	const getPageConfig = () => {
		global.$u.api.getConifg().then(res => {
			commonData.value = res.RESULT
			console.log(res.RESULT)  
			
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
			// showButtonList.value = ButtonList.value.filter(ele => ele.ACTION != "ADD" && ele.ISSHOW != 0)
			allButton.value = BUTTON
			listUrl.value = SLOTCFG

			console.log(getForm(QUERY))   //   所有的筛选字段
			queryForm.value = getFormValue(QUERY)
			queryConfig.value = QUERY
			// console.log(queryConfig.value)

			pageCode.value = VCODE
			if (pageCode.value == 'subscriptionSource') {
				getAllLine()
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

	const queryData = ref({})

	const customChooserVal = ref(null)

const showNoData = ref(false)

	const queryList = () => {
		console.log("queryData:",queryForm.value)
		showNoData.value = false
		let data = {
			PAGENUM: pageInfo.currentPage,
			PAGESIZE: pageInfo.pageSize,
			SORTNAME: pageInfo.sortName,
			REVERSE: pageInfo.sortOrder,
			PARENTPAGE: "",
			...queryForm.value
		};
		if(pageCode == 'subscriptionSource') data.BILLNO = customChooserVal.value
		data.KEYWORD = queryData.value.KEYWORD || ''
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
		btnList.length ? clickBtn(btnList[0], row) :''
	}
	const clickBtn = (btn, row) => {
		const {
			VTYPE,
			ACTIONADDRESS,
			VNAME,
			ACTION,
			BILLNO,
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
					queryData.value = {}
					pageInfo.currentPage = 1
					queryList()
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
				let content = `您确定要结算该单据(${row.BILLNO})吗？`;
				modelContent.value = content
				// console(row)
				showModel.value = true
				saveDataModel.value = {
					btn: btn,
					row
				}
				console.log("222", row.BILLNO);
				break;
			case "21": // 打开自定义
			console.log('打开自定义', SendDetail );
				// SendDetail.setTableData([row])
				getApp().globalData.activeMenuID.PAGEID = PK_PAGE
				let path21 = PAGEPATH + `?BILLNO=${row.BILLNO}&url=${ACTIONADDRESS}&title=${VNAME}&`
				uni.navigateTo({
					url: path21
				})
				break;
			default:

				break;
		}
	}
	const confirmModel = () => {
		
		let url = "bms/settle/carrierConfirm"
		let data = {
			BILLNO:saveDataModel.value.row.BILLNO
		}
		global.$axios(url, data, 'POST').then(res => {
			showModel.value = false
			global.$_showToast('提交成功')
			pageInfo.currentPage = 1
			queryList()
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
		queryData.value = {}
		pageInfo.currentPage = 1
		queryList()
	}
	const search = (val) => {
		queryData.value = val
		pageInfo.currentPage = 1
		queryList()
	}
	const keywordBlur = (val) => {
		console.log(val)
		queryData.value.KEYWORD = val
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
						label: `${item.SENDAREASHI=='市辖区'?item.SENDAREASHENG:item.SENDAREASHI}-${item.RECVAREASHI=='市辖区'?item.RECVAREASHENG:item.RECVAREASHI}`,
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
	// //筛选
	// const resetPopup = () => {
	// 	// showFiltrate.value = false
	// 	// emit('resetPopup')
	// }
	// const search = () => {
	// 	// emit('search', form.value)
	// }
	
</script>

<style scoped lang="scss">
	.myCar {
		&.myCarFooter {
			padding-bottom: 120rpx;
		}

		.myCarItem {}
	}

	.footer {
		background-color: #307CFF;
		height: 98rpx;
		font-size: 28rpx;
		font-weight: 500;
		color: #FFFFFF;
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
</style>
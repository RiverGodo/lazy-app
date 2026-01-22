<template>
	<view class="waybill" v-if="true">
		<TopTabs :tabsList="tabsList" :hasQuery="hasQuery" @tabsChange="tabsChange" @queryChange="queryChange"
			:key="TopTabsIndex" v-if="tabsList.length"></TopTabs>
		<view class="centent mt-20">
			<commonTable v-if="tableData.length>0" :showCOLUMNS="showCOLUMNS" :allCOLUMNS="allCOLUMNS"
				:tableData="tableData" :btnList="showButton" @clickBtn="clickBtn" @clickAlone="clickAlone" />
			<noData   v-if="showNoData" />
		</view>
		<u-modal v-model="showModel" show-cancel-button @confirm="confirmModel" :async-close="true"
			:content="modelContent">
		</u-modal>
		<u-popup v-model="showFiltrate" mode="bottom">
			<view class="filtratePop">
				<view class="filtratePop-top">
					<Form ref="mFormRef" :config="mConfig" v-model="queryForm" />
				</view>
				<view class="filtratePop-footer">
					<u-button type="primary" class="filtratePop-btn mr-20" @click="resetPopup">重置</u-button>
					<u-button type="primary" class="filtratePop-btn" @click="search">查询</u-button>
				</view>
			</view>
		</u-popup>
	</view>
	<noData v-else text="您还未认证,点击前往认证" @clickText="clickText" :showBtn="true" />
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onTabItemTap,
		onPullDownRefresh,
		onReachBottom,
		onNavigationBarButtonTap
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		onMounted,
		getCurrentInstance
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
	let initPageID = null;
	import {
		getMyMenu,
		getUrlParams
	} from '@/common'


	// import commonTable from "@/pages/hz/components/table";
	import commonTable from "@/components/table";
	import Form from "@/components/Form"
	import TopTabs from "@/components/TopTabs"
	import noData from "@/components/noData/index.vue"
	import useTabStore from '@/store/menus.js'
	import useUserStore from '@/store/user.js'
	import SendStore from '@/store/assigned.js'
	const menuConfig = computed(() => useTabStore().tab02)
	const userStore = computed(() => useUserStore().userInfo)
	const SendDetail = SendStore();
	const APPTYPE = ref(getApp().globalData.appType)
	const UESRTYPE = getApp().globalData.userType
	//用户为货主或者客户时候部验证是否认证 。用户认证按钮部需要验证是否认证
	let verify = UESRTYPE == '0' || UESRTYPE == '4' ? 0 : 1
	
	
	
	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
	const isOnLoad = ref(true)
	const getPageConfig = () => {
		global.$u.api.getConifg().then(res => {
			uni.hideLoading()
			commonData.value = res.RESULT
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE,
				PAGES
			} = commonData.value
			showCOLUMNS.value = getShowCol(COLUMNS)
			allCOLUMNS.value = COLUMNS
			showButton.value = getShowCol(BUTTON)
			allButton.value = BUTTON
			showButton.value = showButton.value.filter(ele => ele.ACTION != "ADD")
			ADDButton.value = allButton.value.filter(ele => ele.ACTION == "ADD")
           console.log("ADDButton.value:",ADDButton.value);
			if (ADDButton.value.length == 0) {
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
			}


			mConfig.value = QUERY
			listUrl.value = SLOTCFG
			queryForm.value = getFormValue(QUERY)
		
			getTopTabs()
			queryList()
		})
	}
	onLoad(() => {
		uni.setNavigationBarTitle({
			title: menuConfig.value.NAME
		});
		getApp().globalData.activeMenuID = {
			"MODULEID": menuConfig.value.BILLNO,
			"PAGEID": menuConfig.value.ACTION,
		}
		isOnLoad.value = true
		if (userStore.value.CERTIFICATIONSTATUS == 1 || verify == 0) {
			getPageConfig()
		}
	})
	onShow(() => {
		getApp().globalData.activeMenuID = {
			"MODULEID": menuConfig.value.BILLNO,
			"PAGEID": menuConfig.value.ACTION,
		}
		uni.$off("reload")
		uni.$once('reload', () => {
			getApp().globalData.activeMenuID = {
				"MODULEID": menuConfig.value.BILLNO,
				"PAGEID": menuConfig.value.ACTION,
			}
			pageInfo.currentPage = 1
			queryList()
		})
	})
	const TopTabsIndex = ref(0)
	onTabItemTap(() => {
		uni.setNavigationBarTitle({
			title: menuConfig.value.NAME
		});
		console.log('onTabItemTap22', isOnLoad.value);
		if (isOnLoad.value) return
		tableData.value = []
		TopTabsIndex.value++
		pageInfo.currentPage = 1
		queryForm.value[tabsID.value] = JSON.parse(JSON.stringify(0))
		queryList()
	})
	const commonData = ref({})
	const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	const showButton = ref([])
	const allButton = ref([])
	const ADDButton = ref([])
	const SLOTCFG = ref(null)
	const QUERY = ref([])
	const queryForm = ref(null)
	
	const chooseTabsIndex = ref(0)
	const pageInfo = reactive({
		currentPage: 1,
		pageSize: 10,
		totalResult: 0,
		sortName: "",
		sortOrder: "",
	});

	// 页签组件的参数
	const hasQuery = ref(false)
	const tabsList = ref([])
	const tabsID = ref(null)
	const list = ref([])
	const chooeseStatus = ref(0)
	const showFiltrate = ref(false)
	const filtrateBtn = () => {
		showFiltrate.value = true
	}
	const resetPopup = () => {
		//queryForm.value = {}
		 queryForm.value=getFormValue(mConfig.value)
		pageInfo.currentPage = 1
		//queryForm.value[tabsID.value] = chooseTabsIndex.value
		queryList()
	}
	const search = () => {
		pageInfo.currentPage = 1
		showFiltrate.value = false
		queryList()
	}
	const tabsChange = (t) => {
		pageInfo.currentPage = 1
		queryForm.value[tabsID.value] = t
		chooseTabsIndex.value = t
		queryList()
	}
	const queryChange = () => {
		showFiltrate.value = true
	}
	const tableData = ref([])
	const totalData = ref(null)
	const listUrl = ref('')
	const mConfig = ref([])
	const form = ref({})
	const modelContent = ref('')
	const showModel = ref(false)
	const saveDataModel = ref({})
	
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


	const clickText = () => {
		uni.switchTab({
			url: '/pages/tab05/tab05'
		})
	}

	// 获取是否需要开启顶部页签切换
	const getTopTabs = () => {
		let tabs = mConfig.value.filter(i => {
			return i.CONTROLS == 'ExTopTabs'
		})
		if (tabs.length) {
			hasQuery.value = true
			let statusID = tabs[0].OTHER;
			let tabsListArr = mConfig.value.filter(i => {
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

const showNoData = ref(false)

	// 运输状态运输状态 0-未开启 1-运输中  2运输完成
	const queryList = () => {
		console.log(queryForm.value)
			showNoData.value = false
		let data = {
			PAGENUM: pageInfo.currentPage,
			PAGESIZE: pageInfo.pageSize,
			SORTNAME: pageInfo.sortName,
			REVERSE: pageInfo.sortOrder,
			PARENTPAGE: "",
			...queryForm.value
		};
		global.$axios(listUrl.value, data, 'POST', true, true).then(res => {
			isOnLoad.value = false
			uni.hideLoading()
			uni.stopPullDownRefresh()
			let {
				TOTAL,
				RECORDS,
				TOTALDATA,
				PAGES,
			} = res.RESULT;
			// console.log(999 , RECORDS);
			// console.log(pageInfo.currentPage)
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

	const clickBtn = (btn, row) => {
		console.log('clickBtn', btn);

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
		uni.$off("reload")
		uni.$once('reload', () => {
			getApp().globalData.activeMenuID = {
				"MODULEID": menuConfig.value.BILLNO,
				"PAGEID": menuConfig.value.ACTION,
			}
			pageInfo.currentPage = 1
			queryList()
		})
		switch (VTYPE) {
			case "1": // 打开页面
				getApp().globalData.activeMenuID.PAGEID = PK_PAGE

				let path = ''
				if (ACTION == "ADD") { // 新增
					path = '/pages/common/form/form'
				} else if (ACTION == "DTL") { // 详情
					// path = `/pages/common/detail/waybill?BILLNO=${row.BILLNO}&url=${ACTIONADDRESS}`
					path = (PAGEPATH ? PAGEPATH : '/pages/common/detail/detail') +
						`?BILLNO=${row.BILLNO}&url=${ACTIONADDRESS}&PKBILLNO=${row.SUBLIST[0].PKBILLNO}&BILLSTATUS=${row.BILLSTATUS}`
				} else if (ACTION == "EDIT") { // 编辑
					path = `/pages/common/form/form?isEdit=1&BILLNO=${row.BILLNO}`
				} else if (ACTION == "CAROWNER") { //配载车主
					if (verify == 0) {
						SendDetail.setTableData([row])
						SendDetail.setbtnList(allButton.value)
						path = `/pages/hz/common/assigned/carOwner?PAGEID=${PK_PAGE}&flag=tab02`
					} else {
						SendDetail.setShowCOLUMNS(showCOLUMNS.value)
						SendDetail.setAllCOLUMNS(allCOLUMNS.value)
						SendDetail.setTableData([row])
						SendDetail.setbtnList(allButton.value)
						path = `/pages/common/assigned/carOwner?BILLNO=${row.BILLNO}`
					}
				} else if (ACTION == "DRIVERS") { //配载司机
					if (verify == 0) {
						SendDetail.setTableData([row])
						SendDetail.setbtnList(allButton.value)
						path = `/pages/hz/common/assigned/driver?PAGEID=${PK_PAGE}&flag=tab02&BILLNO=${row.BILLNO}`
					} else {
						SendDetail.setTableData([row])
						SendDetail.setbtnList(allButton.value)
						path = `/pages/common/assigned/driver?PAGEID=${PK_PAGE}&flag=tab02&BILLNO=${row.BILLNO}`
					}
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
				if (ACTION == "DELETE") {
					saveDataModel.value = {
						btn,
						row,
					}
					console.log(saveDataModel.value, "2222111")
				} else {

					saveDataModel.value = {
						btn,
						row,
						...getUrlParams(ACTIONADDRESS)
					}
					console.log(saveDataModel.value, "2222")
				}
				break;
			case "7":
				let allId = btn.ACTIONADDRESS.includes(',') ? btn.ACTIONADDRESS : btn.PAGEPATH
				uni.navigateTo({
					url: `/pages/common/list/list?allId=${allId}&BILLNO=${row.BILLNO}`
				})
				break;
			case "21": // 打开自定义
				SendDetail.setTableData([row])
				console.log('打开自定义', SendDetail);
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
	const clickAlone = (row) => {
		let btnList = allButton.value.filter(ele => ele.ACTION == "DTL")
		clickBtn(btnList[0], row)
	}
	const confirmModel = () => {


		let data = null
		if (saveDataModel.value.NODE) {
			data = {
				NODE: saveDataModel.value.NODE,
				BILLNO: saveDataModel.value.row.BILLNO
			}
		} else {
			data = [saveDataModel.value.row.BILLNO]
		}
		const url = saveDataModel.value.btn.ACTIONADDRESS
		global.$axios(url, data, 'POST').then(res => {
			showModel.value = false
			global.$_showToast('提交成功')
			pageInfo.currentPage = 1
			queryList()
		}).catch(err => {
			showModel.value = false
		})
	}

	/**
	 * 点击标题栏按钮事件
	 */
	onNavigationBarButtonTap((e) => {

		if (e.index == 0) {
			queryChange()
		} else if (e.index == 1) {

			console.log("ADD:", ADDButton.value[0])

			clickBtn(ADDButton.value[0], 0)

		}


	})
</script>

<style scoped lang="scss">
	.menu-liet {
		flex-wrap: wrap;
	}

	.waybill {}
</style>
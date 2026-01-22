<template>
	<view class="waybill" v-if="true">
		<TopTabs :tabsList="tabsList" :hasQuery="hasQuery" @tabsChange="tabsChange" @queryChange="queryChange"
			:key="TopTabsIndex" v-if="tabsList.length"></TopTabs>
		<view class="centent">
			<tms-app-list v-if="tableData.length>0" :showCOLUMNS="showCOLUMNS" :allCOLUMNS="allCOLUMNS"
				:tableData="tableData" :btnList="showButton" @clickBtn="clickBtn" @clickAlone="clickAlone" />
			<noData v-if="showNoData" />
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

	import commonTable from "@/components/table";
	import Form from "@/components/Form"
	import TopTabs from "@/components/TopTabs"
	import noData from "@/components/noData/index.vue"

	import useTabStore from '@/store/menus.js'
	import useUserStore from '@/store/user.js'
	import SendStore from '@/store/assigned.js'
	const menuConfig = computed(() => useTabStore().tab03)
	const userStore = computed(() => useUserStore().userInfo)
	const SendDetail = SendStore();
	const APPTYPE = ref( getApp().globalData.appType )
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
	onLoad(() => {
		uni.setNavigationBarTitle({
			title: menuConfig.value.NAME
		});
		getApp().globalData.activeMenuID = {
			"MODULEID": menuConfig.value.BILLNO,
			"PAGEID": menuConfig.value.ACTION,
		}
		isOnLoad.value = true

		tableData.value = []
		pageInfo.currentPage = 1
		isOnLoad.value = true
		if(userStore.value.CERTIFICATIONSTATUS==1 || verify == 0 ){
			getPageConfig()
		}
	})
	onShow(() => {
		getApp().globalData.activeMenuID = {
			"MODULEID": menuConfig.value.BILLNO,
			"PAGEID": menuConfig.value.ACTION,
		}
	})
	
	const showNoData = ref(false)

	const TopTabsIndex = ref(0)
	onTabItemTap(() => {
		if (isOnLoad.value) return
		tableData.value = []
		pageInfo.currentPage = 1
		TopTabsIndex.value++
		console.log(333, 'onTabItemTap' , userStore.value.CERTIFICATIONSTATUS);
		if (userStore.value.CERTIFICATIONSTATUS == 1 || verify == 0) {
			// tabsValue.value = JSON.parse(JSON.stringify(t))
			queryForm.value[tabsID.value] = JSON.parse(JSON.stringify(0))
			queryList()
		}
		uni.setNavigationBarTitle({
			title: menuConfig.value.NAME
		});
	})

	const commonData = ref({})
	const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	const showButton = ref([])
	const allButton = ref([])
	const SLOTCFG = ref(null)
	const QUERY = ref([])
	const queryForm = ref(null)
	const queryForm1 = ref(null)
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
	const tabsValue = ref(null)

	const list = ref([])
	const chooeseStatus = ref(0)

	const showFiltrate = ref(false)
	const filtrateBtn = () => {
		showFiltrate.value = true
	}
	const resetPopup = () => {
		pageInfo.currentPage = 1
		queryForm.value = JSON.parse(JSON.stringify(queryForm1.value))
		queryForm.value[tabsID.value] = tabsValue.value
		queryList()
	}
	const search = () => {
		pageInfo.currentPage = 1
		showFiltrate.value = false
		queryList()
	}

	const tabsChange = (t) => {
		pageInfo.currentPage = 1
		tabsValue.value = JSON.parse(JSON.stringify(t))
		queryForm.value[tabsID.value] = JSON.parse(JSON.stringify(t))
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
		if (userStore.value.CERTIFICATIONSTATUS == 1 || APPTYPE.value == 0) {
			queryList()
		}
	})
	// 加载更多
	onReachBottom(() => {

		uni.setNavigationBarTitle({
			title: menuConfig.value.NAME
		});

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
			mConfig.value = QUERY
			listUrl.value = SLOTCFG
			queryForm.value = getFormValue(QUERY)
			queryForm1.value = getFormValue(QUERY)
			getTopTabs()
			queryList()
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

			tabsValue.value = 0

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

	// 运输状态运输状态 0-未开启 1-运输中  2运输完成
	const queryList = () => {
		showNoData.value = false
		let data = {
			PAGENUM: pageInfo.currentPage,
			PAGESIZE: pageInfo.pageSize,
			SORTNAME: pageInfo.sortName,
			REVERSE: pageInfo.sortOrder,
			PARENTPAGE: "",
			...queryForm.value
		};
		global.$axios(listUrl.value, data, 'POST', true,true).then(res => {
			uni.hideLoading()
			uni.stopPullDownRefresh()
			let {
				TOTAL,
				RECORDS,
				TOTALDATA,
				PAGES,
			} = res.RESULT;
			isOnLoad.value = false
			// console.log(999 , RECORDS);
			if (pageInfo.currentPage == 1) {
				tableData.value = []
				tableData.value = RECORDS 
				showNoData.value = !RECORDS.length ? true :false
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
	const clickAlone = (row) => {
		let btnList = allButton.value.filter(ele => ele.ACTION == "DTL")
		clickBtn(btnList[0], row)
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
		uni.$off("reload")
		uni.$once('reload', () => {
			getApp().globalData.activeMenuID = {
				// "MODULEID": pageConifg.BILLNO,
				// "PAGEID": pageConifg.ACTION,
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
						`?BILLNO=${row.BILLNO}&url=${ACTIONADDRESS}`
				} else if (ACTION == "EDIT") { // 编辑
					path = `/pages/common/form/form?isEdit=1&BILLNO=${row.BILLNO}`
				} else if (ACTION == "QTDTL") { // 其它详情，比如磅单详情，委托单详情
					path = `/pages/common/form/form?isEdit=0&BILLNO=${row.BILLNO}&isDetail=1`
				}else if (ACTION == "CAROWNER") { //配载车主
					SendDetail.setShowCOLUMNS(showCOLUMNS.value)
					SendDetail.setAllCOLUMNS(allCOLUMNS.value)
					SendDetail.setTableData([row])
					SendDetail.setbtnList(showButton.value)
					path = `/pages/common/assigned/carOwner?BILLNO=${row.BILLNO}`
				} else if (ACTION == "DRIVERS") { //配载司机
					// SendDetail.setShowCOLUMNS(showCOLUMNS.value)
					// SendDetail.setAllCOLUMNS(allCOLUMNS.value)
					SendDetail.setTableData([row])
					SendDetail.setbtnList(showButton.value)
					path = `/pages/common/assigned/driver?BILLNO=${row.BILLNO}`
				}
				console.log('path', path);
				console.log('ACTION', ACTION);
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
				} else {
					console.log(getUrlParams(ACTIONADDRESS))
					saveDataModel.value = {
						btn,
						row,
						...getUrlParams(ACTIONADDRESS)
					}
				}
				break;
			case "7":
				let allId = btn.ACTIONADDRESS.includes(',')? btn.ACTIONADDRESS :btn.PAGEPATH
				uni.navigateTo({
					url:  `/pages/common/list/list?allId=${allId}&BILLNO=${row.BILLNO}`
				})
				break;
			case "21": // 打开自定义
				SendDetail.setTableData([row])
				console.log('打开自定义', SendDetail);
				getApp().globalData.activeMenuID.PAGEID = PK_PAGE
				let path21 = PAGEPATH + `?BILLNO=${row.BILLNO}&url=${ACTIONADDRESS}`
				uni.navigateTo({
					url: path21
				})
				break;
			default:
				break;
		}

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
</script>

<style scoped lang="scss">
	.menu-liet {
		flex-wrap: wrap;
	}

	.waybill {}
</style>
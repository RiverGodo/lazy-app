<template>
	<view class="waybill" v-if="userStore.CERTIFICATIONSTATUS == 1">
		<TopTabs :tabsList="tabsList" :hasQuery="hasQuery" @tabsChange="tabsChange" @queryChange="queryChange"
			:key="TopTabsIndex" v-if="tabsList.length"></TopTabs>

		<view class="centent mt-20">

			<tms-app-list v-if="tableData.length>0" :showCOLUMNS="showCOLUMNS" :allCOLUMNS="allCOLUMNS"
				:tableData="tableData" :btnList="showButton" @clickBtn="clickBtn" @clickAlone="clickAlone" />
			<noData v-if="showNoData " />
			<!-- <noData v-else :text="userStore.CERTIFICATIONSTATUS == 1 ? '暂无数据':'您还未认证,点击前往认证'" @clickText="clickText"
				:showBtn="true" /> -->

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
	const menuConfig = computed(() => useTabStore().tab02)
	const userStore = computed(() => useUserStore().userInfo)
	const SendDetail = SendStore();
	const APPTYPE = ref(getApp().globalData.appType)
	const UESRTYPE = getApp().globalData.userType
	//用户为货主或者客户时候部验证是否认证 。用户认证按钮部需要验证是否认证
	let verify = UESRTYPE == '0' || UESRTYPE == '4' ? 0 : 1
	// #ifdef APP-PLUS
	let gd = uni.requireNativePlugin("sn-huoyun-gd");
	// #endif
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

				mConfig.value = QUERY
				listUrl.value = SLOTCFG
				queryForm.value = getFormValue(QUERY)
				let showQUERY = getShowCol(QUERY)
				getTopTabs()

				if (hasQuery.value) {
					let pages = getCurrentPages();
					let page = pages[pages.length - 1];
					let webView = page.$getAppWebview();
					webView.setTitleNViewButtonStyle(0, {
						width: 0,
					});
				} else {
					if (showQUERY === 0) {
					let pages = getCurrentPages();
					let page = pages[pages.length - 1];
					let webView = page.$getAppWebview();
					webView.setTitleNViewButtonStyle(0, {
						width: 0,
					});
				}
			}
			queryList()
		})
	}

	onLoad(() => {


		// #ifdef APP-PLUS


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

		setTimeout(function() { // 延迟是为了让title可以成功被修改
			uni.setNavigationBarTitle({
				title: menuConfig.value.NAME
			});
		}, 200)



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
	const chooseTabsIndex = ref(0)
	onTabItemTap(() => {
		uni.setNavigationBarTitle({
			title: menuConfig.value.NAME
		});
		if (isOnLoad.value) return
		tableData.value = []
		TopTabsIndex.value++
		pageInfo.currentPage = 1
		queryForm.value[tabsID.value] = JSON.parse(JSON.stringify(0))
		if (userStore.value.CERTIFICATIONSTATUS == 1 || verify == 0) {
			queryList()
		}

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
	const pageInfo = reactive({
		currentPage: 1,
		pageSize: 5 ,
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
		queryForm.value = {}
		queryForm.value[tabsID.value] = chooseTabsIndex.value
		pageInfo.currentPage = 1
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

		if (userStore.value.CERTIFICATIONSTATUS == 1 || APPTYPE.value == 0) {
			if (showCOLUMNS.value.length) {
				queryList()
			} else {
				getPageConfig()
			}

		}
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
	const Location = ref({})
	const getLocation = (callback) => {
		uni.getLocation({
			type: "gcj02",
			geocode: true, // 是否解析地址信息
			success: res => {
				callback(res)
				Location.value.LOADPOINT = res.latitude + ',' + res.longitude
				Location.value.LOADPOINTDESC = res.address.province + res.address.city + res.address
					.district + res.address
					.poiName
			},
			fail: (err) => {
				console.log("address:", "-----", err)
			},
		});
	}


	getLocation()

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
		uni.showLoading({
			title: '加载中'
		})
		showNoData.value = false
		let data = {
			PAGENUM: pageInfo.currentPage,
			PAGESIZE: pageInfo.pageSize,
			SORTNAME: pageInfo.sortName,
			REVERSE: pageInfo.sortOrder,
			PARENTPAGE: "",
			...queryForm.value
		};
		global.$axios(listUrl.value, data, 'POST', true, false).then(res => {
			isOnLoad.value = false
			uni.stopPullDownRefresh()
			let {
				TOTAL,
				RECORDS,
				TOTALDATA,
				PAGES,
			} = res.RESULT;
			console.log(999 , RECORDS.length );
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
			let system= uni.getSystemInfoSync()
			if(system.osVersion < 7  && system.osName == "android"){
				setTimeout(()=>{
					uni.hideLoading()
				}, 350 * RECORDS.length  )
			}else if(system.osVersion < 9  && system.osName == "android"){
				setTimeout(()=>{
					uni.hideLoading()
				}, 250 * RECORDS.length  )
			}else if(system.osVersion < 11  && system.osName == "android"){
				setTimeout(()=>{
					uni.hideLoading()
				}, 100 * RECORDS.length  )
			}else{
				uni.hideLoading()
			}
			
			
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
			CHOOSE2SUB,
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
				} else if (ACTION == "QTDTL") { // 其它详情，比如磅单详情，委托单详情
					path = `/pages/common/form/form?isEdit=0&BILLNO=${row.BILLNO}&isDetail=1`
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

				} else if (ACTION == "ORDERDRIVERS") { //承运商 订单业务 配载司机
					SendDetail.setTableData([row])
					SendDetail.setbtnList(allButton.value)
					path = `/pages/hz/common/assigned/driver?PAGEID=${PK_PAGE}&flag=tab02`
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
				if (ACTIONADDRESS.includes('LOADPOINT=')) {
					row.LOADPOINT = Location.value.LOADPOINT
					row.LOADPOINTDESC = Location.value.LOADPOINTDESC
				}
				if (ACTION == "DELETE") {
					saveDataModel.value = {
						btn,
						row,
					}
				} else {
					saveDataModel.value = {
						btn,
						row,
						...getUrlParams(ACTIONADDRESS)
					}
				}
				if (CHOOSE2SUB == "SDK2") {
					privacyAgreed(row);
				} else if (CHOOSE2SUB == "SDK3") {
					send(row)
				} else if (CHOOSE2SUB == "SDK6") {
					stop(row);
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
				console.log('打开自定义', ACTIONADDRESS, OTHER);
				getApp().globalData.activeMenuID.PAGEID = PK_PAGE
				let path21 = PAGEPATH +
					`?BILLNO=${row.BILLNO}&url=${ACTIONADDRESS}&title=${VNAME}&OTHER=${OTHER}&ACTION=${ACTION}`
				uni.navigateTo({
					url: path21
				})
				break;
			default:
				break;
		}
	}

	const privacyAgreed = (row) => {

		gd.privacyAgreed(function(res) {


			auth(row);
		});
	}

	const auth = (row) => {
		var json = {
			appId: "com.soft.cys", //运单号
			enterpriseSenderCode: "1510064", //分单号
			appSecurity: "a44e5fb7f20445a0ab469e632f7b5c99294c1c9eaa4549359d736fa1efb59d55", //起点位置行政区划代码，调 用 start/stop/pause/restart 时 必填，调用 send 非必填
			environment: "debug", //起点位置行政区划代码，调 用 start/stop/pause/restart 时 必填，调用 send 非必填
		};

		gd.auth(json, function(res) {
			console.log("2222", res);
			start(row)

		});
	}





	const start = (row) => {

		var json = {
			'driverName': row.DRIVERNAME,
			'vehicleNumber': row.CARNO,
			'remark': '',
			'shippingNoteInfos': [{
				'shippingNoteNumber': row.shippingNoteNumber,
				'serialNumber': row.serialNumber,
				'startCountrySubdivisionCode': row.startCountrySubdivisionCode,
				'startLongitude': row.startLongitude,
				'startLatitude': row.startLatitude,
				'startLocationText': row.RECVADDRESSDTL,
				'endCountrySubdivisionCode': row.endCountrySubdivisionCode,
				'endLongitude': row.endLongitude,
				'endLatitude': row.endLatitude,
				'endLocationText': row.SENDADDRESSDTL
			}]
		};



		console.log("3333331333333" + json);
		gd.start(json, e => {
			if (e.code == 0) {

				send(row)
				// 成功
				console.log("4444444444");
			} else {
				// 失败
				console.log("555555555555" + e);
			}
		});
	}


	const send = (row) => {

		var json = {
			'driverName': row.DRIVERNAME,
			'vehicleNumber': row.CARNO,
			'remark': '',
			'shippingNoteInfos': [{
				'shippingNoteNumber': row.shippingNoteNumber,
				'serialNumber': row.serialNumber,
				'startCountrySubdivisionCode': row.startCountrySubdivisionCode,
				'startLongitude': row.startLongitude,
				'startLatitude': row.startLatitude,
				'startLocationText': row.RECVADDRESSDTL,
				'endCountrySubdivisionCode': row.endCountrySubdivisionCode,
				'endLongitude': row.endLongitude,
				'endLatitude': row.endLatitude,
				'endLocationText': row.SENDADDRESSDTL
			}]
		};



		console.log("424" + json);
		gd.send(json, e => {
			if (e.code == 0) {
				// 成功
				console.log("123");
			} else {
				// 失败
				console.log("444" + e);
			}
		});
	}



	const pause = (row) => {

		var json = {
			'driverName': row.DRIVERNAME,
			'vehicleNumber': row.CARNO,
			'remark': '',
			'shippingNoteInfos': [{
				'shippingNoteNumber': row.shippingNoteNumber,
				'serialNumber': row.serialNumber,
				'startCountrySubdivisionCode': row.startCountrySubdivisionCode,
				'startLongitude': row.startLongitude,
				'startLatitude': row.startLatitude,
				'startLocationText': row.RECVADDRESSDTL,
				'endCountrySubdivisionCode': row.endCountrySubdivisionCode,
				'endLongitude': row.endLongitude,
				'endLatitude': row.endLatitude,
				'endLocationText': row.SENDADDRESSDTL
			}]
		};

		console.log("3333331333333" + json);
		gd.pause(json, e => {
			if (e.code == 0) {
				// 成功
				console.log("4444444444");
			} else {
				// 失败
				console.log("555555555555" + e);
			}
		});
	}


	const restart = (row) => {

		var json = {
			'driverName': row.DRIVERNAME,
			'vehicleNumber': row.CARNO,
			'remark': '',
			'shippingNoteInfos': [{
				'shippingNoteNumber': row.shippingNoteNumber,
				'serialNumber': row.serialNumber,
				'startCountrySubdivisionCode': row.startCountrySubdivisionCode,
				'startLongitude': row.startLongitude,
				'startLatitude': row.startLatitude,
				'startLocationText': row.RECVADDRESSDTL,
				'endCountrySubdivisionCode': row.endCountrySubdivisionCode,
				'endLongitude': row.endLongitude,
				'endLatitude': row.endLatitude,
				'endLocationText': row.SENDADDRESSDTL
			}]
		};

		console.log("3333331333333" + json);
		gd.restart(json, e => {
			if (e.code == 0) {
				// 成功
				console.log("4444444444");
			} else {
				// 失败
				console.log("555555555555" + e);
			}
		});
	}

	const stop = (row) => {

		var json = {
			'driverName': row.DRIVERNAME,
			'vehicleNumber': row.CARNO,
			'remark': '',
			'shippingNoteInfos': [{
				'shippingNoteNumber': row.shippingNoteNumber,
				'serialNumber': row.serialNumber,
				'startCountrySubdivisionCode': row.startCountrySubdivisionCode,
				'startLongitude': row.startLongitude,
				'startLatitude': row.startLatitude,
				'startLocationText': row.RECVADDRESSDTL,
				'endCountrySubdivisionCode': row.endCountrySubdivisionCode,
				'endLongitude': row.endLongitude,
				'endLatitude': row.endLatitude,
				'endLocationText': row.SENDADDRESSDTL
			}]
		};

		console.log("3333331333333" + json);
		gd.stop(json, e => {
			if (e.code == 0) {
				// 成功
				console.log("4444444444");
			} else {
				// 失败
				console.log("555555555555" + e);
			}
		});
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
				BILLNO: saveDataModel.value.row.BILLNO,
			}
			if (saveDataModel.value.row.LOADPOINT) {
				data.LOADPOINT = saveDataModel.value.row.LOADPOINT
				data.LOADPOINTDESC = saveDataModel.value.row.LOADPOINTDESC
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
		} 
	})
</script>

<style scoped lang="scss">
	.menu-liet {
		flex-wrap: wrap;
	}

	.waybill {}
</style>
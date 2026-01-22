<template>
	<view class="content">
		<u-navbar :title="pageTitle" back-icon-size="39" :autoBack="true"
			:titleStyle="{ color: '#010101 ', fontSize: '32rpx' }" rightText="111">
			<template #right>
				<view class="navbar-right ri" @click="clickBtn(ADDButton[0],0)"
					v-if="addBtnList.length > 0 && flag != 'sub'">
					<view class="container">
						<image v-show="false" class="icon" src="/static/mine/add.png" mode="">
						</image>
						<text class="text" style="padding-right: 30rpx;">添加 </text>
					</view>
				</view>
			</template>
		</u-navbar>

		<filterSearch :config="queryConfig" :queryConfigFIELD="queryConfigFIELD" :key="queryConfig"
			@resetPopup="resetPopup" @keywordBlur="keywordBlur" />

		<commonTable v-if="tableData.length>0" :showCOLUMNS="showCOLUMNS" :tableData="tableData"
			:DELETEButton="DELETEButton" :allCOLUMNS="allCOLUMNS" :DTLButton="DTLButton" :btnList="showButtonList"
			@clickBtn="clickBtn" />
		<noData v-if="showNoData" />

		<u-modal v-model="showModel" @confirm="confirmModel" :async-close="true" :content="modelContent">
		</u-modal>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onReady,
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
		onMounted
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
	let initPageID = null;
	const pageTitle = ref('列表')
	import commonTable from "@/components/table/record";
	import filterSearch from "@/components/filterSearch/index_record.vue"
	import noData from "@/components/noData/index.vue"

	import useFormStore from '@/store/form'
	const useForm = useFormStore()

	// const { proxy } = getCurrentInstance();
	// const emit = defineEmits(["treeClick"]);
	const sysCode = ref(getApp().globalData.sysCode)

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
	const commonUrl = ref(null)
	const flag = ref(null)
	const pageLabel = ref(null)
	const forVtalues = ref({})


	onLoad((p) => {
		console.log(p)
		flag.value = p.flag
		pageLabel.value = p.title
		commonUrl.value = getApp().globalData.BaseURL


		if (p.forVtalue != undefined) {
			console.log("forVtalues", p.forVtalue)
			forVtalues.value = JSON.parse(p.forVtalue)
		}

		console.log("forVtalues", forVtalues.value)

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

	/** 根据 config & form 合成 表单  */
	function mapFormValue(config) {

		if (!config || JSON.stringify(config) == '{}') return {}
		let form = {}
		for (const key in config) {
			form[key] = getFormValue(config[key])
		}
		return form
	}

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



	const placeholder = ref({})
	const commonData = ref({})
	const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	const showButtonList = ref([])
	const DTLButton = ref([])
	const DELETEButton = ref([])
	const ADDButton = ref([])
	const disabled = ref(false)

	const ButtonList = ref([])
	const SLOTCFG = ref(null)
	const QUERY = ref([])

	const queryData = ref({})
	const queryConfig = ref([])
	const queryConfigFIELD = ref([])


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

	onNavigationBarButtonTap((obj) => {
		clickBtn(addBtnList.value[0])
	})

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
			allCOLUMNS.value = COLUMNS
			showCOLUMNS.value = getShowCol(COLUMNS)
			SendDetail.setShowCOLUMNS(showCOLUMNS.value)
			SendDetail.setCOLUMNS(COLUMNS)
			SendDetail.setMAINTABLE(MAINTABLE)
			SendDetail.setSUBTABLE(SUBTABLE)
			ButtonList.value = getShowCol(BUTTON)
			showButtonList.value = ButtonList.value.filter(ele => ele.ACTION != "ADD")
			DELETEButton.value = ButtonList.value.filter(ele => ele.ACTION == "DELETE")
			DTLButton.value = ButtonList.value.filter(ele => ele.ACTION == "DTL")
			ADDButton.value = ButtonList.value.filter(ele => ele.ACTION == "ADD")
			listUrl.value = SLOTCFG
			queryData.value = getFormValue(QUERY)
			queryConfig.value = QUERY
			// placeholder=queryConfigLike.value;
			queryList()
			addBtnList.value = ButtonList.value.filter(ele => ele.ACTION == "ADD" && ele.ISSHOW == '1')
			setPLUSBtn(addBtnList.value)
		})

	}

	const setPLUSBtn = (arr) => {
		console.log(flag.value)
		if (arr.length == 0 || flag.value == 'sub') return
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


const showNoData = ref(false)

	const queryList = () => {

		console.log(useForm.carQueryData)

showNoData.value = false

		let data = {
			PAGENUM: pageInfo.currentPage,
			PAGESIZE: pageInfo.pageSize,
			SORTNAME: pageInfo.sortName,
			REVERSE: pageInfo.sortOrder,
			PARENTPAGE: "",
			...queryData.value,
			...useForm.carQueryData,
			...forVtalues.value
		};
		getApp().globalData.activeMenuID.PAGEID = initPageID

		// flag.value = p.flag
		// pageLabel.value = p.title
		let url = listUrl.value

		// if (sysCode.value != 'JDWL') {
		//   url = flag.value == 'sub' && pageLabel.value.includes('车辆') ? '/base/app/cars/getCarsPageList' : flag.value == 'sub' && pageLabel.value.includes('司机') ? '/base/app/driver/getMyDriverPageList' : listUrl.value
		// } else {
		//   url = listUrl.value
		// }


		global.$axios(url, data, 'POST', true, true).then(res => {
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


	const clickBtn = (btn, row) => {
		if (flag.value == 'sub') {
			uni.$emit("Select", row)
			setTimeout(() => {
				uni.navigateBack()
			}, 100)
		} else {

			const {
				VTYPE,
				ACTIONADDRESS,
				VNAME,
				ACTION,
				BILLNO,
				PK_PAGE
			} = btn
			console.log(btn);
			getApp().globalData.activeMenuID.PAGEID = initPageID
			if (VTYPE == 1) { // 打开页面
				getApp().globalData.activeMenuID.PAGEID = PK_PAGE
				uni.$off('reload')
				uni.$once('reload', () => {
					console.log('要刷新页面了');
					queryData.value = {}
					pageInfo.currentPage = 1
					queryList()
				})
				let path = ''
				if (ACTION == "ADD") { // 新增
					path = `/pages/common/form/form?title=新增${pageTitle.value}`
				} else if (ACTION == "DTL") { // 详情
					let isEdit = 0;
					// path = `/pages/common/detail/detail?BILLNO=${row.BILLNO}&title=${pageTitle.value}详情`
					let newPK_PAGE = ButtonList.value.filter(ele => ele.ACTION == "EDIT")
					
					if (newPK_PAGE.length) {
						let editBtn = newPK_PAGE[0],
							DATA = row;
						console.log(777, DATA);
						
						console.log("newPK_PAGE.length:",eval(editBtn.SCRNCONDITION))
						if (editBtn.SCRNCONDITION && eval(editBtn.SCRNCONDITION)) {
							isEdit = 0
						} else {
							isEdit = 1
						}
					}
					newPK_PAGE && newPK_PAGE[0] ? getApp().globalData.activeMenuID.PAGEID = newPK_PAGE[0].PK_PAGE : ''
					path =
						`/pages/common/form/form?BILLNO=${row.BILLNO}&title=${pageTitle.value}详情&isDetail=1&isEdit=${isEdit}`
				} else if (ACTION == "EDIT") { // 编辑
					path = `/pages/common/form/form?isEdit=1&BILLNO=${row.BILLNO}&title=编辑${pageTitle.value}`
				}

				console.log('path', path);
				return uni.navigateTo({
					url: path
				})
			} else if (VTYPE == 3) {
				let content = `您确定要${VNAME}(${BILLNO})吗？`;
				modelContent.value = content
				showModel.value = true
				saveDataModel.value = {
					btn: btn,
					row
				}
			}
		}
	}
	const confirmModel = () => {
		const url = saveDataModel.value.btn.ACTIONADDRESS
		let data = [saveDataModel.value.row.BILLNO]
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

	const searchDebounce = (val) => {
		global.$u.debounce(search(val), 500)
	}

	const search = (val) => {
		console.log('zou search', val);
		tableData.value = []
		queryData.value = val
		pageInfo.currentPage = 1
		queryList()
	}
	const keywordBlur = (val) => {
		tableData.value = []
		queryData.value.KEYWORD = val
		pageInfo.currentPage = 1
		queryList()
	}
</script>

<style scoped lang="scss">
	.content {
		padding-left: 30rpx;
		padding-right: 30rpx;
		border-radius: 12rpx;
	}

	.container {
		display: flex;
		align-items: center;
		flex-direction: row;

		.icon {
			width: 30rpx;
			height: 30rpx;
			margin-right: 3rpx;
		}

		.text {
			font-size: 24rpx;
			margin-left: 5rpx;
			color: #307cff;
			font-size: 24rpx;
		}

		.navbar-right {
			padding-right: 20rpx;
		}
	}
</style>
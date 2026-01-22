<template>
	<view class="detail">
		<!-- <commonTable style="" :showCOLUMNS="showCOLUMNS" :tableData="tableData" />
		<commonTable v-if="subTableData.length>0" style="" :showCOLUMNS="showSUBTABLE" :tableData="subTableData" :isSub="true" /> -->
		<MasterForm ref="FormRef" v-model="FormValue" :mConfig="MConfig" :sConfig="SConfig" :sformValue="sformValue"
			:detail="detailFlag" />

	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onNavigationBarButtonTap,
		onReady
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

	import commonTable from "@/components/table";
	import MasterForm from "@/components/MasterForm"

	import {
		mapState,
		mapActions
	} from 'pinia'
	import SendStore from '@/store/detail-ZLZH.js'
	const SendDetail = SendStore();

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();


	// const showCOLUMNS = ref([])
	// const showSUBTABLE = ref([])
	// const tableData = ref([])
	// const subTableData = ref([])

	const queryUrl = ref('')
	const queryId = ref('')



	const FormRef = ref(null)
	const FormValue = ref({})
	const rules = ref({})
	const MConfig = ref([]) // 主表配置
	const SConfig = ref([]) // 子表配置 集合
	const subTableID = ref(null) // 子表的字段id  SUBLIST
	const sformValue = ref(null) // 子表的初始值
	let saveURL = ''
	const detailFlag = ref(true)
	onLoad((options) => {
		console.log('options', options)
		queryId.value = options.BILLNO
		queryUrl.value = options.url
		getPageConfig()

		// #ifdef APP-PLUS
		// // 先隐藏 右上角新增按钮
		let pages = getCurrentPages();
		let page = pages[pages.length - 1];
		let webView = page.$getAppWebview();
		webView.setTitleNViewButtonStyle(0, {
			text: '编辑',
		});
		// #endif
	})

	onNavigationBarButtonTap((obj) => {
		detailFlag.value = false
		// #ifdef APP-PLUS
		// // 先隐藏 右上角新增按钮
		let pages = getCurrentPages();
		let page = pages[pages.length - 1];
		let webView = page.$getAppWebview();
		webView.setTitleNViewButtonStyle(0, {
			text: '保存',
		});
		// #endif
	})
	const getPageConfig = () => {
		
		// global.$u.api.getConifg().then(res => {
		// 	const {
		// 		COLUMNS,
		// 		BUTTON,
		// 		SLOTCFG,
		// 		QUERY,
		// 		MAINTABLE,
		// 		SUBTABLE,
		// 		PAGES
		// 	} = res.RESULT
		// 	showCOLUMNS.value = getShowCol(COLUMNS)
		// 	// showCOLUMNS.value = COLUMNS
		// 	SUBTABLE.length > 0 ? showSUBTABLE.value = getShowCol(SUBTABLE[0].COLUMNS) : ''

		// 	queryUrl.value = SLOTCFG
		// 	// console.log(getShowCol(QUERY))    //筛选要展示出来的数据 
		// 	// console.log(getForm(QUERY))    所有的筛选字段
		// 	// commonData.value = res.RESULT

		// 	getDetail()
		// })

		let portData = {}
		global.$u.api.getConifg(portData).then(res => {
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE
			} = res.RESULT
			saveURL = SLOTCFG
			// showCOLUMNS.value = getShowCol(COLUMNS)
			FormValue.value = getForm(COLUMNS)
			MConfig.value = COLUMNS
			rules.value = getRules(COLUMNS)
			if (SUBTABLE.length > 0) {
				let newSubConfig = SUBTABLE[0].COLUMNS
				SConfig.value = SUBTABLE[0].COLUMNS
				let newRulesArr = []
				newRulesArr = [...COLUMNS, ...SConfig.value];
				rules.value = getRules(newRulesArr)
				subTableID.value = SUBTABLE[0].FIELD
				sformValue.value = getForm(SConfig.value)
				let newsformValue = JSON.parse(JSON.stringify(sformValue.value))
				FormValue.value.SubFormValue = [newsformValue]
				FormValue.value.SubFormTitle = SUBTABLE[0].VNAME
			}
			// console.log(111, subTableID.value, FormValue.value)
			queryUrl.value = SLOTCFG
			getDetail()
		})
	}


	const getDetail = () => {
		
		let data = {
			BILLNO: queryId.value,
			...getApp().globalData.activeMenuID
		}
		global.$axios(queryUrl.value, data, 'POST').then(res => {
			// tableData.value = [res.RESULT]
			// showSUBTABLE.value.length>0 ? subTableData.value = res.RESULT.SUBLIST : ''

			FormValue.value = res.RESULT
			showSUBTABLE.value.length > 0 ? FormValue.value.SubFormValue = res.RESULT.SUBLIST : ''
		}).catch(err => {})

	}
</script>

<style scoped lang="scss">
	.detail {}
</style>
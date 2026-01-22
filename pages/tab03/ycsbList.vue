<template>
	<view class="content">
		<view>
			<template v-if="tableData.length">
				<view v-for="row in tableData" :key="row.BILLNO" class="content-item">
					<view class="disflex justify-sb" v-for="config in tableText" :key="config.value">
						<view class="">{{config.label}}:</view>
						<template v-if="config.VTYPE == 'ExImg'">
							<ImagePreview :src="row[config.value]" />
						</template>
						<view v-else-if="config.VTYPE == 'exNum'">
							<view class="">{{ config.OTHER[row[config.value]].label}}</view>
						</view>
						<view class="" v-else>{{row[config.value]}}</view>
					</view>
				</view>
			</template>
			<noData v-if="showNoData" />

		</view>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onPullDownRefresh,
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

	import SendStore from '@/store/detail-ZLZH.js'
	const SendDetail = SendStore();
	const emit = defineEmits(['change'])

	const sysCode = ref(getApp().globalData.sysCode)


	import SendStore2 from '@/store/assigned.js'
	const SendDetail2 = SendStore2();

	// import commonTable from "@/components/table";
	import noData from "@/components/noData/index.vue"

import ImagePreview from "@/components/Upload/preview"
	// const { proxy } = getCurrentInstance();
	// const emit = defineEmits(["treeClick"]);

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	const BILLNO = ref('')

	const tableText = ref([
		{
			label: '派车单号',
			value: 'PKBILLNO'
		},
		{
			label: '预警类型',
			value: 'VTYPE',
			VTYPE:'exNum',
			OTHER:[
				{
					value:0,
					label:''
				},
				{
					value:1,
					label:'长时间停留'
				},
				{
					value:2,
					label:'设备掉线'
				},
				{
					value:3,
					label:'	堵车停留'
				},
				{
					value:4,
					label:'车辆异常'
				},
				{
					value:5,
					label:'签收地异常'
				},
			]
		},
		{
			label: '预警时间',
			value: 'WARNTIME'
		},
		{
			label: '位置',
			value: 'LOCATION'
		},
		{
			label: '异常说明',
			value: 'EXCEPTIONINFO'
		},
		{
			label: '异常图片',
			value: 'PICURL1',
			VTYPE:'ExImg'
		},
		{
			label: '司机',
			value: 'DRIVERNAME'
		},
		{
			label: '电话',
			value: 'DRIVERPHONE'
		},
		{
			label: '车号',
			value: 'CARNO'
		},
		{
			label: '审核说明',
			value: 'VMEMO'
		},
		
	])

	onLoad((p) => {
		console.log(p)
		BILLNO.value = p.BILLNO
		queryList()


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
	const showQueryConfig = ref([])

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

	const addBtnList = ref([])
	const pageCode = ref(null)
const showNoData = ref(false)
	const queryList = (p) => {
		showNoData.value = false
		let data = {
			PK_BILLNO:BILLNO.value,
			
			// PK_BILLNO: 'TP240305000001'
			// 	PAGENUM: pageInfo.currentPage,
			// 	PAGESIZE: pageInfo.pageSize,
			// 	SORTNAME: pageInfo.sortName,
			// 	REVERSE: pageInfo.sortOrder,
			// 	PARENTPAGE: "",
			// 	// BILLSTATUS:pageCode.value == 'APPQD'?2:null,
			// 	LAT:LAT.value,
			// 	LON:LON.value,
			// 	...queryForm.value,
		};


		global.$axios('/tms/tmsWarninfo/getYjList', data, 'POST', true, true).then(res => {
tableData.value = res.RESULT
		showNoData.value = !res.RESULT.length ? true : false
		
			// let {
			// 	TOTAL,
			// 	RECORDS,
			// 	TOTALDATA,
			// 	PAGES,
			// } = res.RESULT;
			// if (pageInfo.currentPage == 1) {
			// 	tableData.value = []
			// 	tableData.value = RECORDS
			// } else {
			// 	tableData.value = [...tableData.value, ...RECORDS]
			// }
			// if (pageInfo.currentPage <= PAGES) {
			// 	pageInfo.currentPage += 1
			// }
			// totalData.value = TOTALDATA ? JSON.parse(TOTALDATA) : null;
			// pageInfo.totalResult = TOTAL // 
			// pageInfo.totalPages = PAGES // 总页数

		})
	}
</script>

<style scoped lang="scss">

</style>
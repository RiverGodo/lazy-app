<template>
	<view class="dispatchRecord">
	
		<commonTable :showCOLUMNS="showCOLUMNS" :tableData="tableData" pageTitle="最近派车记录"
			:allCOLUMNS="allCOLUMNS"  @clickBtn="clickBtn" />
			
		<view class="tabs">
			<view class="tabs-alone" :class="{'active':item.value == tabsValue}" v-for="item in tabsList" @click="clickTabs(item)" >{{item.label}}</view>
		</view>
		<view class="tableBg">
			<u-table border-color="#fff" font-size="24" color="#1D1D1D" >
				<u-tr>
					<u-th v-for="config in tableDataCOLUMNS">{{config.LABEL}}</u-th>
				</u-tr>
				<u-tr v-for="row in tableDataList">
					<u-td v-for="config in tableDataCOLUMNS">
					<view v-if="config.VTYPE == 'exNum'">
						{{setArrToDictLabel(config.OTHER, row[config.FIELD]) }}
					</view>
					<view v-else>{{row[config.FIELD] || '暂无数据'}}</view>
					</u-td>
				</u-tr>
			</u-table>
		</view>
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
		selectDictLabel
	} from "@/common/ruoyi";

	import {
		mapState,
		mapActions
	} from 'pinia'
	import SendStore from '@/store/assigned.js'
	const SendDetail = SendStore();
	
	
	import commonTable from "@/components/table/record";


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
	const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	const tableData = ref([])
	const btnList = ref([])
	const listUrl = ref('')
	const commonData = ref({})
	
	const tabsList = reactive([
		{
			label:'全部',
			value:'0'
		},
		{
			label:'最近一周',
			value:'1'
		},
		{
			label:'最近一月',
			value:'2'
		},
		{
			label:'最近三个月',
			value:'3'
		},
	])
	const tabsValue = ref('0')

	onLoad((p) => {
		console.log(SendDetail.$state)
		showCOLUMNS.value = SendDetail.$state.showCOLUMNS
		allCOLUMNS.value = SendDetail.$state.allCOLUMNS
		tableData.value = SendDetail.$state.tableData
		btnList.value = SendDetail.$state.btnList
		console.log(btnList.value )
		getPageConfig()
	})

	const tableDataCOLUMNS = ref([])
	
	const getPageConfig = () => {
		
		let data = {
			"MODULEID":btnList.value[0].PK_MODULE,
			"PAGEID": btnList.value[0].PK_PAGE,
		}
		
		global.$u.api.getConifg(data).then(res => {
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
		
			tableDataCOLUMNS.value = COLUMNS


			listUrl.value = SLOTCFG

			// queryForm.value = getFormValue(QUERY)
			// queryConfig.value = QUERY


			queryList()

		
		})

	}
	const tableDataList = ref([])
	const queryList = () => {
		let data = {
			PK_CAR:tableData.value[0].BILLNO,
			SEARCHTYPE:tabsValue.value,  // SEARCHTYPE 日全部，1最近一周，最近1个月，最近3个月
		};
		// getApp().globalData.activeMenuID.PAGEID = initPageID
		global.$axios(listUrl.value, data, 'POST', true, true).then(res => {
			tableDataList.value = res.RESULT
		})
	}
	const clickTabs = (item)=>{
		tabsValue.value = item.value
		queryList()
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
	.dispatchRecord{
		.tabs{
			margin: 30rpx 0;
			display: flex;
			justify-content: space-between;
			padding: 0 16rpx;
			&-alone{
				width: 157rpx;
				height: 60rpx;
				background: rgba(195,195,195,0.3);
				border-radius: 30rpx;
				
				text-align: center;
				line-height:60rpx;
				font-size: 26rpx;
				font-weight: 400;
				color: #838383;
				&.active{
					background: #307CFF;
					color: #fff;
				}
			}
		}
		.tableBg{
			background-color: #fff;
			padding: 14rpx 17rpx;
			
			height: calc(100vh - 440rpx);
			overflow-y: auto;
			
			.u-td{
				border: none;
			}
			.u-tr{
				border-bottom: 1rpx solid #BBBBBB;
			}
			.u-tr:first-child{
				border: none;
			}
			.u-th{
				background: rgba(48,124,255,0.1);
				border: none !important;
				font-size: 28rpx;
				font-weight: 500;
				color: #151515;
			}
		}
	}
</style>
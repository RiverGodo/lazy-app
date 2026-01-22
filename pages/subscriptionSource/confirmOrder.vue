<template>
	<!-- 抢单确认下单 -->
	<view class="confirmOrder">
			<commonTable :showCOLUMNS="showCOLUMNS" :allCOLUMNS="allCOLUMNS" :tableData="tableData">
			</commonTable>
			<MasterForm v-if="userStore.USERTYPE == 1" ref="FormRef" v-model="masterFormValue" :mConfig="MConfig" />
			<view class="confirmOrder-footer" @click="promptly">
				立即抢单
			</view>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance
	} from 'vue';

	import {
		setSuffix
	} from "@/common/index";

	import {
		getForm,
		getShowCol,
		getFormValue
	} from '@/common/form.js'

	import {
		mapState,
		mapActions
	} from 'pinia'
	import subscriptionSourceStore from '@/store/subscriptionSource.js'
	const SendDetail = subscriptionSourceStore();
	import formVue from '../common/form/form.vue';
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
	import MasterForm from "@/components/MasterForm"

	import useUserStore from '@/store/user.js'
	const userStore = computed(() => useUserStore().userInfo)

	// const props = defineProps({
	// });

	const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	const tableData = ref([])

	const showMsg = ref(false)
	const showModel = ref(false)

	const confirmOrderForm = ref({
		"BILLNO": "",
		"PK_OWNER": "",
		"OWNERNAME": "请选择车主",
		"OWNERPHONE": "车主电话"
	})
	const FormValue = ref({})
	const btnList = ref([])
	const placeOrderBtn = ref([])

	const masterFormValue = ref({})
	const MConfig = ref([])

	onLoad(() => {
		// showCOLUMNS.value = SendDetail.showCOLUMNS
		// allCOLUMNS.value = SendDetail.allCOLUMNS
		// tableData.value = SendDetail.tableData
		// btnList.value = SendDetail.btnList
		// confirmOrderForm.value.BILLNO = tableData.value[0].BILLNO
		const {
			FormValues,
			btnLists
		} = SendDetail.confirmOrderData
		// FormValue.value = FormValues
		btnList.value = btnLists
		tableData.value = [FormValues]
		
		
		// tableData.value = [SendDetail.confirmOrderData]
		getPageConfig()
	})
	
	const subPageID = ref('')

	const getPageConfig = () => {
		
		let data = {
			"MODULEID": btnList.value[0].PK_MODULE,
			"PAGEID": btnList.value[0].PK_PAGE,
		}
		global.$u.api.getConifg(data).then(res => {
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE,
				PAGES,
				SUBLIST
			} = res.RESULT
			showCOLUMNS.value = getShowCol(COLUMNS)
			allCOLUMNS.value = COLUMNS

			placeOrderBtn.value = BUTTON
			// tableData.value = [FormValue.value]
			subPageID.value = SUBTABLE[0].BILLNO
			masterFormValue.value = getForm(SUBTABLE[0].COLUMNS)
			
			masterFormValue.value.ISOFFERPRICE = SendDetail.confirmOrderData.FormValues.ISOFFERPRICE || ''
			
			MConfig.value = SUBTABLE[0].COLUMNS
			// masterFormValue.value = getForm(SUBTABLE)
			// MConfig.value = SUBTABLE

		})
	}


	// const goToDetails = () => {
	// 	let detailBtn = btnList.value.filter(ele => ele.ACTION == 'DTL')
	// 	if (detailBtn.length == 0) return uni.showToast({
	// 		title: '暂无详情内容～',
	// 		icon: 'none'
	// 	})
	// 	getApp().globalData.activeMenuID.PAGEID = detailBtn[0].PK_PAGE
	// 	return uni.navigateTo({
	// 		url: `/pages/common/detail/task?BILLNO=${tableData.value[0].BILLNO}`
	// 	})
	// }

	const FormRef = ref(null)
	const promptly = () => {
		let data = {}
		if (userStore.value.USERTYPE == 1) {
			data = {
				BILLNO: tableData.value[0].BILLNO,
				...masterFormValue.value
			}
			// FormRef.value.submitForm().then(resForm => {

			if (!masterFormValue.value.CARNO) {
				return uni.showToast({
					title: '请选择车辆',
					icon: 'none'
				})
			}
			if (!masterFormValue.value.EXPECTARRVIALTIME) {
				return uni.showToast({
					title: '请选择预约到厂时间',
					icon: 'none'
				})
			}
			if (!masterFormValue.value.EXPECTDELIVERTIME) {
				return uni.showToast({
					title: '请选择预约送达时间',
					icon: 'none'
				})
			}
			if(masterFormValue.value.ISOFFERPRICE == 1 && !masterFormValue.value.ROBPRICE){
				return uni.showToast({
					title: '请填写出价',
					icon: 'none'
				})
			}

			subData(data)
			// }).catch(err => { })
		} else {
			if (!tableData.value[0].ROBORDERNUM && !tableData.value[0].ROBORDERNUM4) {
				return uni.showToast({
					title: '值不可为空',
					icon: 'none'
				})
			}
			data = {
				BILLNO: tableData.value[0].BILLNO,
				ROBORDERNUM: tableData.value[0].ROBORDERNUM4 || tableData.value[0].ROBORDERNUM,   // 这个 || 是因为bug 73158  为了防止某种配置和判断下，全量抢单值给了ROBORDERNUM4
				ROBORDERNUM4:tableData.value[0].ROBORDERNUM4,
				ROBPRICE:tableData.value[0].ROBPRICE,
			}
			
			subData(data)
		}

	}

	const subData = (data) => {
		const {
			ACTIONADDRESS
		} = placeOrderBtn.value[0]
		
		// data.MODULEID = btnList.value[0].PK_MODULE
		// data.PAGEID = subPageID.value
		
		global.$axios(ACTIONADDRESS, data, 'POST').then(res => {
			// showModel.value = false
			// showMsg.value = true
			uni.showToast({
				title: '提交成功',
				icon: 'none'
			})
			uni.$emit('reload')
			setTimeout(() => {
				uni.navigateBack({
					delta: 2
				})
			}, 100)


		}).catch(err => {
			// showModel.value = false
		})
	}

	const goBack = () => {
		uni.$emit('reload')
		uni.navigateBack()
	}
</script>

<style scoped lang="scss">
	.confirmOrder {
		padding-top: 20rpx;
		padding-bottom: 110rpx;

		.content-commonTitle {
			margin-bottom: 18rpx;
		}

		.choose {
			padding: 15rpx 26rpx;
			background: #F5F5F5;
			border-radius: 19rpx;

			display: flex;
			align-items: center;
			justify-content: space-between;

			&-name {
				font-size: 28rpx;
				font-weight: 400;
				color: #000000;
				margin-right: 10rpx;
			}

			&-flag {
				background: #E8F0FF;
				border-radius: 18rpx;
				padding: 6rpx 13rpx;
				font-size: 22rpx;
				font-weight: 500;
				color: #236EEF;
			}

			&-number {
				font-size: 22rpx;
				font-weight: 400;
				color: #515151;
			}

			&-image {
				width: 38rpx;
				height: 38rpx;
			}
		}

		.detailBtn {
			font-size: 24rpx;
			font-weight: 500;
			color: #2C76FF;
		}

		&-footer {
			width: 100%;
			height: 98rpx;
			background-color: #307CFF;
			font-size: 28rpx;
			font-weight: 500;
			color: #FFFFFF;
			text-align: center;
			line-height: 98rpx;
			position: fixed;
			bottom: 0;
			left: 0;
			z-index: 999;
			// &-left{
			// 	width: 40%;
			// 	font-size: 28rpx;
			// 	font-weight: 500;
			// 	color: #226AFA;
			// 	background-color: #fff;
			// }
			// &-right{
			// 	width: 60%;
			// }
		}




	}
</style>
<template>
	<view class="carOwner">
		<view class="content" v-if="showMsg">
			<view class="content-item submitSuccessly">
				<view>
					<image src="/static/assigned/success.png" mode="" class="submitSuccessly-image"></image>
				</view>
				<view class="submitSuccessly-title">分配成功</view>
				<view class="submitSuccessly-msg">委托单：{{ carOwnerForm.BILLNO }}</view>
				<view class="submitSuccessly-msg"> 已分配给车主{{carOwnerForm.OWNERNAME}}</view>

				<view class="submitSuccessly-btnList">
					<view class="submitSuccessly-btnList-detail" @click="goToDetails">查看详情</view>
					<view class="submitSuccessly-btnList-continue" @click="goBack">继续分配</view>
				</view>
			</view>
		</view>
		<view v-else>
			<view class="content">
				<view class="content-item">
					<view class="content-commonTitle">车主</view>
					<view class="transverseLine mb-20"></view>
					<view class="choose" @click="openSelect">
						<view class="choose-left">
							<view class="disflex mb-10">
								<view class="choose-name">{{ carOwnerForm.OWNERNAME }}</view>
								<view class="choose-flag" v-if="carOwnerForm.PK_OWNER">已认证</view>
							</view>
							<view class="choose-number">{{ carOwnerForm.OWNERPHONE }}</view>
						</view>
						<view class="choose-right">
							<image src="https://eosine.cn/eos_tms/static/assigned/arrowsRight.png" mode="" class="choose-image"></image>
						</view>
					</view>
				</view>
			</view>
			<commonTable :showCOLUMNS="showCOLUMNS" :allCOLUMNS="allCOLUMNS" :tableData="tableData">
				<template #detailBtn="{}">
					<view class="detailBtn" @click="goToDetails">查看详情
						<u-icon size="18" name="arrow-right"></u-icon>
					</view>
				</template>
			</commonTable>
			<view class="carOwner-footer" @click="canSubmit">
				确认分配
			</view>
		</view>

		<u-modal v-model="showModel" title="确认分配" :title-style="{fontSize: '39rpx',fontWeight: bold,color: '#1B1C1E'}"
			:show-confirm-button="false">
			<view class="twiceAffirm">
				<view class="twiceAffirm-title">
					委托单：{{ carOwnerForm.BILLNO }}
				</view>
				<view class="transverseLine mt-20 mb-20"></view>
				<view class="disflex mb-10">
					<view class="twiceAffirm-label">车主：</view>
					<view class="twiceAffirm-value">{{ carOwnerForm.OWNERNAME }}</view>
				</view>
				<view class="disflex">
					<view class="twiceAffirm-label">电话： </view>
					<view class="twiceAffirm-phone">{{carOwnerForm.OWNERPHONE}}</view>
				</view>
			</view>
			<view class="twiceAffirm-footer">
				<u-button shape="square" class="twiceAffirm-footer-cancel" @click="showModel = false">取消</u-button>
				<u-button shape="square" class="twiceAffirm-footer-confirm" @click="stowage">分配</u-button>
			</view>
		</u-modal>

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
		mapState,
		mapActions
	} from 'pinia'
	import SendStore from '@/store/assigned.js'
	const SendDetail = SendStore();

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

	// const props = defineProps({
	// });

	const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	const tableData = ref([])
	const btnList = ref([])

	const showMsg = ref(false)
	const showModel = ref(false)

	const carOwnerForm = ref({
		"BILLNO": "",
		"PK_OWNER": "",
		"OWNERNAME": "请选择车主",
		"OWNERPHONE": "车主电话"
	})

	onLoad(() => {
		showCOLUMNS.value = SendDetail.showCOLUMNS
		allCOLUMNS.value = SendDetail.allCOLUMNS
		tableData.value = SendDetail.tableData
		btnList.value = SendDetail.btnList
		carOwnerForm.value.BILLNO = tableData.value[0].BILLNO
	})

	const goToDetails = () => {
		let detailBtn = btnList.value.filter(ele => ele.ACTION == 'DTL')
		if (detailBtn.length == 0) return uni.showToast({
			title: '暂无详情内容～',
			icon: 'none'
		})
		getApp().globalData.activeMenuID.PAGEID = detailBtn[0].PK_PAGE
		return uni.navigateTo({
			url: `/pages/common/detail/task?BILLNO=${tableData.value[0].BILLNO}`
		})
	}

	// 选择车主 
	const conifgOwner = {
		FIELD: 'OWNERNAME',
		LABEL: '车主',
		CONTROLS: '',
		OTHER: {
			menuid: 'MU230818900671',
			pageid: 'PG230818740137',
			setvalue: {
				"PK_OWNER": "BILLNO",
				"OWNERNAME": "NICKNAME",
				"OWNERPHONE": "MOBILE"
			},
		}
	}

	const openSelect = () => {
		try {
			let {
				LABEL,
				CONTROLS,
				OTHER
			} = conifgOwner
			const {
				menuid,
				pageid,
				setvalue
			} = conifgOwner.OTHER
			let setvalueConfig = conifgOwner.OTHER.setvalue
			getApp().globalData.activeMenuID.MODULEID = menuid
			getApp().globalData.activeMenuID.PAGEID = pageid
			uni.navigateTo({
				url: `/pages/common/list/list_record?title=选择${LABEL}&flag=sub`
			})
			uni.$off("Select")
			uni.$once("Select", res => {
				for (const key in setvalueConfig) {
					if (!setvalueConfig[key]) continue
					carOwnerForm.value[key] = res[setvalueConfig[key]]
				}
			})
		} catch (err) {
			console.error("openSelect失败", err);
		}
	}
	
	// 是否可提交
	const canSubmit = ()=>{
		if (!carOwnerForm.value.PK_OWNER) {
			return global.$_showToast('请选择车主')
		}
		showModel.value = true
	}
	
	// 提交配载车主数据
	const stowage = () => {
		let data = {
			...carOwnerForm.value
		}
		global.$axios('/oms/tsdeputeDeal/trustOwner', data, 'POST').then(res => {
			showModel.value = false
			showMsg.value = true
		}).catch(err => {
			showModel.value = false
		})
	}
	
	const goBack=()=>{
		uni.$emit('reload')
		uni.navigateBack()
	}
</script>

<style scoped lang="scss">
	.carOwner {
		padding-top: 20rpx;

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
			&-label {
				font-size: 24rpx;
				font-weight: 400;
					width: 300rpx;
				color: #1c1a1a;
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
		}




	}
</style>
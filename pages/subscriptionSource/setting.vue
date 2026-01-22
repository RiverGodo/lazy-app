<template>
	<view class="setting content">
		<!-- 	<view class="content-item">
			<u-form ref="formRef" :label-width="200" class="form" :label-style="{
				fontSize: '28rpx',
				fontWeight: 400,
				color:' #000000'
			}">
				<u-form-item label="语音播报">
					<switch style="transform:scale(0.6)" />
				</u-form-item>
				<u-form-item label="定时播报"></u-form-item>
				<u-form-item label="定时时段"></u-form-item>
			</u-form>
		</view> -->
		<view class="content-item">
			<view class="content-commonTitle">订阅路线（{{pageInfo.totalResult}}条）</view>
			<u-form :label-width="300" class="form" :label-style="{
				fontSize: '28rpx',
				fontWeight: 400,
				color:' #000000'
			}">
				<u-form-item
					:label="`${item.SENDAREASHENG}${item.SENDAREASHI=='市辖区'?item.SENDAREASHENG:item.SENDAREASHI}-${item.RECVAREASHENG}${item.RECVAREASHI=='市辖区'?item.RECVAREASHENG:item.RECVAREASHI}`"
					v-for="item in allLineList">
					<view class="disflex setting-btn" @click="editAllLine(item)">
						<image src="/static/subscriptionSource/edit.png" mode="" class="setting-icon1 mr-10"></image>
						编辑
					</view>
					<view class="disflex setting-btn setting-btn2" @click="delAllLine(item)">
						<image src="/static/subscriptionSource/del.png" mode="" class="setting-icon2 mr-10"></image>
						删除
					</view>
				</u-form-item>
			</u-form>
		</view>
	</view>
	<view class="setting-footer" @click="gotoAdd">添加订阅线路</view>

	<u-modal v-model="showModel" title="提示" :title-style="{fontSize: '39rpx',fontWeight: bold,color: '#1B1C1E'}"
		:show-confirm-button="false">
		<view class="twiceAffirm">
			确认删除{{delData.msgText}}吗？
		</view>
		<view class="twiceAffirm-footer">
			<u-button shape="square" class="twiceAffirm-footer-cancel" @click="showModel = false">取消</u-button>
			<u-button shape="square" class="twiceAffirm-footer-confirm" @click="confirmDel">确认</u-button>
		</view>
	</u-modal>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onTabItemTap,
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance
	} from 'vue';

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	// import {
	// 	getForm,
	// 	getShowCol,
	// 	getFormValue
	// } from '@/common/form.js'

	// import {
	// 	mapState,
	// 	mapActions
	// } from 'pinia'
	import subscriptionSourceStore from '@/store/subscriptionSource.js'
	const SendDetail = subscriptionSourceStore();

	onLoad((p) => {
		getAllLine()
	})

	const pageInfo = reactive({
		currentPage: 1,
		pageSize: 10,
		totalResult: 0,
		sortName: "",
		sortOrder: "",
		totalPages: 0,
	});
	const allLineList = ref([])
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
			if (pageInfo.currentPage == 1) {
				allLineList.value = []
				allLineList.value = RECORDS
			} else {
				allLineList.value = [...allLineList.value, ...RECORDS]
			}
			if (pageInfo.currentPage <= PAGES) {
				pageInfo.currentPage += 1
			}
			pageInfo.totalResult = TOTAL // 
			pageInfo.totalPages = PAGES // 总页数
			
			// uni.$emit('reload')
		}).finally(() => {
			uni.$off('reloads')
			uni.$once('reloads', () => {
				pageInfo.currentPage = 1
				getAllLine()
			})
		})
	}
	const showModel = ref(false)
	const delData = ref({})
	const delAllLine = (item) => {
		showModel.value = true
		delData.value = item
		delData.value.msgText =
			// `${item.SENDAREASHI=='市辖区'?item.SENDAREASHENG:item.SENDAREASHI}-${item.RECVAREASHI=='市辖区'?item.RECVAREASHENG:item.RECVAREASHI}`
			`${item.SENDAREASHENG}${item.SENDAREASHI=='市辖区'?item.SENDAREASHENG:item.SENDAREASHI}-${item.RECVAREASHENG}${item.RECVAREASHI=='市辖区'?item.RECVAREASHENG:item.RECVAREASHI}`
	}
	const editAllLine = (item)=>{
		SendDetail.setEditLine(item)
		return uni.navigateTo({
			url: '/pages/subscriptionSource/addLine?flag=edit'
		})
	}
	const confirmDel = () => {
		global.$axios('oms/app/subscriptionLine/deleteBatchIds', [delData.value.BILLNO], 'POST', true, true).then(
			res => {
				getAllLine()
				showModel.value = false
			})
	}
	const gotoAdd = () => {
		SendDetail.setEditLine({})
		return uni.navigateTo({
			url: '/pages/subscriptionSource/addLine'
		})
	}
	
</script>

<style lang="scss" scoped>
	.setting {
		padding-top: 15rpx;
		padding-bottom: 100rpx;

		// font-size: 26rpx;
		// font-weight: 400;
		// color: #000000;
		.content-commonTitle {
			font-size: 32rpx;
			font-weight: bold;
			color: #000000;
			margin-bottom: 10rpx;
		}

		:deep(.u-form-item--right__content__slot) {
			display: flex;
			justify-content: flex-end
		}

		&-icon1 {
			width: 24rpx;
			height: 25rpx;
		}

		&-icon2 {
			width: 26rpx;
			height: 30rpx;
		}

		&-btn {
			font-size: 26rpx;
			font-weight: 400;
			color: #307CFF;
		}

		&-btn2 {
			color: #EC353D;
			margin-left: 35rpx;
		}

		&-footer {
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
			z-index: 999;
		}
	}
</style>
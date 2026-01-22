<template>

	
	<view class="detail">
		<view class="ExOrder-name pz">
			存疑原因：
		</view>
		<view class="ysyy">
			<u-input v-model="content" type="textarea" placeholder="请输入" 
				:maxlength="200" />
		</view>
		<view class="zp" v-if='false'>
			<u-upload @on-change="chang" @on-remove="remove" :action="action" :auto-upload="true" max-count="4"
				:header="header" :form-data="formData" :name="name" :file-list="fileList" :upload="upload"></u-upload>
		</view>
		<view class="fixed-btn" v-if="!isDetail">
			<u-button type="primary" @click="submit" class="sub-btn">提交 </u-button>
		</view>

	</view>
</template>

<script setup>
	import uQRCode from "@/common/uqrcode"

	import {
		onLoad,
		onShow,
		onPullDownRefresh,
		onReachBottom
	} from '@dcloudio/uni-app'

	import {
		ref,
		computed,
		getCurrentInstance
	} from 'vue';

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	const queryUrl = ref('')
	const queryId = ref('')
	const fileList1 = ref([])
	const url = ref("")
	const content = ref("")
	const action = ref(getApp().globalData.BaseURL + "eos-api/sys/file/upload")
	const name = ref("file")
	const header = ref({
		Authorization: 'Bearer ' + getApp().globalData.Token
	})
	const formData = ref({
		BILLFROM: "0"
	})

	onLoad((options) => {
		console.log("-----------")
		console.log('options', options)
		queryId.value = options.BILLNO
		queryUrl.value = options.url
		
	})

	const address = ref('银川市西凤区建材大厦')
	const latitude = ref('')
	const longitude = ref('')


	const chang = (res, index, lists) => {
		console.log("res", res)
		let data = JSON.parse(res.data)
		console.log("data", data)
		console.log("data", data.SUCCESS)
		if (data.SUCCESS) {
			console.log("url", data.RESULT.FILEPATH)
			let url = data.RESULT.FILEPATH
			fileList1.value = [...fileList1.value, url];
			console.log("fileList1：", fileList1)
		} else {
			uni.showToast({
				title: `图片上传失败:${data.Message}`,
				duration: 2000,
				icon: "none",
			});
		}
	}

	const remove = (index, lists, name) => {
		fileList1.value.splice(index)
		console.log("fileList1：", fileList1)
	}

	const submit = () => {
		
		let d = {
			BILLNO: queryId.value		
		}
		
		let data = {
			MAININFO:[d],
			REASON:content.value

		}
		let url = "/bms/doubt/doubt"
		global.$axios(url, data, 'POST').then(res => {
			
			console.log("res: ", res.result)
			global.$_showToast('提交成功')
			setTimeout(() => {
				uni.$emit('reload')
				uni.navigateBack()
			}, 2000)
			// getCode();
		}).catch(err => {})




	}
</script>

<style lang="scss">
	.fixed-btn {
		padding: 10rpx;
		background-color: $uni-bg-color;
		position: fixed;
		bottom: 0;
		left: 0;
		z-index: 10;
		width: 100%;

		.sub-btn {
			width: calc(100% - 30rpx);
		}
	}

	.detail {
		background-color: #ffffff;

		padding-bottom: 30rpx;
		margin: 30rpx;

		border-radius: 20rpx;
	}

	.pz {
		padding: 20rpx;
		border-bottom: 1rpx solid #C3C3C3;
	}

	.zp {
		padding: 10rpx 30rpx;
	}
	
	.ysyy{
		border: 2rpx solid #000000;
		margin: 20rpx;
		margin-top: 30rpx;
		height: 300rpx;
		padding: 10rpx;
		border-radius: 10rpx;
	}
</style>
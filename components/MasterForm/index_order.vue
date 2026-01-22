<template>
	<div class="masterForm content">
		<div class="mainForm " v-if="mConfig?.length > 0">
			<div class="main-content">
				<Form ref="mFormRef" :config="mConfig" v-model="form" :detail="detail" :isEdit="isEdit">
					
				</Form>
			</div>
		</div>
	</div>
</template>

<script setup>
	import {
		onLoad,
		onReady,
		onPageScroll
	} from "@dcloudio/uni-app"
	
	import {
		ref,
		reactive,
		computed,
		watch
	} from "vue"
	
	import Form from "@/components/Form/index_order.vue"
	const props = defineProps({
		modelValue: Object,
		mConfig: Array,
		sConfig: Array,
		sformValue: Object,
		detail: {
			type: Boolean,
			default: false
		},
		isEdit:{
			type: Boolean,
			default: true
		}
	})
	
	const emit = defineEmits(['update:modelValue'])
	
	const form = ref({})
	
	watch(() => props.modelValue, val => {
		form.value = val
	}, {
		immediate: true
	})
	
	watch(form.value, val => {
		emit("update:modelValue", val)
	}, {
		deep: true
	})
	const mFormRef = ref(null)
	const sFormRef = ref(null)
	const BaseURL = ref(getApp().globalData.BaseURL)
	const mapShowCol = config => {

	}
	const sFormAdd = (index) => {
		let copyForm = JSON.parse(JSON.stringify(props.sformValue))
		form.value.SubFormValue.push(copyForm)
	}
	const sFormRemove = (index, Jindex) => {
		let config = props.sConfig[index]
		let {
			FIELD
		} = config
		uni.showModal({
			title: '提示',
			content: '是否删除当前数据？',
			showCancel: true,
			success: ({
				confirm,
				cancel
			}) => {
				if (confirm) form.value[FIELD].splice(Jindex, 1)
			}
		})
	}

	const submitForm = () => {
		return new Promise((resolve, reject) => {
			if (!mFormRef.value.submitForm()) return reject()
			let validateArr = [];
			if (props.sConfig.length) {
				for (let i = 0; i < sFormRef.value.length; i++) {
					const elTable = sFormRef.value[i];
					validateArr.push(elTable.submitForm());
				}
				let valids = validateArr.filter((el) => el !== false);
				if (valids.length == sFormRef.value.length) {
					resolve(form.value)
				}
			} else {
				resolve(form.value)
			}
		});
	}
	const setExAptitude = (OTHER) => {
		try {
			let {
				explain,
				isSwitch,
				list
			} = JSON.parse(OTHER)
			let newList = JSON.parse(list)
			return {
				explain,
				isSwitch,
				newList
			}
		} catch (error) {
			console.error("setExAptitude异常", error);
			return false;
		}
	}
	const changeSwitch = (val, FIELD) => {
		form.value[FIELD] = val.detail.value ? '1' : '0'
	}

	const certificationUpload = (item) => {
		uni.chooseImage({
			count: 1,
			sizeType: ["original"], //可以指定是原图还是压缩图，默认二者都有
			sourceType: item.accpt == 1 ? ["album"] : ["album", "camera"],
			success: (res) => {
				let path = res.tempFilePaths;
			
				uni.showLoading({
					title: "上传中",
					mask: true,
				});
				const uploadUrl = "eos-api/sys/file/upload"
				// 		for (let i = 0; i < ArrLength; i++) {
				let elUrl = path[0];
				uni.uploadFile({
					url: getApp().globalData.BaseURL + uploadUrl,
					name: "file",
					filePath: elUrl,
					header: {
						Authorization: 'Bearer ' + getApp().globalData.Token
					},
					formData: {
						BILLFROM: "1"
					},

					success: (uploadFileRes) => {
						let data = JSON.parse(uploadFileRes.data)
						console.log(data)
						if (data.SUCCESS) {
							let url = data.RESULT.FILEPATH
							form.value[item.id] = url
						} else {
							uni.showToast({
								title: `图片上传失败:${data.Message}`,
								duration: 2000,
								icon: "none",
							});
						}
					},
					fail: (err) => {
						console.log(err)
						uni.showToast({
							title: `图片上传失败:${err.Message}`,
							duration: 2000,
							icon: "none",
						});
					},
					// complete: () => {
					// 	this.$emit("onchange", _self.dataList);
					// },
				});
				// 		}
				uni.hideLoading();
			},
		});
	}


	defineExpose({
		type: "MasterForm",
		submitForm
	});
</script>
<style lang="scss" scoped>
	.masterForm {
		margin-top: 16rpx;
	}

	.subForm {
		&-title {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin: 16rpx;
			color: $primary;
		}

		.subForm-content {
			&-title {
				display: flex;
				align-items: center;
				justify-content: space-between;
				margin: 16rpx;
			}
		}
	}

	.certification {
		.title {
			font-size: 32rpx;
			font-weight: 500;
			color: #111111;
		}

		&-explain {
			font-size: 24rpx;
			font-weight: 500;
			color: #307cff;
		}

		&-content {
			display: flex;
			justify-content: space-between;
			padding: 10rpx 0;

			&-alone {
				width: calc(50% - 10rpx);
				position: relative;
			}

			&-noHaveImage {
				background: #e3efff;
				border-radius: 9rpx;
				padding: 30rpx;
				text-align: center;

				&-image {
					width: 158rpx;
					height: 99rpx;
					border-radius: 10rpx;
					margin-bottom: 10rpx;
				}
			}

			&-haveImage {
				&-image {
					width: 100%;
					height: 200rpx !important;
					border-radius: 10rpx;
				}
			}
		}
	}

	.removeBtn {
		position: absolute;
		right: 0;
		top: 0;
		width: 40rpx;
		height: 40rpx;
		background: rgba($color: #000, $alpha: 0.6);
		text-align: center;
		line-height: 40rpx;
	}

	.request {
		position: relative;
		// left: 14rpx;
		top: 6rpx;
		color: #ed0909;
		font-size: 26rpx;
		&::before {
			content: "*";
		}
	}
</style>
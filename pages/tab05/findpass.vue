<template>
	<view class="findpass page">
		<view class="login-header">
			<view class="title">
				<!-- <image src="/static/login/login-title-icon.png" mode="" class="login-title-icon">
				</image> -->
				<view class="big-title">
					{{formType == 'edit' ?'修改密码':'找回密码'}}
				</view>
			</view>
		</view>
		<div class="login_content">
			<u-form :model="form" ref="formRef">
				<view class="" v-if="formType!= 'edit' ">
					<u-form-item labelWidth='150' label="手机号" prop="OLDPASSWORD" class="form-item">
						<u-input v-model="form.MOBILE" type="number" placeholder="请输入手机号" />
					</u-form-item>
					<u-form-item label="" prop="CODE" class="form-item">
						<u-input v-model="form.CODE" type="number" placeholder="请输入短信验证码"></u-input>
						<template #right>
							<view class="text-333" @click="$u.debounce(getCode, 500)">
								{{ timeMsg }}
							</view>
						</template>
					</u-form-item>
				</view>

				<u-form-item labelWidth='150' v-if="formType == 'edit' " label="旧密码" prop="OLDPASSWORD"
					class="form-item">
					<u-input v-model="form.OLDPASSWORD" type="password" placeholder="请输入旧密码" />
				</u-form-item>

				<u-form-item labelWidth='150' label="新密码" prop="NEWPASSWORD" class="form-item">
					<u-input v-model="form.NEWPASSWORD" type="password" placeholder="请输入新密码" />
				</u-form-item>

				<u-form-item labelWidth='150' label="确认密码" prop="SUREPASSWORD" class="form-item">
					<u-input v-model="form.SUREPASSWORD" type="password" placeholder="请输入新密码" />
				</u-form-item>
			</u-form>
			<div class="tips">注: <text> 请输入8-16位且包含大小写字母、数字</text></div>
			<u-button type="primary" shape="circle" @click="$u.debounce(submit(), 2000) "
				class="login-btn">提交</u-button>
			<u-button shape="circle" @click="$u.debounce(goBack(), 2000) "
				class="login-btn" style="background-color: #fff;border-color:#ccc ;box-shadow: none;">返回</u-button>
		</div>




		<u-verification-code :seconds="60" ref="uCode1" @change="codeChange"></u-verification-code>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onReady,
		onPullDownRefresh,
		onReachBottom
	} from "@dcloudio/uni-app"
	import {
		ref,
		computed,
		getCurrentInstance
	} from "vue"
	// import { checkPhone, getPhoneCode, findPass } from "@/api/login"
	import md5Libs from "@/uni_modules/vk-uview-ui/libs/function/md5";
	import {
		aesJmEncrypt
	} from "@/common"
	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
	import useUserStore from '@/store/user'
	const userinfo = computed(() => useUserStore.userinfo)
	const useUser = useUserStore();
	onLoad(params => {
		formType.value = params.mode
	})
	let step = ref(0)
	const formType = ref("")
	const form = ref({
		//表单字段
		MOBILE: "",
		NEWPASSWORD: "",
		SUREPASSWORD: "",
		BILLNO: "",
		BILLFROM: "1",
		CODE: ""
	})
	const newPASS = ref("")

	const time = ref(0)
	const timeout = ref(null)

	const timeMsg = ref('获取验证码')
	const uCode1 = ref(null)

	const codeChange = (text) => {
		timeMsg.value = text
	}


	const getCode = () => {
		if (!form.value.MOBILE || form.value.MOBILE.length != 11) {
			return global.$_showToast('请输入正确的手机号')
		}


		if (uCode1.value.canGetCode) {
			uni.showLoading({
				title: '正在获取验证码'
			})
			getVerifycode()
		} else {
			console.log('倒计时结束后再发送');
		}
	}

	const getVerifycode = () => {
		let Verify = "/auth/check/sendSmsCode"
		global.$axios(Verify, {
			MOBILE: form.value.MOBILE
		}, 'POST', false).then((res) => {
			uCode1.value.start();
		});
	}

	const formRef = ref(null)

	const goBack=()=>{
		uni.navigateBack()
	}

	const submit = () => {
		// console.log(userinfo)
		let Verify = '/auth/check/retrieve' // "/sys/user/reset"

		if (formType.value != 'edit') {
			if (!form.value.MOBILE) {
				return global.$_showToast('请输入手机号')
			} else if (!form.value.CODE) {
				return global.$_showToast('请输入验证码')
			}
		}


		if (formType.value == 'edit' && !form.value.OLDPASSWORD) {
			return global.$_showToast('请输入旧密码')
		} else if (!form.value.NEWPASSWORD) {
			return global.$_showToast('请输入新密码')
		} else if (form.value.NEWPASSWORD != form.value.SUREPASSWORD) {
			return global.$_showToast('新密码和确认密码不一致，请修改')
		}




		let newForm = JSON.parse(JSON.stringify(form.value))

		console.log(newForm)
		newForm.NEWPASSWORD = md5Libs.md5(newForm.NEWPASSWORD)
		newForm.SUREPASSWORD = md5Libs.md5(newForm.SUREPASSWORD)
		if (formType.value == 'edit') {
			Verify = "/sys/user/reset"
			newForm.MOBILE = useUser.userInfo.MOBILE
			newForm.BILLNO = useUser.userInfo.USERID
			newForm.OLDPASSWORD = md5Libs.md5(newForm.OLDPASSWORD)
		}
		newForm.BILLFROM = "1"
		newForm.PID = aesJmEncrypt(form.value.NEWPASSWORD)

		uni.showLoading({
			title: '加载中'
		});

		global.$axios(Verify, newForm, 'POST', true).then(res => {
			console.log(res)
			global.$_showToast('提交成功，请重新登录！')
			setTimeout(() => {
				uni.reLaunch({
					url: '/pages/index/login?by=5'
				});
			}, 1000)
		})
	}



	onReady(params => {
		// formRef.value.setRules(validForm());
	})
</script>

<style lang="scss" scoped>
	.text-333 {
		color: #333;
	}

	.findpass {
		font-size: 28rpx;

		.group {
			margin: 30rpx;
			background: #fff;
			padding: 20rpx 30rpx;
			border-radius: 10rpx;
		}

		.form-item {
			margin-bottom: 20rpx;
			padding: 20rpx 0;
			display: flex;
			margin-left: 20rpx;
			// align-items: center;
			// border-bottom: 2rpx solid $border-color;
			
			// border-bottom: 1rpx solid #B8B9B9;
			border-bottom: 1rpx solid #aaa;

			&:last-child {
				margin-bottom: 0;
			}

			input {
				flex: 1;
			}

			.btn {
				width: 140rpx;
				font-size: 26rpx;
				color: $primary;
				text-align: center;
				margin: 0;
				padding: 0;
				border: none;
			}
		}

		.tips {
			font-size: 24rpx;
			color: #f93a4a;
			margin-bottom: 30rpx;
			padding-left: 30rpx;
			margin-top: 30rpx;
		}

		.btn {
			padding: 20rpx 0;
			margin: 30rpx;
			text-align: center;
			font-weight: bold;
			background: #fff;
			border-radius: 10rpx;
			margin-bottom: 20rpx;
			border: 2rpx solid $border-color;

			&[type="primary"] {
				background: $primary;
				color: #fff;
			}
		}
		
		.uni-input-placeholder{
			color: gray !important;
		}
	}

	.login-btn {
		// width: 690rpx;
		// margin-left: 30rpx;
	}



	.page {
		.version {
			width: 100%;
			text-align: center;
			position: absolute;
			bottom: 20rpx;

			.text {
				color: $u-type-info-dark;
			}

			.text-bq {
				font-size: 24rpx;
				color: $u-type-info-dark;
			}

		}

		.loginTabs {
			// justify-content: center;
			margin-bottom: 50rpx;
			font-size: 34rpx;
			font-weight: 400;
			color: #757575;

			.loginTabsAlone {
				// border-bottom: 10rpx solid transparent;
				margin-right: 40rpx;

				position: relative;
			}

			.active {
				// font-size: 32rpx;
				font-weight: 800;
				color: #000;
				// background: #3370FF;
				// border-radius: 3rpx;
				// border-bottom: 10rpx solid #3370FF;

				.test2 {
					position: absolute;
					left: 0;
					bottom: -20rpx;
					width: 100%;
					height: 18rpx;
					border-radius: 20rpx;
					background-image: linear-gradient(to right,
							#3370ff,
							#7da4f8,
							#97b6f6,
							#b7ccf9,
							#fff);
				}
			}
		}

		.code-box {
			position: absolute;
			right: 18rpx;
			bottom: 20rpx;
		}
	}

	.custom-modal {
		padding: 50rpx;
		background-image: linear-gradient(200deg, #cbe0ff, #fff 80%);

		.modal-head {
			font-size: 30rpx;
			font-weight: bold;
			position: relative;
			text-align: center;
			margin-bottom: 50rpx;

			.cloce-icon {
				position: absolute;
				right: 10rpx;
				top: 10rpx;
			}
		}

	}

	.role-item {
		border: 2rpx solid #aaa;
		margin-top: 20rpx;
		padding: 20rpx;
		border-radius: 30rpx;
		position: relative;
		display: flex;
		align-items: center;

		.role-name {
			font-size: 30rpx;
			font-weight: bold;
		}

		.role-desc {
			color: $desc-color;
			font-size: 20rpx;
		}

		.role-icon {
			height: 120rpx;
			width: 120rpx;
			// position: absolute;
			right: 20rpx;
			bottom: 10rpx;
			margin: 0 20px;
		}
	}
</style>
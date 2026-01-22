<template>
	<view class="page">
		<view class="login-header" :class="{lazyBack:sysCode=='LAZY'}">
			<!-- <image src="/static/login/login-bg.png" mode="" class="login-bg"></image> -->
			<view class="title">
				<image src="/static/login/login-title-icon.png" mode="" class="login-title-icon"
					@click=" isShowMYIP = !isShowMYIP ">
				</image>
				<view class="big-title" @click="loginForm.USERTYPE = 1 ">
					您好！
				</view>
				<view class="sub-title" @click="loginForm.USERTYPE = 2 ">
					欢迎注册{{AppName}}
				</view>
			</view>
		</view>

		<view class="login_content">
			<view class="login_input">
				<view class="content">
					<view class="label">
						手机号
					</view>
					<input class="Login_content_username" type="text" placeholder="请输入手机号"
						v-model="loginForm.MOBILE" />
					<uni-icons class="clear" v-if="loginForm.MOBILE != ''" @click="loginForm.MOBILE = ''"
						:type="'closeempty'" :color="'#333'" :size="18" />
				</view>
			</view>

			<view class="login_input">
				<view class="content flex">
					<view class="label">
						验证码
					</view>
					<input class="Login_content_password" type="number" placeholder="请输入验证码"
						v-model="loginForm.CODE" />
					<view class="code-box" @click="getCode">
						{{ timeMsg }}
					</view>	
				</view>
			</view>

			<view class="login_input">
				<view class="content">
					<view class="label">
						设置密码
					</view>
					<input class="Login_content_password" :type="PWDType" placeholder="请输入密码"
						v-model="loginForm.PASSWORD" />
					<uni-icons class="clear" v-if="loginForm.PASSWORD != ''"
						@click="PWDType = PWDType=='password'?'text':'password'"
						:type="PWDType=='password'?'eye-slash':'eye' " :color="'#333'" :size="18" />
				</view>
			</view>
			
			<view class="login_input">
				<view class="content">
					<view class="label">
						确认密码
					</view>
					<input class="Login_content_password" :type="PWDType" placeholder="请输入密码"
						v-model="loginForm.PASSWORD2" />
					<uni-icons class="clear" v-if="loginForm.PASSWORD2 != ''"
						@click="PWDType = PWDType=='password'?'text':'password'"
						:type="PWDType=='password'?'eye-slash':'eye' " :color="'#333'" :size="18" />
				</view>
			</view>

			<!-- <view class="login_input">
				<view class="content">
					<view class="label">
						确认密码
					</view>
					<input class="Login_content_username" type="text" v-model="loginForm.PASSWORD2" placeholder="请输入确认密码" />
					<uni-icons class="clear" v-if="loginForm.PASSWORD2 != ''" @click="loginForm.PASSWORD2 = ''" :type="'closeempty'" :color="'#333'"
						:size="18" />
				</view>
			</view> -->

			<view class="login_input" v-if="isShowMYIP">
				<view class="content">
					<view class="label">
						自定义IP
					</view>
					<input class="Login_content_username" type="text" v-model="MYIP" placeholder="请输入自定义IP" />
					<uni-icons class="clear" v-if="MYIP != ''" @click="MYIP = ''" :type="'closeempty'" :color="'#333'"
						:size="18" />
				</view>
			</view>
			<u-button type="primary" shape="circle" @click=" $u.debounce(loginEvent(), 2000) "
				class="login-btn">注册</u-button>
		</view>

		<view class="version">
			<view class="text">
				V {{ version }}
			</view>
			<!-- <view class="text-bq">
				<u-icon name="checkmark-circle-fill" color="#2979ff" size="28"></u-icon>
				注册即同意<text class="color-blue" @click="openRole">《用户协议》</text><text class="color-blue">《隐私条款》</text>
			</view> -->


		</view>
		<u-verification-code :seconds="seconds" ref="uCode1" @change="codeChange"></u-verification-code>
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
		aesJmEncrypt
	} from "@/common"

	import md5 from "@/common/md5.js";

	import useUserStore from '@/store/user.js'
	const userStore = useUserStore()

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	const serverList = ref([])
	const SOBList = ref([])
	const PWDType = ref('text')
	const safetyUrl = ref('')
	const isverify = ref(false)
	const MYIP = ref('')
	const isShowMYIP = ref(false)
	const AppName = getApp().globalData.systemName
	const whereBy = ref(null)
	const sysCode = getApp().globalData.sysCode

	const loginForm = reactive({
		"MOBILE": "",
		"PASSWORD": "",
		"PASSWORD2": "",
		"USERTYPE": "",
		"BILLFROM": "1",
		"CODE": ""
	})

	const seconds = ref(60)
	const timeMsg = ref('获取验证码')


	// #ifdef APP-PLUS
	const version = plus.runtime.version
	// #endif
	// 18010349437 Aa@123456

	// #ifdef H5
	loginForm.MOBILE = '17636607203'
	loginForm.PASSWORD = 'Aa@123456'
	// #endif




	const callPhone = () => {
		uni.makePhoneCall({
			phoneNumber: '400-9966-241' //仅为示例
		});
	}

	onLoad((p) => {
		console.log(' 注册 onLoad ', p);
		loginForm.USERTYPE = p.userType
	})


	const openRole = () => {
		uni.navigateTo({
			url: './select-role'
		})
	}

	const getUserInfo = () => {
		global.$u.api.getUserInfo().then(res => {
			userStore.setUserinfo(res.RESULT)
		})
	}

	const getVerifycode = () => {
		let Verify = "/auth/check/sendSmsCode"
		global.$axios(Verify, {MOBILE:loginForm.MOBILE }, 'POST',false).then((res) => {
			uCode1.value.start();
		});
	}

	const uCode1 = ref(null)

	const codeChange = (text) => {
		timeMsg.value = text
	}

	const getCode = () => {
		if (uCode1.value.canGetCode) {
			uni.showLoading({
				title: '正在获取验证码'
			})
			getVerifycode()
		} else {
			console.log('倒计时结束后再发送');
		}
	}
	
	

	const loginEvent = () => {
		if (isShowMYIP.value) {
			getApp().globalData.BaseURL = MYIP.value.includes('http') ? MYIP.value : 'http://' + MYIP.value
		}
		if (!loginForm.MOBILE) {
			return global.$_showToast('请输入账户')
		} else if (!loginForm.CODE) {
			return global.$_showToast('请输入短信验证码')
		}else if (!loginForm.PASSWORD) {
			return global.$_showToast('请输入密码')
		}else if(loginForm.PASSWORD != loginForm.PASSWORD2){
			return global.$_showToast('密码不一致，请检查密码')
		}
		let uerLogin = JSON.parse(JSON.stringify(loginForm))
		let initPwd = uerLogin.PASSWORD
		uerLogin.PASSWORD = md5.hex_md5(initPwd)
		uerLogin.PID = aesJmEncrypt(initPwd)
		
		delete uerLogin.PASSWORD2
		let Verify = "/auth/check/register"
		global.$axios(Verify, uerLogin, 'POST',true).then((res) => {
			global.$_showToast('注册成功，请登录')
			setTimeout(()=>{
				uni.reLaunch({
					url: './login?ut='+ uerLogin.USERTYPE + '&tel='+ loginForm.MOBILE + '&pwd=' +loginForm.PASSWORD
				})
			},2000)
		});
	}
	const clearCach = () => {
		uni.clearStorage();
	}
</script>

<style lang="scss">
	.page {
		.lazyBack{
			background:linear-gradient(200deg, #669afb, #fff 30%);
		}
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
	}
	
	.code-box{
		position: absolute;
		right: 18rpx;
		bottom: 20rpx;
	}

</style>
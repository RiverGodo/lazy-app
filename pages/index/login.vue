<template>
	<view class="page" v-if="!isLoading">
		<view class="login-header" :class="{lazyBack:sysCode=='LAZY'}">
			<!-- <image src="/static/login/login-bg.png" mode="" class="login-bg"></image> -->
			<view class="title">
				<!-- <image src="/static/login/lazyLogo.png" mode="" class="login-title-icon" v-if="sysCode=='LAZY'"
					@click=" isShowMYIP = !isShowMYIP ">
				</image> -->
				<image src="/static/login/login-title-icon.png" mode="" class="login-title-icon" v-if="sysCode!='LAZY'"
					@click=" isShowMYIP = !isShowMYIP ">
				</image>
				
				<view class="big-title" @click=" clearCach " v-if="sysCode!='LAZY'">
					您好！
				</view>
				<template v-if="sysCode=='LAZY'">
					<view class="sub-title mb-40" style="color: #aaa;font-size: 34rpx;font-weight: 400;">
						欢迎使用
					</view>
					<view class="sub-title">
						<image src="/static/login/lazyLogo.png" mode="" class="login-title-icon"  style="width: 54rpx;height: 54rpx;"
							@click=" isShowMYIP = !isShowMYIP ">
						</image>
						{{AppName}}多式联运
					</view>
				</template>
				<template  v-else>
					<view class="sub-title">
						欢迎使用{{AppName}}
					</view>
				</template>
				
				
				
			</view>
		</view>
		<view class="login_content">


			<!-- <view class="disflex loginTabs" v-if="APPTYPE==1">
				<view v-for="item in userTypeList" :class="{'active':loginForm.USERTYPE == item.value}"
					class="loginTabsAlone" @click="loginForm.USERTYPE = item.value">{{item.label}}
					<span class="test2"></span>
				</view>
			</view> -->



			<view v-if="loginForm.LOGINTYPE == 'captcha'">
				<view class="login_input">
					<view class="content">
						<view class="label">
							账户
						</view>
						<input class="Login_content_username" type="text" placeholder="请输入账户"
							v-model="loginForm.USERNAME" />
						<uni-icons class="clear" v-if="loginForm.USERNAME != ''" @click="loginForm.USERNAME = ''"
							:type="'closeempty'" :color="'#333'" :size="18" />
					</view>
				</view>
				<view class="login_input">
					<view class="content">
						<view class="label">
							密码
						</view>
						<input class="Login_content_password" :type="PWDType" placeholder="请输入密码"
							v-model="loginForm.APASSWORD" />
						<uni-icons class="clear" v-if="loginForm.APASSWORD != ''"
							@click="PWDType = PWDType=='password'?'text':'password'"
							:type="PWDType=='password'?'eye-slash':'eye' " :color="'#333'" :size="18" />
					</view>
				</view>
			</view>
			<view v-else>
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
			</view>


			<view class="login_input" v-if="isverify">
				<view class="content flex">
					<view class="label">
						验证码
					</view>
					<input class="Login_content_password" type="text" placeholder="请输入验证码"
						v-model="loginForm.Verifycode" />
					<image class="code-wrap" @click="getVerifycodePhone" :src="safetyUrl" mode=""></image>
				</view>
			</view>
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
				<view class="text-bq mt-20" v-if="sysCode == 'LAZY'">

				<u-icon name="checkmark-circle-fill" color="#2979ff" size="28"></u-icon>
				登录即同意<text class="color-blue" @click="openPage('./xieyiDetile?TYPE=3')">《用户协议》</text><text
					class="color-blue" @click="openPage('./xieyiDetile?TYPE=4')">《隐私条款》</text>
			</view>
			<u-button type="primary" shape="circle" @click=" $u.debounce(getUserRole(), 2000) "
				class="login-btn">登录</u-button>

			<view class="dx-wrap disflex justify-sb">
				<view class="" @click="codeLogin" v-if="isCodeLogin">
					<!-- <view class="" @click="openPage('./codeLogin')"> -->
					{{ loginForm.LOGINTYPE == 'captcha' ? '验证码登录':'密码登录' }}
				</view>
				<view v-else></view>
				<view class="">
					<text @click="openPage('./../tab05/findpass')">找回密码</text>
					<template v-if="sysCode != 'JDWL'">
						<template v-if="APPTYPE == 1">
							<text class="mlr-20">|</text>
							<text @click="openPage('./select-role')">快速注册</text>
						</template>
					</template>
				</view>
			</view>

		</view>

		<view class="version">
			<!-- <view class="" @click="callPhone">
				客服热线：400-9966-241
			</view> -->
			<view class="text" @click="clearCach">
				V {{ version }}
			</view>



			<view class="text-bq" @click="clickBei" v-if="sysCode == 'LAZY'">
				Copyright © EOSINE SOFTWARE All Rights Reserved.

			</view>
			<view class="text-bq mb-10" @click="clickTelecom" v-if="sysCode == 'LAZY'">
				增值电信业务经营许可证：
			</view>
			<view class="text-bq" v-if="sysCode != 'LAZY'">

				<u-icon name="checkmark-circle-fill" color="#2979ff" size="28"></u-icon>
				登录即同意<text class="color-blue" @click="openPage('./xieyiDetile?TYPE=3')">《用户协议》</text><text
					class="color-blue" @click="openPage('./xieyiDetile?TYPE=4')">《隐私条款》</text>
			</view>

		</view>


		<u-modal v-model="showModal" :show-title="false" :show-confirm-button="false" :title-style="{color: 'red'}">
			<view class="slot-content custom-modal">

				<view class="modal-head">
					<text>
						请选择您要登录的角色
					</text>
					<u-icon name="close" class="cloce-icon" @click=" showModal = false "></u-icon>
				</view>

				<view class="role-item" v-for="(item,index) in rolesList " :key="item" @click="chooseRole(item.TYPE)">
					<image :src=" roleTypeIcon[item.TYPE].icon " mode="" class="role-icon"></image>
					<view class="role-title mb-10">
						<text class="role-name"> {{ item.TYPENAME }} </text>
						<view class="role-desc">
							{{ roleTypeIcon[item.TYPE].desc }}
						</view>
					</view>
				</view>
			</view>
		</u-modal>

		<!-- <u-button type="primary" @click="$u.debounce(clearCach(), 800)">清空缓存</u-button> -->
		<u-verification-code :seconds="seconds" ref="uCode1" @change="codeChange"></u-verification-code>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onReady
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance
	} from 'vue';

	import md5 from "@/common/md5.js";

	import useUserStore from '@/store/user.js'
	import useTabStore from '@/store/menus.js'
	const userStore = useUserStore()
	const tabStore = useTabStore()

	import {
		handleUpdate
	} from '@/common/util.js'

	import {
		goPage,
		getMyMenu
	} from '@/common'

	// #ifdef APP-PLUS
	const version = plus.runtime.version
	let jpushModule = uni.requireNativePlugin("JG-JPush")
	// #endif
	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();


	const serverList = ref([])
	const SOBList = ref([])
	const PWDType = ref('password')
	const safetyUrl = ref('')
	const isverify = ref(false)
	const MYIP = ref('')
	const isShowMYIP = ref(false)
	const isLoading = ref(true)

	const sysCode = getApp().globalData.sysCode
	const AppName = getApp().globalData.systemName

	const isCodeLogin = getApp().globalData.isCodeLogin || false

	const whereBy = ref(null)

	const loginForm = reactive({
		USERNAME: "",
		APASSWORD: "",
		PASSWORD: '',
		REGISTERID: '',
		LOGINTYPE: "captcha",
		TYPE: "APP",
		USERTYPE: null, //2
		CLIENTID: "APP",
		MOBILE: '',
		CODE: ''
	})
	const userTypeList = ref([{
			label: '司机登录',
			value: 1
		},
		{
			label: '承运商登录',
			value: 2
		}, {
			label: '客商登录',
			value: 4
		},
	])

	const roleTypeIcon = ref({
		1: {
			icon: '/static/login/rw.png',
			desc: '运输、签到和打卡'
		},
		2: {
			icon: '/static/login/car.png',
			desc: '运单、司机车辆管理'
		},
		4: {
			icon: '/static/login/wh.png',
			desc: '订单管理，全业务'
		}
	})

	const APPTYPE = ref(1)
	const seconds = ref(60)
	const timeMsg = ref('获取验证码')

	import {
		aesJmEncrypt
	} from "@/common"
	import telecom from '@/static/zlzhwl/telecom.jpg'

	// 18010349437 Aa@123456  15303487303  18103428354
	// #ifdef H5
	// loginForm.USERNAME = '17636607203' //15303487303  17636607203 18103428354 18334795648
	// loginForm.APASSWORD = 'Aa@123456' //  
	// #endif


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
	APPTYPE.value = getApp().globalData.appType
	onLoad((p) => {
		// #ifdef APP-PLUS
		handleUpdate()
		initJGTS()
		getRegistrationID()
		// #endif
		// uni.clearStorage()
		uni.getStorage({
			key: 'userInfoCache',
			success: function(res) {
				uni.showLoading({})
				let cacheData = JSON.parse(res.data)
				loginForm.USERNAME = cacheData.userInfo.USERNAME
				loginForm.APASSWORD = cacheData.userInfo.APASSWORD
				loginForm.PASSWORD = cacheData.userInfo.PASSWORD
				loginForm.USERTYPE = APPTYPE.value == 0 ? 0 : cacheData.userInfo.USERTYPE
				getApp().globalData.userType = getApp().globalData.userType
				getApp().globalData.BaseURL = cacheData.url
				MYIP.value = cacheData.url
				if (p.by == 5) { // 来自用户点击退出登录
					uni.hideLoading()
					isLoading.value = false
				} else if (p.by == 0 && APPTYPE.value != 0) {
					loginForm.USERTYPE = p.ut
					whereBy.value = p.by
					loginEvent()
				} else {
					loginEvent()
				}
			},
			fail: function(err) {
				console.log('未获取到缓存数据', loginForm);
				uni.hideLoading()
				isLoading.value = false

				MYIP.value = getApp().globalData.BaseURL
				loginForm.USERTYPE = APPTYPE.value == 0 ? 0 : 1
				if (p.ut && p.tel) {
					loginForm.USERNAME = p.tel
					loginForm.APASSWORD = p.pwd
					loginForm.USERTYPE = p.ut
				}
			}
		})
	})

	const clickBei = () => {
		plus.runtime.openURL('https://beian.miit.gov.cn')
	}

	const clickTelecom = () => {
		uni.previewImage({
			current: 0,
			urls: [telecom]
		})
	}
	const codeLogin = () => {
		loginForm.LOGINTYPE = loginForm.LOGINTYPE == 'sms_code' ? 'captcha' : 'sms_code'
	}

	const getVerifycodePhone = () => {
		let Verify = "/auth/check/sendSmsCode"
		global.$axios(Verify, {
			MOBILE: loginForm.MOBILE
		}, 'POST', false).then((res) => {
			uCode1.value.start();
		});
	}

	const showModal = ref(false)
	const rolesList = ref([])
	const getUserRole = () => {
		if (APPTYPE.value == 0) return loginEvent()
		if (isShowMYIP.value) {
			getApp().globalData.BaseURL = MYIP.value.includes('http') ? MYIP.value : 'http://' + MYIP.value
		}
		if (!loginForm.USERNAME) {
			return global.$_showToast('请输入账户')
		} else if (!loginForm.APASSWORD) {
			return global.$_showToast('请输入密码')
		}
		let uerLogin = JSON.parse(JSON.stringify(loginForm))
		uerLogin.PASSWORD = md5.hex_md5(uerLogin.APASSWORD)
		uerLogin.PID = aesJmEncrypt(uerLogin.APASSWORD)
		let newuerLogin = JSON.parse(JSON.stringify(uerLogin))
		let URL = "/sys/userType/getunLoginList"
		global.$axios(URL, newuerLogin, 'POST').then((res) => {
			if(!res.RESULT.length){
				return global.$_showToast('该用户系统不存在!')
			}
			if (res.RESULT.length == 1) {
				loginForm.USERTYPE = res.RESULT[0].TYPE
				loginEvent()
			} else {
				rolesList.value = res.RESULT
				showModal.value = true
			}
		});
	}


	// userType/getunLoginList

	const uCode1 = ref(null)

	const codeChange = (text) => {
		timeMsg.value = text
	}

	const getCode = () => {
		if (uCode1.value.canGetCode) {
			uni.showLoading({
				title: '正在获取验证码'
			})
			getVerifycodePhone()
		} else {
			console.log('倒计时结束后再发送');
		}
	}

	const chooseRole = (type) => {
		loginForm.USERTYPE = type
		showModal.value = false
		loginEvent()
	}

	const loginEvent = () => {
		if (isShowMYIP.value) {
			getApp().globalData.BaseURL = MYIP.value.includes('http') ? MYIP.value : 'http://' + MYIP.value
		}
		if (!loginForm.USERNAME) {
			return global.$_showToast('请输入账户')
		} else if (!loginForm.APASSWORD) {
			return global.$_showToast('请输入密码')
		}
		let uerLogin = JSON.parse(JSON.stringify(loginForm))
		uerLogin.PASSWORD = md5.hex_md5(uerLogin.APASSWORD)
		uerLogin.PID = aesJmEncrypt(uerLogin.APASSWORD)
		let newuerLogin = JSON.parse(JSON.stringify(uerLogin))
		delete newuerLogin.APASSWORD
		console.log('登录参数', getApp().globalData.BaseURL, newuerLogin);
		global.$u.api.getUserToken(newuerLogin).then(res => {
			let {
				RESULT
			} = res
			getApp().globalData.Token = RESULT.ACCESS_TOKEN
			getApp().globalData.userInfo = RESULT
			getApp().globalData.userType = RESULT.USERTYPE
			let cacheData = {
				url: getApp().globalData.BaseURL,
				userInfo: uerLogin,
				userToken: RESULT.ACCESS_TOKEN
			}
			try {
				uni.setStorageSync('token_key', RESULT.ACCESS_TOKEN);
			} catch (e) {
				// error
			}
			uni.setStorage({
				key: 'userInfoCache',
				data: JSON.stringify(cacheData)
			})
			getMenu()
			getUserInfo()

		}).catch(err => {
			// uni.hideLoading()
			isLoading.value = false
		})
	}


	const getMenu = () => {
		global.$u.api.getUserMenu({
			"BILLFROM": "1"
		}).then(res => {
			let {
				RESULT
			} = res
			let menus = RESULT.length ? RESULT[0].CHILDREN : []
			getApp().globalData.menuConfig = menus
			tabStore.setTabs(menus)
			let newPath = `/pages/${menus[0].VCODE}/${menus[0].VCODE}`
			let path = whereBy.value == 0 ? '/pages/tab05/tab05' : newPath
			uni.switchTab({
				url: path
			})
		})
	}

	const clearCach = () => {
		uni.clearStorage();
	}
	const openPage = (path) => {
		if (!path) return global.$_showToast('功能开发中，请耐心等待')
		if (path) {
			if (path == './select-role') {
				uni.clearStorage()
			}
			uni.navigateTo({
				url: path
			})
		}
	}

	const initJGTS = () => {
		if (!jpushModule) return
		jpushModule.addNotificationListener(result => {
			let notificationEventType = result.notificationEventType
			let messageID = result.messageID
			let title = result.title
			let content = result.content
			let extras = result.extras
			if (notificationEventType == 'notificationOpened') {
				jpushModule.setBadge(0)
			}
		})
	}

	const getRegistrationID = () => { // 注册设备进行 极光推送
		if (!jpushModule) return
		try {
			jpushModule.initJPushService() // ios 需要 初始化
			jpushModule.getRegistrationID(result => {
				let registerID = result.registerID
				if (result.code != 0 || registerID == '') {
					getRegistrationID()
				} else {
					loginForm.REGISTERID = registerID
				}
			})
		} catch (e) {
			console.log('getRegistrationID', e);
		}
	}
</script>

<style lang="scss" scoped>
	.lazyBack{
		background:linear-gradient(200deg, #669afb, #fff 30%);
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
<template>
	<view class="setting">
		<u-cell-group>
			<u-cell-item @click="clickpassword" icon="" title="修改密码">
				<!-- 			<template v-slot:icon>
							<u-icon size="32" name="search"></u-icon>
						</template>
						<template v-slot:rightIcon>
							<u-switch v-model="checked"></u-switch>
						</template> -->
			</u-cell-item>
			<u-cell-item @click="clickYinSi" icon="" title="隐私声明"></u-cell-item>
			<u-cell-item @click="clickAboutWe" icon="" title="关于我们"></u-cell-item>
			<!-- <u-cell-item @click="" icon="" title="分享APP"></u-cell-item> -->
			<!-- <u-cell-item  @click="switchRole" icon="" title="切换角色"></u-cell-item> -->

			<u-cell-item icon="" title="版本更新" :value="version" @click="handleUpdate(1)"></u-cell-item>
			<u-cell-item @click="getOut" icon="" title="退出登录"></u-cell-item>
		</u-cell-group>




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
		handleUpdate
	} from '@/common/util.js'

	const version = ref('V 1.0.0')

	onLoad(() => {
		console.log('App onload =======')
		// #ifdef APP-PLUS
		version.value = plus.runtime.version
		// #endif
	})

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	const clickpassword = () => {
		uni.navigateTo({
			url: '/pages/tab05/findpass?mode=edit'
		})
	}
	const clickAboutWe = () => {
		console.log(123);
		uni.navigateTo({
			url: '/pages/index/xieyiDetile?TYPE=5'
			// url: '/pages/common/assigned/Instructions',

		})
	}
	const clickYinSi = () => {
		uni.navigateTo({
			url: '/pages/index/xieyiDetile?TYPE=4'
		})
	}
	const getOut = () => {
		global.$axios('/auth/check/logout', {}, 'POST').then((res) => {
			uni.setStorageSync('token_key', '');
		});
		uni.reLaunch({
			url: '/pages/index/login?by=5'
		})
	}
	const switchRole = () => {
		uni.getStorage({
			key: 'userInfoCache',
			success: function(res) {
				let cacheData = JSON.parse(res.data)
				if (res.data && cacheData.userInfo.USERNAME) {
					let uutype = cacheData.userInfo.USERTYPE == 1 ? 2 : 1;
					uni.reLaunch({
						url: '/pages/index/login?by=0&ut=' + uutype
					})
				} else {
					uni.reLaunch({
						url: '/pages/index/login?by=5'
					})
				}
			}
		})
	}
</script>

<style>
	.password {
		/* 	background-color: #206EEE; */
		padding: 28rpx 30rpx;


		font-size: 24rpx;
		font-weight: 400;
	}
</style>
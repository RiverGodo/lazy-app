<template>
	<view class="">
		<TabHZ05 v-if="UESRTYPE==0"></TabHZ05>
		<TabHZ05 v-else-if="UESRTYPE==4"></TabHZ05>
		<TabSJ05 v-else @resetBar="resetBar"></TabSJ05>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onPullDownRefresh
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance
	} from 'vue';
	import TabHZ05 from '/pages/hz/tab05.vue'
	import TabSJ05 from '/pages/sj/tab05.vue'

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	import useTabStore from '@/store/menus.js'
	const menuList = computed(() => useTabStore().alltab)
	const APPTYPE = ref(getApp().globalData.appType)
	const UESRTYPE = ref(getApp().globalData.userType)
	import useUserStore from '@/store/user.js'
	const userStore = useUserStore()
	const sysCode = ref(getApp().globalData.sysCode)
	const getUserInfo = () => {
		global.$u.api.getUserInfo().then(res => {
			userStore.setUserinfo(res.RESULT)
		})
	}
	onLoad(() => {
		if (!menuList.value.length) return
		let TabsCode = ['tab01', 'tab02', 'tab03', 'tab05'],
			hasTabs = menuList.value.map(i => i.VCODE);
		TabsCode.forEach((j, i) => {
			if (!hasTabs.includes(j)) {
				uni.setTabBarItem({
					index: i,
					visible: false
				})
			} else {
				let newName = menuList.value.filter(i => i.VCODE == j);
				uni.setTabBarItem({
					index: i,
					text: newName[0].NAME,
					visible: true
				})
			}
		})
	})

	onPullDownRefresh(() => {
		// 金德物流 下拉 刷新用户信息
		sysCode.value == 'JDWL' && getUserInfo()
	})
</script>

<style>
</style>
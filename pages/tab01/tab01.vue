<template>
	<JDWL01 v-if="sysCode == 'JDWL'" />
	<view v-else class="">
		<!-- <TabHZ01 ></TabHZ01> -->
		<TabHZ01 v-if="UESRTYPE==0"></TabHZ01>
		<TabHZ01 v-else-if="UESRTYPE==4"></TabHZ01>
		<TabSJ01 v-else></TabSJ01>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onNavigationBarButtonTap
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch
	} from 'vue';
	import TabHZ01 from '/pages/hz/tab01.vue'
	import TabSJ01 from '/pages/sj/tab01.vue'
	import JDWL01 from "/pages/JDWL/tab01/tab01.vue"

	import useTabStore from '@/store/menus.js'
	const menuList = computed(() => useTabStore().alltab)
	const UESRTYPE = ref(getApp().globalData.userType)
	const APPTYPE = ref(getApp().globalData.appType)
	const sysCode = ref(getApp().globalData.sysCode)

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
	onNavigationBarButtonTap((obj) => {
		switch (obj.index) {
			case 0:
				console.log(obj)
				uni.navigateTo({
					url: '/pages/tab01/notic'
				})
				break;;

			default:
				break;;
		}
	})
</script>

<style>
</style>
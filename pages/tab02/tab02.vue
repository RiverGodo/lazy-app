<template>
	<view class="waybill">
		<TabHZ02 v-if="UESRTYPE==0 || UESRTYPE==4 "></TabHZ02>
		<TabSJ02 v-else></TabSJ02>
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
		watch
	} from 'vue';
	import TabHZ02 from '/pages/hz/tab02.vue'
	import TabSJ02 from '/pages/sj/tab02.vue'

	const APPTYPE = ref(getApp().globalData.appType)
	const UESRTYPE = ref(getApp().globalData.userType)

	import useTabStore from '@/store/menus.js'
	const menuList = computed(() => useTabStore().alltab)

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
</script>

<style scoped lang="scss">
	.menu-liet {
		flex-wrap: wrap;
	}

	.waybill {}
</style>
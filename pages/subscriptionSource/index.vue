<template>
	<view>
		<customChooser :list="customChooserList" label="name" value="id" :defaultValue="1" />
		<view @click="gotoSetting">订阅设置</view>
	</view>
</template>

<script setup>
	import customChooser from "@/components/customChooser";
	
	const customChooserList = ref([
		{
			name:'测 是 1',
			id:1
		},
		{
			name:'测 是2',
			id:2
		},
		{
			name:'北京-上海',
			id:3
		},
		{
			name:'北京-上海',
			id:4
		},
		{
			name:'北京-上海',
			id:5
		},
		{
			name:'北京-上海',
			id:6
		},
	])
	const gotoSetting = ()=>{
		return uni.navigateTo({
			url: '/pages/subscriptionSource/setting'
		})
	}
</script>

<style>

</style>

<template>
	<view class="">
		<view class="" v-if="userTYpe==1">
			货主端首页
			<tab01 ></tab01>
		</view>
		<view class="" v-if="userTYpe==2">
			承运商首页
		</view>
		<view class="" v-if="userTYpe==3">
			司机首页
		</view>
	</view>
</template>

<script setup>
	import { onLoad, onShow  } from '@dcloudio/uni-app'
	import { ref, reactive, computed, watch } from 'vue';
	import tab01 from './tab01'
	const userTYpe = ref(null)
	onLoad(()=>{
		userTYpe.value = 1 
	})
</script>

<style>
</style>

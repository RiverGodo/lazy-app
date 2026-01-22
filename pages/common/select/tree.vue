<template>
	<view class="select">
		<DaTree ref="DaTreeRef" :data="dataList" :field="{ label: 'LABEL', key: 'BILLNO' ,children:'CHILDREN'}"
			defaultExpandAll onlyRadioLeaf @change="handleTreeChange"></DaTree>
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
		reactive,
		getCurrentInstance
	} from "vue"
	import axios from "@/common/axios"

	import DaTree from "@/components/da-tree/index.vue"

	import useFormStore from '@/store/form'
	const useForm = useFormStore()
	
	console.log( 777, useForm.config );

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();


	const keyword = ref("")
	const Config = ref({})
	const queryForm = ref({
		rows: 30,
		page: 1
	})

	const handleTreeChange = (allCheckedKeys, currentItem) => {
		// console.log(allCheckedKeys, currentItem)
		// let row = dataList.value[index]
		uni.$emit("Select",currentItem)
		setTimeout(() => {
			uni.navigateBack();
		}, 300)
	}

	const Init = () => {
		getData()
	}


	const dataList = ref([])
	const total = ref(0)

	const getData = (marge = false) => {
		const config = useForm.config
		global.$axios(config.url, {},  'POST').then(res => {
			dataList.value = res.RESULT
		})
	}

	const select = index => {
		let row = dataList.value[index]
		uni.$emit("select", {
			type: Config.value.type,
			data: row
		})
		setTimeout(() => {
			uni.navigateBack();
		}, 300)
	}

	onLoad(params => {
		Init()
	})

	onReady(() => {
		uni.setNavigationBarTitle({
			title:  useForm.config.title
		});
	})
</script>

<style lang="scss" scoped>
	.select {
		font-size: 28rpx;

		.search {
			padding: 20rpx 30rpx;

			uni-input {
				font-size: 28rpx;
			}

			.inputBg {
				border: 2rpx solid #ccc;
				background: #fff;
			}
		}

		.CY {
			padding: 0 30rpx;
			margin-bottom: 10rpx;
		}

		.list {
			padding: 10rpx 30rpx 30rpx;

			&-item {
				background: #fff;
				padding: 20rpx;

				// border-bottom: 2rpx solid $border-color;
				.name {
					font-size: 28rpx;
				}
			}
		}
	}
</style>
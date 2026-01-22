<template>
	<view class="totalCom">
		<view class="totalCom-alone" v-if="tableValue">
			<view class="totalCom-total">合计：</view>
			<view v-for="item in showText" :key="item.BILLNO" class="mr-10 disflex">
				<text class="totalCom-total">{{item.LABEL}}:</text>
				<text class="totalCom-redText">{{tableValue[item.FIELD]}}</text>
				<text class="totalCom-redText" v-if="!item.SUFFIX.includes('@')">{{item.SUFFIX}}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		computed,
		watch
	} from "vue"
	const props = defineProps({
		pageConfig: Array,
		totalData: String
	})
	const showText = ref([])
	const tableValue = ref({})

	watch(() => props.totalData, () => {
		tableValue.value = props.totalData
		console.log(props.totalData)
	}, {
		immediate: true
	})

	watch(() => props.pageConfig, (val) => {
		console.log(val)
		if (val && val.length) {
			let newArr = val.filter(ele => ele.TOTALTYPE == "sum")
			showText.value = newArr
		}
	}, {
		immediate: true
	})
</script>

<style lang="scss" scoped>
	.totalCom {

		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: 99;
		// width: 100%;
		background-color: #fff;
		padding:20rpx 30rpx;

		&-alone {
			display: flex;
			align-items: center;
			flex-wrap: wrap;


		}

		&-total {
			font-size: 26rpx;
			color: #171717;
		}

		&-redText {
			font-size: 30rpx;
			color: #DD1D1D;
			font-weight: 700;
		}
	}
</style>
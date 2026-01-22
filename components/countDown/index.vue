<template>
	<view class="timeout" v-if="show">
		<div class="name">距结束:</div>
		<div class="timeout-item" v-for="(item,index) in timeArr" :key="index">{{item}}</div>
	</view>
</template>

<script setup>
	import {
		ref,
		computed,
		watch
	} from "vue"
	const props = defineProps({
		time: String,
	})
	const show = ref(true)
	const timeArr = ref([])

	const timeCha = ref(0) // arr
	const subTime = ref(null) // 倒计时
	const endTime = computed(() => Date.parse(props.time))
	
	const countDownClearInterval = () => {
	  clearInterval(subTime.value);
	  subTime.value = null;
	  timeCha.value = 0;
	}
	watch(() => props.time, () => {
		countDownClearInterval()
		let newTime = Date.now();
		show.value = newTime < endTime.value
		if (!show.value) return
		timeCha.value = endTime.value - newTime
		timeArr.value = formatDuring(timeCha.value)
		subTime.value = setInterval(() => {
			timeCha.value -= 1000;
			if (timeCha.value < 0) {
				show.value = false
				return subTime.value = null
			}
			timeArr.value = formatDuring(timeCha.value)
		}, 1000)
	}, {
		immediate: true
	})

	function formatDuring(millisecond) {
		// var days = parseInt(millisecond / (1000 * 60 * 60 * 24));
		// // var hours = parseInt(millisecond / (1000 * 60 * 60));
		// var hours = parseInt(millisecond / (1000 * 60 * 60 * 60));
		// var minutes = parseInt((millisecond % (1000 * 60 * 60)) / (1000 * 60));
		// var seconds = parseInt((millisecond % (1000 * 60)) / 1000);
		var days = parseInt(millisecond / (1000 * 60 * 60 * 24));
		var hours = parseInt(millisecond / (1000 * 60 * 60) % 24);
		var minutes = parseInt((millisecond / (1000 * 60)) % 60);
		var seconds = parseInt((millisecond / 1000) % 60);

		let arr = []
		arr.push(checkT(days <= 0 ? '00' : days))
		arr.push(checkT(hours <= 0 ? '00' : hours))
		arr.push(checkT(minutes <= 0 ? '00' : minutes))
		arr.push(checkT(seconds))
		return arr
	}

	function checkT(val) {
		// return val < 10 ? '0' + val : val
		return val < 10 && val !== '00' ? '0' + val : val
	}
	
	
	defineExpose({ countDownClearInterval })
</script>

<style lang="scss" scoped>
	.timeout {
		padding: 10rpx 20rpx;
		// background: #f5f8ff;
		font-size: 24rpx;
		color: $primary;
		display: inline-flex;
		align-items: center;
		border-radius: 10rpx;

		.name {
			margin-right: 10rpx;
		}

		&-item {
			min-width: 38rpx;
			background: $primary;
			color: #fff;
			margin-right: 16rpx;
			text-align: center;
			padding: 2rpx 0;
			position: relative;

			&::after {
				content: ":";
				color: $primary;
				position: absolute;
				top: 50%;
				transform: translateY(-50%);
				right: -10rpx;
			}

			&:last-child {
				margin-right: 0;

				&::after {
					display: none;
				}
			}
		}
	}
</style>
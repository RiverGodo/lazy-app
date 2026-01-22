<template>
	<div class="upload-img">

		<view class="upload-btn" @click="chooseVideo">
			<u-icon name="plus" :size="50" color="#999"> </u-icon>
		</view>
	</div>
</template>

<script setup>
	import {
		ref,
		reactive,
		computed,
		watch
	} from "vue"
	import {
		uploadFileAll
	} from "@/common/util.js"

	const props = defineProps({
		modelValue: String,
		limit: {
			type: Number,
			default: 1
		},
		size: {
			type: Number,
			default: 5,
		},
		fileType: {
			type: Array,
			default: () => ["png", "jpg", "jpeg"],
		},
		data: {
			type: Object,
			default: {}
		}
	})
	const emit = defineEmits(['update:modelValue'])
	
	const videoSrc = ref('')
	function chooseVideo() {
		uni.chooseVideo({
			count: 1,
			sourceType: ['camera'],
			compressed: false,
			maxDuration: 20,
			success: function(res) {
				// console.log(res);
				self.videoSrc = res.tempFilePath;
				uploadFileAll(self.videoSrc, res => {
					console.log(111, res);
					if (res.includes('eror')) {
						videoSrc.value = ''
					} else {
						videoSrc.value  = res
					}
				})
			}
		});
	}
</script>
<style lang="scss" scoped>
	.upload-img {
		width: 150rpx;
		height: 150rpx;
		line-height: 150rpx;
		background-color: $uni-bg-color-grey;
		text-align: center;
		border-radius: 10rpx;
	}
</style>
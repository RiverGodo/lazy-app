<template>
	<view class="u-content">
		<view class="" v-html="detailData.CONTENT">
		</view>
	</view>
</template>

<script setup>
	import {
		nextTick
	} from 'vue'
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
	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
	const TYPEView = reactive({
		Type: "",
	})

	const loading = ref(false) //加载状态
	const detailData = ref({}) //富文本内容

	onLoad((p) => {
		TYPEView.Type = p.TYPE
		let tt = {
			3: '用户协议',
			4: '隐私协议',
			5: '关于我们',
			6: '厂内线路'
		}
		uni.setNavigationBarTitle({
			title: tt[TYPEView.Type]
		});

		search()
	})
	const search = () => {
		loading.value = true
		let Verify = "sys/notice/getDataByType"
		let data = {
			"VTYPE": TYPEView.Type
		}
		global.$axios(Verify, data, 'POST').then((res) => {
			loading.value = false
			detailData.value = res.RESULT
		});
	}
</script>

<style lang="scss" scoped>
	.u-content {
		margin-top: 10rpx;
		color: $u-content-color;
		font-size: 32rpx;
		line-height: 1.8;

		// 标签形式无效
		p {
			color: $u-tips-color;
		}

	}
</style>
<template>
	<view class="u-content">
		
		<view class="" v-html="detailData.CONTENT">
		</view>
	</view>
</template>

<script setup>
import { nextTick } from 'vue'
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
const imageViewer = reactive({
  visible: false,
  imageList: [],
  index: 0
})
const loading = ref(false)   //加载状态
const detailData = ref({})  //富文本内容
const search = () => {
  loading.value = true
  
  // let Verify = "/base/bdFactoryNotice/getFactoryNotice"
  let Verify = "sys/notice/getDataByType"
  let data = {
  	"VTYPE":"5"
  }
  global.$axios(Verify, data, 'POST').then((res) => {
  	console.log(res)
  			
  	loading.value = false
  	detailData.value = res.RESULT
  	// nextTick(() => {
  	//   extractImageUrls()
  	// })
  });
}
search()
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
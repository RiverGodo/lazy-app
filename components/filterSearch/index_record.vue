<template>
	<view class="filterSearch">
		<u-search :showAction="true" actionText="搜索"  :animation="true" bgColor="#FFFFFF" height="68" v-model="keyword"
			@change="$u.debounce(searchKeyword , 500)"
			:placeholder="placeholder"></u-search>
		<view class="filterSearch-right" @click="filtrateBtn" v-show="false">筛选</view>
	</view>
	<u-popup v-model="showFiltrate" mode="bottom">
		<view class="filtratePop">
			<view class="filtratePop-top">
				<Form ref="mFormRef" :config="showConfig" v-model="form" />
			</view>
			<view class="filtratePop-footer">
				<u-button type="primary" class="filtratePop-btn mr-20" @click="resetPopup">重置</u-button>
				<u-button type="primary" class="filtratePop-btn" @click="search">查询</u-button>
			</view>
		</view>
	</u-popup>

</template>

<script setup>
	import {
		onLoad,
		onShow
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance,
		onMounted,
	} from 'vue';

	import {
		getForm,
		getShowCol,
		getFormValue
	} from '@/common/form.js'

	import Form from "@/components/Form"

	import {
		mapState,
		mapActions
	} from 'pinia'
	import SendStore from '@/store/detail-ZLZH.js'
	const SendDetail = SendStore();

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	const emit = defineEmits(['search', 'resetPopup', 'keywordBlur'])
	const props = defineProps({
		// modelValue: Object,
		config: Array,
		// MODULEID: String,
		// PAGEID: String,
		detail: {
			type: String,
			default: "",
		},
		
		
		// MainData: {
		//   type: Object,
		//   default: {}
		// },
	})

	const showFiltrate = ref(false)
	const form = ref({})
	const keyword = ref('')
	const showConfig = ref([])
	onMounted(() => {
		showConfig.value = getShowCol(props.config)
	});

	const filtrateBtn = () => {
		showFiltrate.value = true
	}

	const resetPopup = () => {
		emit('resetPopup')
	}

	const search = (val) => {
		if(val.length > 1){
			emit('search', form.value)
		}
	}
	
	const searchKeyword = () => {
		emit('keywordBlur', keyword.value )
	}
	
</script>

<style scoped lang="scss">
	.filterSearch {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background-color: #F3F3F3;
		padding-top: 18rpx;

		&-right {
			margin-left: 26rpx;

			width: 147rpx;
			height: 68rpx;
			background: #FFFFFF;
			border: 1px solid #E1E1E1;
			border-radius: 17rpx;
			text-align: center;
			line-height: 68rpx;


			font-size: 24rpx;
			font-weight: 500;
			color: #307CFF;
		}

		.u-input {
			height: 68rpx;
		}

		.u-input--border {
			background: #FFFFFF;
			border: 1px solid #E1E1E1;
			border-radius: 17rpx;
		}

	}
</style>
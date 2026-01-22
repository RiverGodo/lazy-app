<template>
	<view class="areaUnCase">

		<!-- 	<scroll-view scroll-x="true">
			<view class="customChooser-radio">
				<view class="customChooser-radio-item" v-for="(item,index) in list"
					:class="{'active':newvalue == item[value]}" @click="clickRadio(item)">{{item[label]}}</view>
			</view>
		</scroll-view> -->
		<view class="disflex justify-sb mb-30">
			<!-- <u-button type="primary" size="mini" plain>确定</u-button> -->
			<view class="" @click="cancel">取消</view>
			<view class="color-blue" @click="confirm">确定</view>
		</view>
		<u-row>
			<u-col span="4">
				<scroll-view scroll-y="true" style="height: 600rpx;">
					<view>
						<view class="tabBlo" :class="item.value == province.value?'active':''"
							v-for="(item,index) in AreaData" :key="item.value" @click="clickArea(1,item,index)">
							{{item.label}}
						</view>
					</view>
				</scroll-view>
			</u-col>
			<u-col span="4" v-if="province.value">
				<scroll-view scroll-y="true" style="height: 600rpx;">
					<view>
						<view class="tabBlo" :class="item.value == city.value?'active':''"
							v-for="(item,index) in province.children" :key="item.value"
							@click="clickArea(2,item,index)">
							{{item.label}}
						</view>
					</view>
				</scroll-view>
			</u-col>
			<u-col span="4" v-if="city.value">
				<scroll-view scroll-y="true" style="height: 600rpx;">
					<view>
						<view class="tabBlo" :class="item.value == district.value?'active':''"
							v-for="(item,index) in city.children"
							:key="item.value" @click="clickArea(3,item,index)">
							{{item.label}}
						</view>
					</view>
				</scroll-view>
			</u-col>
		</u-row>



	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onTabItemTap,
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance,
	} from 'vue';

	import {
		mapState,
		mapActions
	} from 'pinia'

	import AreaData from "@/common/areadata"


	// import SendStore from '@/store/detail-ZLZH.js'
	// const SendDetail = SendStore();

	const emit = defineEmits(['cancel','confirm'])

	// const props = defineProps({
	// 	// 配置
	// 	// tableCFG: {
	// 	// 	type: Object,
	// 	// 	default: undefined,
	// 	// },
	// 	list: {
	// 		type: Array,
	// 		default: [],
	// 	},
	// 	label: {
	// 		type: String,
	// 		default: 'label',
	// 	},
	// 	value: {
	// 		type: String,
	// 		default: 'value',
	// 	},
	// 	defaultValue: {
	// 		type: String,
	// 		default: '',
	// 	}
	// });

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	// const newvalue = ref(null)
	// onLoad(() => {

	// })

	// /** 监听 配置 */
	// watch(() => props.defaultValue, () => {
	// 	newvalue.value = props.defaultValue
	// }, {
	// 	immediate: true,
	// });
	// const clickRadio = (item) => {
	// 	newvalue.value = item[props.value]
	// 	emit('change', newvalue.value)

	// }

	const province = ref({})
	const city = ref({})
	const district = ref({})

	const clickArea = (e, item, index) => {
		switch (e) {
			case 1: // 
				province.value = {
					index: index,
					...item
				}
				break;
			case 2:
				if (city.value.value == item.value) {
					city.value = {}
					district.value = {}
				} else {
					city.value = {
						index: index,
						...item
					}
				}

				break;
			case 3:
				if (district.value.value == item.value) {
					district.value = {}
				} else {
					district.value = {
						index: index,
						...item
					}
				}

				break;
		}

	}
	
	
	const cancel=()=>{
		emit("cancel")
	}
	const confirm=()=>{
		emit("confirm",province.value,city.value,district.value)
	}
</script>

<style scoped lang="scss">
	.areaUnCase {
		padding: 20rpx;

		.tabBlo {
			padding: 10rpx 0;

			&.active {
				color: #2979ff;
				font-weight: bold;
			}
		}
	}
</style>
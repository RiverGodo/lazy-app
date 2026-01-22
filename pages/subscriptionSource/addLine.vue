<template>
	<view class="addLine content">
		<view class="content-item">
			<view class="disflex justify-sb">
				<view class="addLine-left">
					<view class="disflex">
						<view class="addLine-dot"></view>

							<!-- <uni-data-picker :localdata="AreaData" popup-title="选择省市" v-model="startVal.county"
							@change="val=>selectChange(val,'start')" class="addLine-text" @nodeclick="onnodeclick"
							:map="{text:'label', value:'value',children:'children'}">
						</uni-data-picker> -->

						<view class="w100">
							<view class="addLine-text" @click="clickArea('startVal')" v-if="!startVal.provinceName">请选择</view>
							<!-- <view v-else @click="clickArea(Ci)">{{startVal.county}}</view> -->
							<view class="addLine-text" v-else @click="clickArea('startVal')">{{startVal.provinceName}}{{startVal.cityName}}{{startVal.countyName}}</view>
						</view>

					</view>
					<view class="transverseLine mt-20 mb-20"></view>
					<view class="disflex">
						<view class="addLine-dot addLine-dot1"></view>
						<!-- <uni-data-picker :localdata="AreaData" popup-title="选择省市" v-model="endVal.county"
							@change="val=>selectChange(val,'end')" class="addLine-text" @nodeclick="onnodeclick"
							:map="{text:'label', value:'value',children:'children'}">
						</uni-data-picker> -->

						<view class="w100">
							<view class="addLine-text" @click="clickArea('endVal')" v-if="!endVal.provinceName">请选择</view>
							<!-- <view class="addLine-text" v-else @click="clickArea(Ci)">{{endVal.county}}</view> -->
							<view class="addLine-text" v-else @click="clickArea('endVal')">{{endVal.provinceName}}{{endVal.cityName}}{{endVal.countyName}}</view>
						</view>

					</view>
				</view>
				<view>
					<image src="/static/subscriptionSource/line.png" mode="" class="addLine-image" @click="exchange">
					</image>
				</view>
			</view>

		</view>
	</view>
	<view class="addLine-footer" @click="confirmAdd">提交</view>
	<u-popup v-model="AreaUnCascPop" mode="bottom" :mask-close-able="false">
		<AreaUnCasc @cancel="cancelArea" @confirm="confirmArea" />
	</u-popup>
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
		getCurrentInstance
	} from 'vue';
	import AreaData from "@/common/areadata"
	import AreaUnCasc from "@/components/areaUnCasc/index.vue"
	// import {
	// 	getForm,
	// 	getShowCol,
	// 	getFormValue
	// } from '@/common/form.js'

	// import {
	// 	mapState,
	// 	mapActions
	// } from 'pinia'
	import subscriptionSourceStore from '@/store/subscriptionSource.js'
	const editLine = computed(() => subscriptionSourceStore().editLine);

	import useUserStore from '@/store/user.js'

	const userStore = computed(() => useUserStore().userInfo)


	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	const pageFlag = ref(null)
	onLoad((p) => {
		pageFlag.value = p.flag

		console.log(p)

		startVal.value.county = editLine.value.SENDAREACODE
		endVal.value.county = editLine.value.RECVAREACODE

		startVal.value = {
			county: editLine.value.SENDAREACODE,
			provinceName: editLine.value.SENDAREASHENG,
			cityName: editLine.value.SENDAREASHI,
			countyName: editLine.value.SENDAREAQU,

		}

		endVal.value = {
			county: editLine.value.RECVAREACODE,
			provinceName: editLine.value.RECVAREASHENG,
			cityName: editLine.value.RECVAREASHI,
			countyName: editLine.value.RECVAREAQU,

		}
		if(pageFlag.value == 'edit'){
			uni.setNavigationBarTitle({
				title: '编辑订阅路线'
			});
		}else{
			uni.setNavigationBarTitle({
				title: '添加订阅路线'
			});
		}
			

	})


	const AreaUnCascPop = ref(false)
	const areaCi = ref({})
	const clickArea = (ci) => {
		areaCi.value = JSON.parse(JSON.stringify(ci))
		AreaUnCascPop.value = true

	}
	const confirmArea = (province, city, county) => {
		console.log(province, city, county)
		console.log(province.value)
		if (areaCi.value == 'startVal') {

			let areaData = {
				// data: `${province.value},${city.value},${county.value}`,
				data: `${province.value}${city?.value?','+city.value:''}${county?.value?','+county.value:''}`,
				// dataName: `${province.label},${city.label},${county.label}`,
				start: `${province.label}${city?.label?','+city.label:''}${county?.label?','+county.label:''}`,
				province: province.value,
				provinceName: province.label,
				city: city.value,
				cityName: city.label,
				county: county.value,
				countyName: county.label,
				// start: `${province.label},${city.label || ''},${county.label || ''}`
				start: `${province.label}${city?.label?','+city.label:''}${county?.label?','+county.label:''}`
			}
			startVal.value = areaData
			console.log(startVal.value)
		} else if (areaCi.value == 'endVal') {
			let areaData = {
				// data: `${province.value},${city.value},${county.value}`,
				data: `${province.value}${city?.value?','+city.value:''}${county?.value?','+county.value:''}`,
				// dataName: `${province.label},${city.label},${county.label}`,
				dataName: `${province.label}${city?.label?','+city.label:''}${county?.label?','+county.label:''}`,
				province: province.value,
				provinceName: province.label,
				city: city.value,
				cityName: city.label,
				county: county.value,
				countyName: county.label,
				end: `${province.label}${city?.label?','+city.label:''}${county?.label?','+county.label:''}`
			}
			endVal.value = areaData
			console.log(endVal.value)
		}
		areaCi.value = {}
		AreaUnCascPop.value = false
	}
	const cancelArea = () => {
		AreaUnCascPop.value = false
	}

	const startVal = ref({})
	const endVal = ref({})
	const selectChange = (val, flag) => {
		console.log(val)
		if (val != "" & val != null && val.detail.value.length > 0) {
			let [province, city, county] = val.detail.value;
			let areaData = {
				data: `${province.value},${city.value},${county.value}`,
				dataName: `${province.text},${city.text},${county.text}`,
				province: province.value,
				provinceName: province.text,
				city: city.value,
				cityName: city.text,
				county: county.value,
				countyName: county.text
			}
			console.log(startVal.value)
			console.log(endVal.value)
			switch (flag) {

				case 'start':
					startVal.value = areaData
					break;
				case 'end':
					endVal.value = areaData
					break;
			}
		}
	}

	const exchange = () => {
		let newData = JSON.parse(JSON.stringify(startVal.value))

		startVal.value = JSON.parse(JSON.stringify(endVal.value))

		endVal.value = JSON.parse(JSON.stringify(newData))

	}

	const onnodeclick = e => {

	}
	const confirmAdd = () => {
		
		console.log(startVal.value)
		console.log(endVal.value)
		
		if (!startVal.value.provinceName) return uni.showToast({
			title: '请选择起点～',
			icon: 'none'
		})
		if (!endVal.value.provinceName) return uni.showToast({
			title: '请选择终点～',
			icon: 'none'
		})
		
		console.log(startVal.value)

		const data = {
			BILLNO: editLine.value.BILLNO,

	
			SENDAREACODE: startVal.value.county || startVal.value.city || startVal.value.province,
			SENDAREASHENG: startVal.value.provinceName,
			SENDAREASHI: startVal.value.cityName,
			SENDAREAQU: startVal.value.countyName,

			// RECVAREACODE: endVal.value.county,
			RECVAREACODE: endVal.value.county || endVal.value.city || endVal.value.province,
			RECVAREASHENG: endVal.value.provinceName,
			RECVAREASHI: endVal.value.cityName,
			RECVAREAQU: endVal.value.countyName,
			VTYPE: userStore.value.USERTYPE,
			TEL: userStore.value.MOBILE,
		}
		
		const url = pageFlag.value == 'edit' ? '/oms/app/subscriptionLine/update' : '/oms/app/subscriptionLine/add'
		global.$axios(url, data, 'POST').then(res => {
			global.$_showToast('保存成功')
			uni.navigateBack({
				delta: 1
			});
			uni.$emit('reloads')

			startVal.value = {}
			endVal.value = {}


		}).catch(err => {

		})


	}
</script>

<style lang="scss" scoped>
	.addLine {
		padding-top: 15rpx;

		.content-item {
			padding: 40rpx 60rpx;
		}

		&-dot {
			width: 10rpx;
			height: 10rpx;
			background: #226AFA;
			border-radius: 50%;
		}

		&-dot1 {

			background: #25B150;
		}


		&-image {
			width: 34rpx;
			height: 40rpx;
		}

		&-left {
			width: 90%;
		}

		&-text {
			font-size: 26rpx;
			font-weight: 500;
			color: #000000;
			margin: 0 20rpx;
		}

		&-footer {
			background-color: #307CFF;
			height: 98rpx;
			font-size: 28rpx;
			font-weight: 500;
			color: #FFFFFF;
			line-height: 98rpx;
			text-align: center;
			position: fixed;
			bottom: 0;
			left: 0;
			right: 0;
		}

		:deep(.input-value-border) {
			border: none;
		}
	}
</style>
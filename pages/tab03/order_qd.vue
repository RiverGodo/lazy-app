<template>
	<view class="pages">
		<view class="map-wrap">
			<map style="width: 100%; height:40vh;" v-show="ShowMap" :scale="13" :latitude="latitude"
				:longitude="longitude" :circles="circles" :markers="covers">
			</map>
		</view>
		<view class="map-bottom bg-white">
			<view class="place-wrap">

				<view class="title">
					<view class="place-wrap-title">
						我的位置 <text v-if="msg"> ({{msg}}) </text>
					</view>
					<text class="map-btn" @click="getLocation">
						<u-icon name="map" size="30" color="#1864f8" class="map-icon"></u-icon>
						重新定位</text>
				</view>


				<view class="place-desc" v-if="address">
					{{ address.province}}{{ address.city }}{{ address.district }}{{address.street}}{{ address.streetNum }}
					{{address.poiName}}附近
				</view>
			</view>





			<button type="primary" @click="ShowTIME" :disabled="isQD" style="margin-top: 20rpx;"> 签到 </button>
		</view>


	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onPullDownRefresh,
		onReachBottom
	} from '@dcloudio/uni-app'

	import {
		ref,
		computed,
		getCurrentInstance
	} from 'vue';

	
	onLoad((options) => {
		console.log('options', options)
		queryId.value = options.BILLNO
		queryUrl.value = options.url
		getLocation()
	})


	const address = ref({})
	const latitude = ref('39.90')
	const longitude = ref('116.39')
	const title = ref('map')
	const covers = ref([])
	const circles = ref([])
	const msg = ref('未获取到位置')
	const isQD = ref(false)
	const ShowMap = ref(true)
	const queryUrl = ref('')
	const queryId = ref('')

	const getLocation = () => {
		console.log('getLocation----')
		uni.getLocation({
			type: "gcj02",
			geocode: true, // 是否解析地址信息
			success: res => {
				address.value = res.address
				latitude.value = res.latitude
				longitude.value = res.longitude
				msg.value = res.address.province + res.address.city + res.address.district + res.address
					.poiName
				console.log("address:", address.value)
			},
			fail: (err) => {
				console.log("address:", "-----" , err )
				msg.value = '未获取到定位信息'
			},
		});
	}



	const ShowTIME = () => {
		
		let data = {
			BILLNO: queryId.value,
			NODE: "20",
			COORDINATE: longitude.value + "," + latitude.value
		}
		console.log("address:", data )
		let url = "/tms/tmsTransport/execution"
		global.$axios(url, data, 'POST').then(res => {
			uni.hideLoading()
			global.$_showToast('签到成功');
			setTimeout(() => {
				uni.$emit('reload')
				uni.navigateBack()
			}, 2000)

		}).catch(err => {})
	}


	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
</script>

<style lang="scss" scoped>
	.pages {
		// height: 100vh;
		// overflow: hidden;
	}

	.map-bottom {
		width: 100%;
		height: auto;
		padding: 20rpx;
		margin-top: 50rpx;
		box-sizing: border-box;
		position: relative;

		.place-wrap {
			border-bottom: 1rpx solid #f1f1f1;

			.place-wrap-title-wrap {
				justify-content: space-between;
			}

			.place-wrap-title {
				font-size: 34rpx;
				color: #2f2f2f;
				font-weight: bold;
				padding-bottom: 16rpx;

				text {
					font-size: 30rpx;
					color: red;
				}
			}

			.place-desc {
				padding-bottom: 16rpx;
			}
		}

		.map-btn {
			font-size: 20rpx;
			color: $primary;
			font-weight: 100;
			float: right;
		}

		.image-upload {
			display: flex;
			justify-content: space-between;
			padding: 16rpx 0;
			margin-bottom: 16rpx;
			border-bottom: 1rpx solid #f1f1f1;

			.image-upload-left {
				flex: 1;
				box-sizing: border-box;

				.image-upload-left-title {
					font-size: 34rpx;
					color: #2f2f2f;
					font-weight: bold;
					// padding-bottom: 16rpx;
				}
			}

			.image-upload-right {
				// width: 220rpx;
				display: flex;
				justify-content: flex-end;

				// background-color: red;
				.dicon {
					display: inline-block;
					text-align: center;
					width: 100rpx;
					height: 100rpx;
					line-height: 100rpx;
					color: #aaaaaa;
					font-size: 60rpx;
					border: 1rpx solid #f1f1f1;
				}

				image {
					width: 100rpx;
					height: 100rpx;
					margin-right: 8rpx;
				}
			}
		}

		.image-list {
			width: 100%;
			border-bottom: 1rpx solid #f1f1f1;
			margin-bottom: 20rpx;
			display: flex;

			.image-item {
				position: relative;

				.dicon {
					position: absolute;
					color: red;
					top: -16rpx;
					right: 22rpx;
				}

				image {
					width: 100rpx;
					height: 100rpx;
					margin-right: 36rpx;
				}
			}
		}
	}

	.title {}

	.time-list {
		position: relative;
		height: 60vh;
		left: 0;
		bottom: 0;
		padding: 30rpx;
		background: #fff;

		.uni-scroll-view-content {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
		}

		.hhhh {
			width: 100%;
			height: calc(100% - 40rpx);
			// overflow: auto;
		}

		.flex {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
		}

		.time-item {
			width: 32%;
			display: inline-block;
			text-align: center;
			padding: 10rpx 0;
			box-sizing: border-box;
			border: 2rpx solid $uni-text-color-grey;
		}
	}
</style>
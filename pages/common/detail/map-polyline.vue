<template>
	<view>
 
		<!--轨迹地图-->
		<view class="mapbox">
			<map class="mapstyle" :style="{height:phoneHeight+'px'}" :latitude="latitude" :scale="9"  :longitude="longitude"  :markers="markers" :polyline="polyline">
			</map>
		</view>
		<!--底部盒子-->
		<!-- <view class="bottomBox">
			<view class="oneTier">
				<view class="placeBox">
					<view class="twig">
						<view class="tag">起</view>
						<view class="taginfo">宁夏建材</view>
					</view>
					<view class="twig">
						<view class="tag">终</view>
						<view class="taginfo">太原易思</view>
					</view>
				</view>
			</view>
		</view> -->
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
	
	const queryUrl = ref('')
	const queryId = ref('')
	const polyline = ref([])
	
	const markers = ref([])
	

	const qdmarker = ref({
		id: "0",
		polylineId: "1",
		longitude: "",
		latitude: "",
		iconPath: "/static/qd.png",
		width: "400",
		height: "400",
		stationName: '1',
		customCallout: {
			anchorY: "0",
			anchorX: "0",
			display: 'ALWAYS',
		}
	})
	const zdmarker = ref({
		id: "1",
		polylineId: "2",
		longitude: "",
		latitude: "",
		iconPath: "/static/zd.png",
		width: "400",
		height: "400",
		stationName: '1',
		customCallout: {
			anchorY: "0",
			anchorX: "0",
			display: 'ALWAYS',
		}
	})

	const polylineinit = ref({
		name: "11",
		arrowLine: true,
		color: '#f93a4a',
		width: 8,
		id: 1,
		points:[]
	})
	const url = ref("")
	const content = ref("")
	const name = ref("file")
	const FormValue = ref({})
	const formData = ref({
		BILLFROM: "0"
	})
	const phoneHeight = ref(0);
	// https://blog.csdn.net/RemindingMe/article/details/130105961
	// const markers = ref([])
	
	onLoad((options) => {
		console.log(999, options);
		queryId.value = options.BILLNO
		queryUrl.value = options.url
		
		uni.getSystemInfo({
			success(res) {
				phoneHeight.value = res.windowHeight
				console.log(' windowHeight ' , res);
			}
		});
		
		getDetail()
	})
	
	const latitude = ref('')
	const longitude = ref('')
	const getDetail = () => {
		
		let data = {
			BILLNO:  queryId.value   // 
		}
		// console.log(queryUrl.value,data,BILLNO)
		
		let URL = 'tms/tmsTransportPoints/getDetail';
		data.MODULEID = "MU230811295013"
		data.PAGEID = "PG230823695527"
		console.log(data,URL)
		global.$axios(URL, data, 'POST',true).then(res => {
			uni.hideLoading()
			console.log('pppp', res);
			if( !res.RESULT || !res.RESULT.LINEPOINTS.length ){
				global.$_showToast('未查询到轨迹')
			}
			let mapNew = JSON.parse(res.RESULT.LINEPOINTS)
			qdmarker.value.longitude = mapNew[0][0]
			qdmarker.value.latitude = mapNew[0][1]
			zdmarker.value.longitude = mapNew[mapNew.length-1][0]
			zdmarker.value.latitude = mapNew[mapNew.length-1][1]
			
			// midmarker.value.longitude = mapNew[mapNew.length/2][0]
			// midmarker.value.latitude = mapNew[mapNew.length/2][1]
			mapNew = mapNew.map(i=>{
				return {
					longitude: i[0] ,
					latitude : i[1]
				}
			})
			console.log('pppp', mapNew );
		
			polylineinit.value.points =  mapNew
			
			polyline.value = [JSON.parse(JSON.stringify(polylineinit.value)) ];
			markers.value  = [JSON.parse(JSON.stringify(qdmarker.value)),JSON.parse(JSON.stringify(zdmarker.value))];
			
			longitude.value = zdmarker.value.longitude
			latitude.value = zdmarker.value.latitude 
			
		}).catch(err=>{
			console.log(112 ,err);
		})
	}
	
</script>
 
<style lang="scss">
	page {
		background-color: white;
	}
	 
	.scroll-view_H {
		white-space: nowrap;
		width: 100%;
	}
	 
	.topbox {
		margin: 0px 0px 0px 6rpx;
		display: flex;
		align-items: center;
	}
	 
	.locusnum {
		padding: 14rpx 20rpx;
		margin: 4rpx 12rpx;
		text-align: center;
		font-size: 28rpx;
		color: #9b9b9b;
		border-radius: 10rpx;
		background-color: #f7f7f7;
	}
	 
	.selectlocusnum {
		padding: 14rpx 20rpx;
		margin: 4rpx 12rpx;
		text-align: center;
		font-size: 28rpx;
		color: white;
		border-radius: 10rpx;
		background-color: black;
	}
	 
	.mapbox {
		width: 750rpx;
		.mapstyle {
			width: 100%;
			height: 100%;
			position: relative;
		}
	}
	 
	
	 
	.map-floatA {
		width: 22%;
		position: absolute;
		bottom: 110rpx;
		left: 20rpx;
		background-color: #292929a6;
		color: white;
		font-size: 24rpx;
		padding: 10rpx 30rpx;
		border-radius: 10rpx;
		letter-spacing: 2rpx;
		text-align: center;
	}
	 
	.map-floatB {
		width: 22%;
		position: absolute;
		bottom: 40rpx;
		left: 20rpx;
		background-color: #292929a6;
		color: white;
		font-size: 24rpx;
		padding: 10rpx 30rpx;
		border-radius: 10rpx;
		letter-spacing: 2rpx;
		text-align: center;
	}
	 
	 
	.bottomBox {
		margin: 10rpx 20rpx;
	}
	 
	.oneTier {
		display: flex;
		justify-content: space-between;
	}
	 
	.twig {
		width: 96%;
		// margin-bottom: 20rpx;
		display: flex;
		justify-content: flex-start;
	}
	 
	 
	.tag {
		width: 10%;
		font-size: 14px;
		padding: 14rpx;
		color: white;
		text-align: center;
		background-color: #999999;
		border-top-left-radius: 10rpx;
		border-bottom-left-radius: 10rpx;
	}
	 
	.taginfo {
		width: 90%;
		font-size: 14px;
		padding: 14rpx 20rpx;
		text-align: left;
		color: #767676;
		background-color: #f7f7f7;
		border-top-right-radius: 10rpx;
		border-bottom-right-radius: 10rpx;
	}
	 
	.placeBox {
		width: 66%;
		height: 140rpx;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	 
	.rideBox {
		width: 34%;
		height: 134rpx;
		padding: 5rpx 20rpx;
		background-color: #f7f7f7;
		border-radius: 10rpx;
	}
	 
	.ride-mileage {
		font-size: 14px;
		color: #959595;
	}
	 
	.ride-text {
		margin-top: 10rpx;
	}
	 
	 
	
 
</style>
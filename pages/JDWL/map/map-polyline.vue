<template>
  <view>
    <!--轨迹地图-->
    <view class="mapbox">
      <map class="mapstyle" :latitude="latitude" :scale="9" :longitude="longitude" :markers="markers" :include-points="lineArr" :polyline="polyline">
      </map>
    </view>
    <!--底部盒子-->
    <view class="bottomBox">
      <div class="start">
        <view class="start-icon">装</view>
        <div class="address">{{StartAddress}}</div>
      </div>
      <div class="end">
        <view class="end-icon">卸</view>
        <div class="address">{{EndAddress}}</div>
      </div>
    </view>
  </view>
</template>
 
<script setup>
import { onLoad, onShow } from '@dcloudio/uni-app'
import { ref, reactive, computed, watch, getCurrentInstance } from 'vue';
import GPS from '@/common/gpsToAmap'

const {
  appContext: {
    config: {
      globalProperties: global
    }
  }
} = getCurrentInstance();

const queryId = ref('')
const polyline = ref([])

const StartAddress = ref("")
const EndAddress = ref("")

const markers = ref([])
const lineArr = ref([])
// 起点
const qdmarker = ref({
  id: "0",
  polylineId: "1",
  longitude: "",
  latitude: "",
  iconPath: "/static/qd.png",
  width: "40",
  height: "60",
  stationName: '1',
  customCallout: {
    anchorY: "0",
    anchorX: "0",
    display: 'ALWAYS',
  }
})
// 终点
const zdmarker = ref({
  id: "1",
  polylineId: "2",
  longitude: "",
  latitude: "",
  iconPath: "/static/zd.png",
  width: "40",
  height: "60",
  stationName: '1',
  customCallout: {
    anchorY: "0",
    anchorX: "0",
    display: 'ALWAYS',
  }
})

// 轨迹
const polylineinit = ref({
  id: 1,
  name: "轨迹",
  arrowLine: true,
  color: '#F93A4A',
  width: 7,
  points: []
})

const latitude = ref(' 39.90798')
const longitude = ref('116.397527')

const getDetail = () => {
  
  let data = {
    BILLNO: queryId.value,
  }
  let URL = '/tms/gps/getGPSList';
  global.$axios(URL, data, 'POST', true).then(res => {
    let arr = []
    if (res.RESULT) {
      StartAddress.value = res.RESULT.SENDADDRESS
      EndAddress.value = res.RESULT.RECVADDRESS
      let gps = res.RESULT.GPS
      gps.forEach(el => {
        let { lat, lon } = GPS.gcj_encrypt(Number(el.LAT), Number(el.LNG))
        arr.push({ longitude: lon, latitude: lat })
      })
      qdmarker.value.longitude = arr[0].longitude
      qdmarker.value.latitude = arr[0].latitude
      zdmarker.value.longitude = arr[arr.length - 1].longitude
      zdmarker.value.latitude = arr[arr.length - 1].latitude
      markers.value = [qdmarker.value, zdmarker.value];
      polylineinit.value.points = arr
      lineArr.value = arr
      polyline.value[0] = polylineinit.value
    }
  })
}

onLoad((params) => {
  queryId.value = params.BILLNO
  getDetail()
})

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
  margin: 10rpx 20rpx;
}

.mapstyle {
  width: 100%;
  height: 80vh;
  position: relative;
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
  width: 70rpx;
  font-size: 14px;
  padding: 14rpx;
  color: white;
  text-align: center;
  background-color: #999999;
  border-top-left-radius: 10rpx;
  border-bottom-left-radius: 10rpx;
  margin-bottom: 20rpx;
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
.start,
.end {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}
.start-icon {
  background-color: #56b291;
  color: #fff;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  font-size: 24rpx;
  box-shadow: 0rpx 0rpx 16rpx #56b291;
  margin: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.end-icon {
  background-color: #ee613b;
  color: #fff;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  font-size: 24rpx;
  box-shadow: 0rpx 0rpx 16rpx #ee613b;
  margin: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.address {
  width: calc(100% - 70rpx);
}
</style>
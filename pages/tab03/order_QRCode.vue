<template>
	<view class="qrcode-box">
		<view class="text-center title text-center">
			{{ result.CARSNAME_a ||  '' }}
		</view>
		<view class="">
			<view class="crile-wrap">
			</view>
			<view class="bg-white big-box position-r">
				<view class="big-box-top-show" />
				<view class="big-box-top" />
				<view class="text-center c-333 color333">
					{{msg}}
				</view>

				<view class="laInfo mt-20" v-if="showData.LINENAME">
					<view class="laInfo-Line">{{ showData.LINENAME }}</view>
					<view class="disflex mb-10 mt-10">
						<view class="laInfo-redDot"></view>
						<view class="">{{ showData.SENDCOMPANY }}</view>
					</view>
					<view class="disflex">
						<view class="laInfo-greenDot"></view>
						<view class="">{{ showData.RECVCOMPANY }}</view>
					</view>
					<view class="disflex mt-10">
						<u-tag v-if="showData.CARTYPEREQUIE" :text="showData.CARTYPEREQUIE" mode="light" />
						<u-tag class="ml-5" v-if="showData.MATERIALNAME" :text="showData.MATERIALNAME" mode="light" />
					</view>
				</view>



				<view class="img-center">
					<canvas canvas-id="qrcode" class="qrcode-wrap"
						:style="{width:windowWidth+'px',height:windowWidth+'px'}" />
				</view>
				<view class="img-bottom1 text-center">
					<text class="text-center tips1">{{Time}}秒后自动刷新</text>
				</view>
				<view class="img-bottom text-center">
					<text class="text-center tips">该码仅限本人使用，请勿泄露!</text>
				</view>
				<view class="text-center reshef" @click="resetTime">点击手动刷新</view>
				<view class="data-list">
				</view>

			</view>

		</view>

		<view class="big-qrcode" :class="bigQrcode?'show-gig' :'hide-big' " @click="bigQrcode =false">
			<view class="position-r big-wrap">
				<canvas canvas-id="qrcodebig" class="qrcode-wrap-big"
					:style="{width:bigQrcode?'354px':'0',height:bigQrcode?'354px':'0',margin:'0 auto'}" />
			</view>
		</view>

	</view>
</template>

<script setup>
	import uQRCode from "@/common/uqrcode"
	import {
		onLoad,
		onShow,
		onHide,
		onUnload,
		onPullDownRefresh,
		onReachBottom
	} from '@dcloudio/uni-app'
	import {
		getMyMenu,
		getUrlParams
	} from '@/common'
	import {
		ref,
		computed,
		getCurrentInstance

	} from 'vue';
	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();



	const msg = ref('运输业务凭证')
	const Time = ref('0')
	const windowWidth = ref('270')
	const result = ref({})
	const disabledRes = ref(true)
	const List = ref([])
	const item = ref({})
	const code = ref('')
	const queryUrl = ref('')
	const queryId = ref('')
	const intervalTime = ref("60")
	// const interval = ref({})
	const interval = ref()

	onLoad((options) => {
		console.log("-----------")
		console.log('options', options)
		queryId.value = options.BILLNO
		queryUrl.value = options.url
		Time.value = intervalTime.value;
		if (interval) {
			clearInterval(interval.value)
			interval.value = null;
		}
		getNews()
		//getCode();
	})



	onHide(() => {
		console.log('onHideonHideonHideonHideonHideonHideonHideonHideonHideonHideonHide')
		// clearTimeout(interval.value);
		clearInterval(interval.value);
		interval.value = null;

	})
	onUnload(() => {
		// clearTimeout(interval.value);
		clearInterval(interval.value)
		interval.value = null;


	})

	const showData = ref({})
	const getNews = () => {
		
		let data = {
			BILLNO: queryId.value,
			TYPE: getUrlParams(queryUrl.value).type == "" ? 2 : getUrlParams(queryUrl.value).type
		}
		let url = queryUrl.value.split('?')[0]
		global.$axios(url, data, 'POST').then(res => {
			showData.value = res.RESULT
			console.log(showData)
			code.value = res.RESULT.DATA;
			intervalTime.value = res.RESULT.TIMSE;
			Time.value = intervalTime.value
			uQRCode.make({
				// console.log("res: ", res.result)
				canvasId: 'qrcode',
				componentInstance: this,
				text: code.value,
				size: windowWidth.value,
				margin: 10,
				backgroundColor: '#ffffff',
				foregroundColor: '#000000',
				fileType: 'jpg',
				correctLevel: uQRCode.errorCorrectLevel.H
			})
			getCode();
		}).catch(err => {
			disabledRes.value = false
			clearInterval(interval.value)
			interval.value = null;

		})

	}


	const getCode = () => {
		interval.value = setInterval(() => {
			Time.value = --Time.value;
			console.log("Time", Time.value)

			if (Time.value <= 0) {
				resetTime();
			}
		}, 1000)

	}


	const resetTime = () => {
		if (!disabledRes.value) {
			uni.showToast({
				title: '您刷新的太频繁啦！',
				duration: 2000,
				position: 'bottom'
			});
			return;
		}
		disabledRes.value = false
		clearInterval(interval.value)
		getNews()
		setTimeout(e => {
			disabledRes.value = true
		}, 1000 * 3)
	}
</script>

<style lang="scss">
	page {
		background-color: #1677FF;
		color: #FFFFFF !important;
	}

	.qrcode-box {
		// flex-direction: column;
		// align-items: center;
		// margin-top: 50rpx;
		margin-top: 20rpx;
		width: 100%;
		box-sizing: border-box;
		padding: 0 5%;

		.crile-wrap {
			width: 100%;
			height: 50rpx;
			border: 6rpx solid #add4fe;
			border-radius: 25rpx;
		}

		.big-box {
			margin: 0 5%;
			box-sizing: border-box;

			.big-box-top-show {
				height: 70rpx;
				// height: 35rpx;
				margin-top: -30rpx;
				box-shadow: 0 30rpx 20rpx -16rpx #add4fe inset;
			}

			.big-box-top {
				height: 60rpx;
				// height: 30rpx;
				width: 100%;
				border-top: 1rpx dashed #F1F1F1;
				position: relative;

				&::after {
					content: "";
					display: inline-block;
					width: 40rpx;
					height: 40rpx;
					border-radius: 20rpx;
					background-color: #1677FF;
					position: absolute;
					right: -25rpx;
					top: -25rpx;
				}

				&::before {
					content: "";
					display: inline-block;
					width: 40rpx;
					height: 40rpx;
					border-radius: 20rpx;
					background-color: #1677FF;
					position: absolute;
					left: -25rpx;
					top: -25rpx;
				}

			}

			.img-center {
				display: flex;
				justify-content: center;
				margin-top: 20rpx;
			}


			.img-bottom1 {
				padding: 10rpx;
				position: relative;
				margin: 10rpx;

				.onema-box {
					display: inline-block;
					height: 10rpx;
					line-height: 10rpx;
					box-sizing: border-box;
					border-radius: 10rpx 0 0 10rpx;
					color: #FFFFFF;
					background-color: #1677FF;
					// position: absolute;
				}

				.rightJ {
					display: inline-block;
					z-index: 10;
					margin-left: -.5rpx;
					width: 0;
					height: 0;
					border-width: 10rpx;
					border-style: solid;
					border-color: transparent transparent transparent #1677FF;
				}

				.tips {
					color: #888888;
					font-size: 26rpx;
					position: relative;
					left: -20rpx;
					top: 20RPX;
				}


				.tips1 {
					color: #888888;
					font-size: 20rpx;
					position: relative;
					top: 10RPX;
				}

			}

			.img-bottom {
				// padding: 20rpx;
				position: relative;
				margin: 30rpx;

				.onema-box {
					display: inline-block;
					height: 40rpx;
					line-height: 40rpx;
					box-sizing: border-box;
					border-radius: 10rpx 0 0 10rpx;
					color: #FFFFFF;
					background-color: #1677FF;
					// position: absolute;
				}

				.rightJ {
					display: inline-block;
					z-index: 10;
					margin-left: -.5rpx;
					width: 0;
					height: 0;
					border-width: 20rpx;
					border-style: solid;
					border-color: transparent transparent transparent #1677FF;
				}

				.tips {
					color: #888888;
					font-size: 26rpx;
					position: relative;
					left: -20rpx;
					top: 20RPX;
				}


				.tips1 {
					color: #888888;
					font-size: 20rpx;
					position: relative;
					top: 10RPX;
				}

			}

		}

		.title {
			// padding: 40rpx 0;
			padding: 10rpx 0;
			font-size: 30rpx;
			font-weight: 600;
			color: #FFFFFF !important;
		}

		.qrcode-wrap {
			display: flex;
			align-items: center;
		}

		.reshef {
			color: #1677FF;
		}

		.data-list {
			border-top: 2rpx dashed #F1F1F1;
			margin: 20rpx;
			padding: 20rpx 0;

			.data-list-row {
				display: flex;
				align-items: center;
				padding: 10rpx 0;

				.data-list-row-label {
					width: 30%;
				}
			}


		}

	}

	.show-gig {
		z-index: 100 !important;
		opacity: 1;
		display: block;
	}

	.hide-big {
		z-index: -100 !important;
		opacity: 0;
		display: none;
	}

	.big-qrcode {
		position: fixed;
		top: 0;
		left: 0;
		width: 100vw;
		height: 100vh;
		z-index: -10;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: #FFFFFF;

		.big-wrap {
			width: 100%;
			margin: 0 auto;
		}

	}

	.text-center {
		text-align: center;
	}

	.text-sm {
		font-size: 28rpx;
	}


	.laInfo {
		color: #333 !important;
padding-left: 20rpx;
		&-Line {
			font-weight: bold;
			text-align: center;
		}

		&-redDot {
			width: 15rpx;
			height: 15rpx;
			border-radius: 50%;
			background-color: #F53F0E;
			margin-right: 15rpx;
		}

		&-greenDot {
			width: 15rpx;
			height: 15rpx;
			border-radius: 50%;
			background-color: #3EB375;
			margin-right: 15rpx;
		}
	}

	.color333 {
		color: #333 !important;
	}
</style>
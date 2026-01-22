<template>
	

	<!-- 可拖动 -->
	<movable-area class="movableArea" @click.stop="add()">
		<movable-view class="movableView1" direction="all" :x="x" :y="y" @change="onChange">
			<view> 添加</view>
			
		</movable-view>
	</movable-area>
</template>

<script>
	export default {
		data() {
			return {
				x: 1000,
				y: 1000,
				vheight: 0,
				vwidth: 0,
			}
		},

		onReady() {
			// 计算屏幕剩余高度  填补剩余高度
   let _this = this;
			uni.getSystemInfo({
				success(res) {
					 _this.y = res.windowHeight-90;
					 _this.x = res.windowWidth-90;
					console.log( _this.x);
					console.log( _this.y);
				}
			});
		},



		methods: {


add(){
  this.$emit('moreBtn',"111") //(父组件中触发的事件名，要传的变量名)	
},

			onChange: function(e) {
				
				// console.log("X--",e.detail.x)
				// console.log("Y--",e.detail.y)
			},
			onScale: function(e) {
				this.old.scale = e.detail.scale
			},

		}
	}
</script>

<style lang="scss">
	/* movable-view {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 120rpx;
		width: 120rpx;
		margin: auto;
		border-radius: 50%;
		background-color: #007AFF;
		color: #fff;
	}

	movable-area {
		height: 100vh;
		width: 100vw;	
	}
 */


	.movableArea {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 999;

		.movableView1 {
			pointer-events: auto;
			height: 120rpx;
			width: 120rpx;
			border-radius: 50%;
			background-color: #007AFF;

			display: flex;
			align-items: center;
			justify-content: center;

			image {
				width: 100%;
				height: 100%;
			}


			.contact {
				width: 50px;
				height: 50px;
				overflow: hidden;
				position: absolute;
				left: 0px;
				top: 0px;
				border-radius: 100%;
				opacity: 0;
			}
		}

	}
</style>

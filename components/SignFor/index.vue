<template>
  <div class="signfor">
    <canvas canvas-id="canvas" class="writeCanvas" disable-scroll="true" @touchstart="touchStart" @touchmove="touchMove" @touchend="touchEnd" />
    <div class="flex btn">
      <u-button @click="clear">清空</u-button>
      <u-button type="primary" @click="saveCanvas">保存</u-button>
    </div>
  </div>
</template>

<script setup>
import { onLoad, onReady, onPullDownRefresh, onReachBottom, onPageScroll } from "@dcloudio/uni-app"
import { ref, reactive, computed, onMounted } from "vue"
import { UploadApi } from "@/api/common"

const emit = defineEmits(["change"])

const ctx = ref(null)
const isButtonDown = ref(false)
const points = ref([])
const isSigned = ref(false)
const imgPath = ref("")

const init = () => {
  ctx.value = uni.createCanvasContext('canvas')
  // 设置画笔样式
  ctx.value.lineWidth = 4
  ctx.value.lineCap = 'round'
  ctx.value.lineJoin = 'round'
}

// 触摸开始，获取到起点
function touchStart(e) {
  let startPoint = { X: e.changedTouches[0].x, Y: e.changedTouches[0].y }
  points.value.push(startPoint) // 把起点存起来
  ctx.value.beginPath() // 每次触摸开始，开启新的路径
  isButtonDown.value = true
}

// 触摸移动，获取到路径点
function touchMove(e) {
  if (isButtonDown.value) {
    let movePoint = { X: e.changedTouches[0].x, Y: e.changedTouches[0].y }
    points.value.push(movePoint) // 存点
    let len = points.value.length
    if (len >= 2) {
      draw() // 绘制路径
    }
  }
}

// 触摸结束，将未绘制的点清空防止对后续路径产生干扰
function touchEnd() {
  points.value = []
  isButtonDown.value = false
}

// 绘画
function draw() {
  let point1 = points.value[0]
  let point2 = points.value[1]
  points.value.shift()
  ctx.value.moveTo(point1.X, point1.Y)
  ctx.value.lineTo(point2.X, point2.Y)
  ctx.value.stroke()
  ctx.value.draw(true)
  isSigned.value = true
}

/** 清除 */
function clear() {
  ctx.value.clearRect(0, 0, 1000, 1000)
  ctx.value.draw(true)
  isSigned.value = false
}

// 保存图片
function saveCanvas() {
  uni.showLoading({
    title: '保存中...',
  })

  // ctx.value.fillText("请在灰色区域内完成签名", 50, 28)

  uni.canvasToTempFilePath({
    canvasId: 'canvas',
    success: (res) => {
      let path = res.tempFilePath
      console.log("🚀 ~ file: index.vue:89 ~ saveCanvas ~ path:", path)
      imgPath.value = path
      uni.uploadFile({
        url: getApp().globalData.BaseURL + "/eos-api" + UploadApi,
        filePath: imgPath.value,
        name: "file",
        formData: {
          BILLFROM: "1"
        },
        header: { Authorization: "Bearer " + getApp().globalData.Token },
        success: uploadFileRes => {
          let data = JSON.parse(uploadFileRes.data)
          console.log("🚀 ~ file: index.vue:99 ~ saveCanvas ~ uploadFileRes:", uploadFileRes.data)
          emit("change", resetFileName(data.RESULT.FILEPATH));
        }
      });
    }
  })
}

function resetFileName(url) {
  return url.substr(0, 4) == 'http' || url.charAt(0) == '/' ? url : `/${url}`
}

onMounted(() => {
  init()
})
</script>
<style lang="scss" scoped>
.signfor {
  width: 100vw;
  background: #fff;
  overflow: hidden;

  .writeCanvas {
    width: 100%;
    height: 50vh;
  }
  .flex {
    display: flex;
    align-items: center;
    padding: 20rpx;
  }
  .btn {
    font-size: 28rpx;
    color: #fff;
    text-align: center;

    .clearBtn {
      margin-right: 32rpx;
      border-radius: 8rpx;
    }

    .saveBtn {
      border-radius: 8rpx;
    }

    .clearBtn,
    .saveBtn {
      padding: 10rpx 20rpx;
    }
  }
}
</style>
<template>
  <div class="preview">
    <template v-if="realSrcList.length">
      <u-image class="preview-item" v-for="(i,index) in realSrcList" :key="index" :src="`${i}`" @click="watchImg(index)" @error="errImg" :width="width" :height="height" lazy-load></u-image>
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from "vue"
const props = defineProps({
  src: String,
  width: {
    type: [Number, String],
    default: "120rpx"
  },
  height: {
    type: [Number, String],
    default: "120rpx"
  }
})

const realSrcList = computed(() => {
  if (!props.src) {
    return []
  }
  let real_src_list = props.src.split(",");
  let srcList = [];
  real_src_list.forEach(item => {
    if (!item.includes("http")) return srcList.push(getApp().globalData.BaseURL + item);
    return srcList.push(item);
  });
  return srcList;
});

const watchImg = (index) => {
  uni.previewImage({
    current: index,
    urls: realSrcList.value
  })
}
const errImg = e => {
  console.log(e);
}

</script>
<style lang="scss" scoped>
.preview {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  &-item {
    padding: 6rpx;
  }
}
</style>
<template>
  <div class="upload-img">
    <u-upload ref="uploadRef" :action="uploadApi" width="120rpx" height="120rpx" :file-list="imgList" :max-count="limit" :multiple="false" show-upload-list :header="headers" :form-data="upData" :max-size="maxSize" :limitType="fileType" @on-success="handleUploadSuccess" @on-remove="removeImg"></u-upload>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue"
import { UploadApi } from "@/api/common"

const props = defineProps({
  modelValue: String,
  limit: {
    type: Number,
    default: 1
  },
  size: {
    type: Number,
    default: 5,
  },
  fileType: {
    type: Array,
    default: () => ["png", "jpg", "jpeg"],
  },
  data: {
    type: Object,
    default: {}
  }
})

console.log(props.data)

const emit = defineEmits(['update:modelValue'])
const uploadRef = ref(null)

const maxSize = computed(() => props.size * 1024 * 1024)
const imgList = ref([])
const initList = () => {
  if (props.modelValue) {
    uploadRef.value && uploadRef.value.clear()
    newList.value = []
    const fileList = Array.isArray(props.modelValue) ? props.modelValue : props.modelValue.split(",");
    imgList.value = fileList.map(item => {
      if (typeof item === "string") item = {
        url: item.includes("http") ? item : getApp().globalData.BaseURL + item, // 展示数据
        _url: item // 原数据
      };
      return item;
    })
  } else {
    imgList.value = []
  }
}


const uploadApi = getApp().globalData.BaseURL + "/eos-api" + UploadApi
const headers = ref({
  Authorization: "Bearer " + getApp().globalData.Token
});
const upData = ref({
  ...props.data,
  BILLFROM: "1"
})
const newList = ref([])

const handleUploadSuccess = (res, index, lists, name) => {
  if (!res.SUCCESS) {
    uploadRef.value.remove(imgList.value.length)
    return uni.showToast({
      title: '上传失败',
      icon: 'none',
    })
  } else {
    newList.value.push({
      url: resetFileName(res.RESULT.FILEPATH),
      _url: resetFileName(res.RESULT.FILEPATH)
    })
    let list = uploadRef.value.fileList
    list.splice(index, 1)
    let allList = [...list, ...newList.value]
    emit("update:modelValue", allList.map(el => el._url).join(","))
  }
}
const removeImg = (index) => {
  let list = uploadRef.value.fileList
  list.splice(index, 1)
  let allList = list.map(item => {
    if (item.url.includes("blob:")) return {
      url: resetFileName(item.response.RESULT.FILEPATH)
    }
    return {
      url: item._url
    }
  });
  emit("update:modelValue", allList.map(el => el.url).join(","))
}

function resetFileName(url) {
  return url.includes('http') ? url : `/${url}`
}

watch(() => props.modelValue, val => {
	// console.log(props.modelValue)
	// console.log(val)
  initList()
}, {
  immediate: true
});
watch(() => props.data, val => {
	upData.value = {
		...val,
		BILLFROM: "1"
	}
}, {
  immediate: true
});
</script>
<style lang="scss" scoped>
</style>
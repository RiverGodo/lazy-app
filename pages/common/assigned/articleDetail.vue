<template>
  <div class="articleDetail">
    <fx-detail-header class="article-header" :title="detailData.title"></fx-detail-header>
    <fx-card v-loading="loading">
     <div ref="htmlContentRef" class="editor-content-view" @click="handleImageClick" v-html="detailData.content"></div>
    </fx-card>
    <el-image-viewer
      v-if="imageViewer.visible"
      :url-list="imageViewer.imageList"
      :initial-index="imageViewer.index"
      @close="closeViewer"
    />
  </div>
</template>

<script setup>
import { findByContentId } from '@/api/common.js'
import { nextTick } from 'vue'
const route = useRoute()
const imageViewer = reactive({
  visible: false,
  imageList: [],
  index: 0
})
const loading = ref(false)
const htmlContentRef = ref(null)
const detailData = ref({})
const search = () => {
  loading.value = true
  findByContentId({ {
			"MODULEID":"MU221012772756",
			"PAGEID": "PG221012151975"
		} })
    .then(res => {
      loading.value = false
      detailData.value = res.data
      nextTick(() => {
        extractImageUrls()
      })
    })
    .catch(() => {
      loading.value = false
    })
}

// const getPageConfig = () => {
		
// 		let data = {
// 			"MODULEID":btnList.value[0].PK_MODULE,
// 			"PAGEID": btnList.value[0].PK_PAGE,
// 		}
		
// 		global.$u.api.getConifg(data).then(res => {
// 			commonData.value = res.RESULT


// 			queryList()

		
// 		})

// 	}
const extractImageUrls = () => {
  const imgElements = htmlContentRef.value.querySelectorAll('img')
  imageViewer.imageList = Array.from(imgElements).map(img => img.src)
}
const handleImageClick = event => {
  const target = event.target
  if (target && target.tagName === 'IMG') {
    openImangeView(target.src)
  }
}
const openImangeView = url => {
  imageViewer.index = imageViewer.imageList.indexOf(url)
  imageViewer.visible = true
  document.body.style.overflow = 'hidden'
}
const closeViewer = () => {
  imageViewer.visible = false
  document.body.style.overflow = 'auto'
}
search()
</script>

<style lang="scss" scoped>
::v-deep(.fx-card__body) {
  padding: 0 !important;
}
.article-header {
  background-color: var(--card-bg-color);
  border: none;
}
.articleVideo {
  text-align: center;
  padding-bottom: 15px;
}
.editor-content-view {
  max-width: 1200px;
  overflow: hidden;
  padding: 0 50px;
  margin: 0 auto;
  min-height: calc(100vh - 180px);
  box-shadow: 0px 0px 40px rgba(0, 0, 0, 0.1);
  background-color: var(--notice-content-bg-color);
  font-family: 'Microsoft YaHei', '宋体', 'Arial', 'Arial Narrow' !important;
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin: 22px 0 18px;
  }
  h1 {
    font-size: 32px;
  }
  h2 {
    font-size: 24px;
  }
  h3 {
    font-size: 18px;
  }
  h4 {
    font-size: 16px;
  }
  h5 {
    font-size: 13px;
  }
  h6 {
    font-size: 11px;
  }
  p,
  ol,
  ul {
    margin: 16px 0;
  }
}
.editor-content-view img {
  max-width: 100%;
  text-align: center;
  display: block;
  margin: 0 auto;
  cursor: pointer;
}
.editor-content-view p,
.editor-content-view li {
  white-space: pre-wrap; /* 保留空格 */
}

.editor-content-view blockquote {
  border-left: 8px solid #d0e5f2;
  padding: 10px 10px;
  margin: 10px 0;
  background-color: #f1f1f1;
}

.editor-content-view code {
  font-family: monospace;
  background-color: #eee;
  padding: 3px;
  border-radius: 3px;
}
.editor-content-view pre > code {
  display: block;
  padding: 10px;
}

.editor-content-view table {
  border-collapse: collapse;
}
.editor-content-view td,
.editor-content-view th {
  border: 1px solid #ccc;
  min-width: 50px;
  height: 20px;
}
.editor-content-view th {
  background-color: #f1f1f1;
}

.editor-content-view ul,
.editor-content-view ol {
  padding-left: 20px;
}

.editor-content-view input[type='checkbox'] {
  margin-right: 5px;
}
</style>

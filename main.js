import App from './App'
// 引入 uView UI
import uView from './uni_modules/vk-uview-ui';
// 自定义封装的axios
import axios from '@/common/axios.js'
// 公共数据请求
import httpApi from '@/common/http.api.js'
import * as Pinia from 'pinia';
// import './static/index.scss'
import './uni.scss'

import { useDict } from "@/common/dict";

import noData from "@/components/noData/index.vue"
import noMore from "@/components/noData/noMore.vue"


// #ifdef VUE3
import { createSSRApp } from 'vue'

export function createApp() {
	const app = createSSRApp(App)
	app.config.globalProperties.useDict = useDict;
	app.config.globalProperties.$axios = axios
	app.config.globalProperties.$_showToast = function (title = '提示') {
		uni.showToast({
			title: title,
			duration: 2500,
			icon: "none",
		})
	}
	app.use(Pinia.createPinia());
	app.use(httpApi, app)
	app.use(uView)
	app.component("noMore", noMore);
	app.component("noData", noData);
	return {
		app,
		Pinia, // 此处必须将 Pinia 返回
	}
}
// #endif
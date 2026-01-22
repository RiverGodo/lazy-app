<template>
	<view class="detail">
		<MasterForm ref="FormRef" v-model="FormValue" :mConfig="MConfig" :sConfig="SConfig" :sformValue="sformValue"
			:detail="isDetail" />

		<view class="fixed-btn" v-if="!isDetail">
			<u-button type="primary" @click="submit" class="sub-btn">{{ BtnName }}</u-button>
		</view>

	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onNavigationBarButtonTap
	} from '@dcloudio/uni-app'

	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance
	} from 'vue';

	import {
		getForm,
		getRules,
		getShowCol,
		getFormValue
	} from "@/common/form"

	import MasterForm from "@/components/MasterForm/index_order.vue"

	import {
		mapState,
		mapActions
	} from 'pinia'

	import SendStore from '@/store/detail-ZLZH.js'
	import config from '../../../uni_modules/vk-uview-ui/libs/config/config';
	const SendDetail = SendStore();

	import useUserStore from '@/store/user.js'
	const userStore = computed(() => useUserStore().userInfo)
	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	const BtnName = ref('提交')

	const FormRef = ref(null)
	const FormValue = ref({})
	const rules = ref({})
	const MConfig = ref([]) // 主表配置
	const SConfig = ref([]) // 子表配置 集合
	const subTableID = ref(null) // 子表的字段id  SUBLIST
	const sformValue = ref(null) // 子表的初始值
	const isDetail = ref(false) // 是否是详情
	const isReal = ref(false) // 用户认证，实名认证
	const isEdit = ref(false) // 是否是编辑，编辑需要获取详情
	const BILLNO = ref(false) // 上级单据主键
	const ACTION = ref("") // 类型
	const showButton = ref([])


	let saveURL = ''

	onLoad((p) => {
		// pageTitle.value = p.title
		// #ifdef APP-PLUS
		uni.setNavigationBarTitle({
			title: p.title
		});
		// #endif
		isReal.value = p.isReal == 1 ? true : false
		isEdit.value = p.isEdit == 1 ? true : false
		BILLNO.value = p.BILLNO
		ACTION.value = p.ACTION
		getPageConfig()

		// #ifdef APP-PLUS
		// // 先隐藏 右上角新增按钮
		let pages = getCurrentPages();
		let page = pages[pages.length - 1];
		let webView = page.$getAppWebview();
		webView.setTitleNViewButtonStyle(0, {
			width: 0,
		});
		// #endif
	})


	const getPageConfig = () => {
		let portData = {}
		global.$u.api.getConifg(portData).then(res => {
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE,
				VNAME
			} = res.RESULT
			getSaveUrl(SLOTCFG, BUTTON)

			// showCOLUMNS.value = getShowCol(COLUMNS)
			FormValue.value = getForm(COLUMNS)
			MConfig.value = COLUMNS
			rules.value = getRules(COLUMNS)
			if (SUBTABLE.length > 0) {
				let newSubConfig = SUBTABLE[0].COLUMNS
				SConfig.value = SUBTABLE[0].COLUMNS
				let newRulesArr = []
				newRulesArr = [...COLUMNS, ...SConfig.value];
				rules.value = getRules(newRulesArr)
				subTableID.value = SUBTABLE[0].FIELD
				sformValue.value = getForm(SConfig.value)
				let newsformValue = JSON.parse(JSON.stringify(sformValue.value))
				FormValue.value.SubFormValue = [newsformValue]
				FormValue.value.SubFormTitle = SUBTABLE[0].VNAME
			}
			console.log("ACTION.value", ACTION.value)
			showButton.value = getShowCol(BUTTON)
			if (showButton.value.length > 0) {
				isDetail.value = false
			} else {
				isDetail.value = true
			}

			getDetail(SLOTCFG)


			// 判断是否有地图控件
			let hasMap = COLUMNS.filter(i => i.CONTROLS == 'ExMap')
			hasMap.length ? getLocation(hasMap[0]) : null
			console.log(VNAME)
			//影响我找车 暂时隐藏  后面改成动态配置
			// if (VNAME == '异常上报') {
			// 	setPLUSBtn()
			// }
		})
	}
	
	const setPLUSBtn = (arr) => {
		// #ifdef APP-PLUS
		let pages = getCurrentPages();
		let page = pages[pages.length - 1];
		let webView = page.$getAppWebview();
		webView.setTitleNViewButtonStyle(0, {
			width: 50,
		});
		// #endif
	}

	// onNavigationBarButtonTap((obj) => {
	// 	uni.navigateTo({
	// 		// url:'/pages/tab03/ycsbList' + BILLNO.value,
	// 		url: '/pages/tab03/ycsbList?BILLNO=' + BILLNO.value
	// 		// url: '/pages/common/list/list?title=' + menu.NAME
	// 	})
	// })


	/** 地图获取坐标和位置 */

	const getLocation = (cfg) => {
		uni.getLocation({
			type: "gcj02",
			geocode: true, // 是否解析地址信息
			success: res => {
				let {
					province,
					city,
					district,
					poiName
				} = res.address
				let address = province + city + district + poiName,
					latLon = res.longitude + ',' + res.latitude,
					key = cfg.FIELD,
					ysKey = cfg.REVERFIELD
				FormValue.value[key] = address
				FormValue.value[ysKey] = latLon
				console.log("address:", address, ysKey)
			},
			fail: (err) => {
				console.log("address:", err)
			},
		});
	}

	const getSaveUrl = (SLOTCFG, BUTTON) => {
		let add = BUTTON.filter(i => i.ACTION == 'ADD');
		saveURL = add.length ? add[0].ACTIONADDRESS : SLOTCFG
		BtnName.value = add.length ? add[0].VNAME : '提交'
	}


	const submit = () => {
		FormRef.value.submitForm().then(resForm => {
			console.log('表单提交111', saveURL);
			global.$axios(saveURL, resForm, ).then(res => {
				global.$_showToast('提交成功')
				setTimeout(() => {
					uni.$emit('reload')
					uni.navigateBack()
				}, 100)
			}).catch(err => {})
		}).catch(err => {})
	}


	const getDetail = (queryUrl) => {
		if(queryUrl=="") return
		let data = {
			BILLNO: isReal.value ? userStore.value.USERID : BILLNO.value
		}
		global.$axios(queryUrl, data).then(res => {
			FormValue.value = Object.assign(FormValue.value, res.RESULT)
		}).catch(err => {})
	}
</script>

<style scoped lang="scss">
	.detail {
		padding-bottom: 100rpx;
	}

	.fixed-btn {
		padding: 10rpx;
		background-color: $uni-bg-color;
		position: fixed;
		bottom: 0;
		left: 0;
		z-index: 10;
		width: 100%;

		.sub-btn {
			width: calc(100% - 30rpx);
		}
	}
</style>
<template>
	<view class="detail">
		<!-- <MasterForm ref="FormRef" v-model="FormValue" :mConfig="MConfig" :sConfig="SConfig" :sformValue="sformValue"
			:detail="isReal?!isReal:isDetail" /> -->
		<MasterForm ref="FormRef" v-model="FormValue" :mConfig="MConfig" :sConfig="SConfig" :sformValue="sformValue"
			:detail="isDetail" />
		<template v-if="sysCode != 'JDWL'">
			<view class="fixed-btn" v-if="!isDetail && showSubBtn">
				<u-button type="primary" @click="submit" class="sub-btn">{{ BtnName }}</u-button>
			</view>
		</template>
		<template v-else>
			<view class="fixed-btn" v-if="isReal ? isReal : !isDetail">
				<u-button type="primary" @click="submit" class="sub-btn">{{ BtnName }}</u-button>
			</view>
		</template>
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

	import MasterForm from "@/components/MasterForm"

	import {
		mapState,
		mapActions
	} from 'pinia'

	const sysCode = ref(getApp().globalData.sysCode)
	const pageTitle = ref("")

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
	let saveURL = ''
	const showSubBtn = ref(false)
	
	onLoad((p) => {
		pageTitle.value = p.title
		// // #ifdef APP-PLUS
		// uni.setNavigationBarTitle({
		// 	title: p.title
		// });
		// // #endif
		// if(p.isDetail != 1 ){
		console.log(p)
		if (p.isEdit != 1) {
			// #ifdef APP-PLUS
			let pages = getCurrentPages();
			let page = pages[pages.length - 1];
			let webView = page.$getAppWebview();
			webView.setTitleNViewButtonStyle(0, {
				width: 0,
			});
			// #endif
		}
		// {title: "用户认证", isReal: "1"}
		isReal.value = p.isReal == 1 ? true : false
		isEdit.value = p.isEdit == 1 ? true : false
		isDetail.value = p.isDetail == 1 ? true : false
		BILLNO.value = p.BILLNO
		getPageConfig()
	})

	onNavigationBarButtonTap((obj) => {
		isDetail.value = !isDetail.value
		showSubBtn.value = !showSubBtn.value
		// #ifdef APP-PLUS
		let pages = getCurrentPages();
		let page = pages[pages.length - 1];
		let webView = page.$getAppWebview();
		webView.setTitleNViewButtonStyle(0, {
			text: isDetail.value ? '编辑' : '取消',
		});
		// #endif
	})
	// const allBUTTON = ref([])
	const getPageConfig = () => {
		let portData = {}
		global.$u.api.getConifg(portData).then(res => {
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				VNAME,
				PAGETITLE,
				SUBTABLE
			} = res.RESULT

			// #ifdef APP-PLUS
			uni.setNavigationBarTitle({
				title: pageTitle.value || PAGETITLE || VNAME
			});
			// #endif
			// allBUTTON.value = BUTTON
			// console.log(allBUTTON.value)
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
			console.log(isDetail.value)
			console.log(isReal.value)
			if (isDetail.value) {
				getDetail(SLOTCFG)
				showSubBtn.value = false
			}else{
				showSubBtn.value = true
			}
			if (isReal.value) {
				if (userStore.value.CERTIFICATIONSTATUS == 1) {
					isDetail.value = true
				}
				// if (userStore.value.CERTIFICATIONSTATUS != 0) {
				// 	getDetail(SLOTCFG)
				// }
				if(sysCode.value == 'LAZY'){
					getDetail(SLOTCFG)
				}else if(userStore.value.CERTIFICATIONSTATUS != 0){
					getDetail(SLOTCFG)
				}
			}

			// 判断是否有地图控件
			let hasMap = COLUMNS.filter(i => i.CONTROLS == 'ExMap')
			hasMap.length ? getLocation(hasMap[0]) : null

			// console.log(111, subTableID.value, FormValue.value)
		})

	}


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
		let edit = BUTTON.filter(i => i.ACTION == 'EDIT');
		// saveURL = add.length ? add[0].ACTIONADDRESS : SLOTCFG
		
		saveURL = isEdit.value == 1 && edit.length ? edit[0].ACTIONADDRESS : add.length ? add[0].ACTIONADDRESS :
			SLOTCFG
		
		
		BtnName.value = add.length ? add[0].VNAME : '提交'
	}

	const submit = () => {
		// console.log(FormValue.value)
		// let editBtn = allBUTTON.value.filter(i => i.ACTION == 'EDIT')
		// console.log(editBtn)
		// if(sysCode.value == 'LAZY' && FormValue.value.BILLNO && editBtn.length){ // 如果是众联 有id就是走编辑
		// 	saveURL = editBtn[0].ACTIONADDRESS
		// 	console.log(saveURL)
		// }
		// console.log(saveURL)
		
		// 资质校验
		let MRules = []
		let passRules = []
		let MRulesFilter = getShowCol(MConfig.value).filter(ele => ele.CONTROLS == 'ExAptitude')
		MRulesFilter.forEach(item => {
			let config = JSON.parse(item.OTHER)
			// console.log('isSwitch',config.isSwitch,'FIELD',FormValue.value[item.FIELD])
			if ((config.isSwitch == 1 && FormValue.value[item.FIELD] && FormValue.value[item.FIELD] != 0) || (
					config.isSwitch != 1)) {
				// console.log('执行了添加')
				let arr = JSON.parse(config.list)
				MRules = MRules.concat(...arr)
			}
		})
		MRules.forEach(item => {
			if (item.require == 1 && !FormValue.value[item.id]) {
				passRules.push(false)
			} else {
				passRules.push(true)
			}
		})
		if (passRules.includes(false)) {
			return uni.showToast({
				title: '请上传图片～',
				icon: 'none'
			})
		}
		FormRef.value.submitForm().then(resForm => {
			console.log('表单提交', resForm);

			const newForm = JSON.parse(JSON.stringify(resForm))
			
			let arr = MConfig.value.filter(ele => ele.CONTROLS == 'subTable')
			
			if (arr.length) {
				let subTableFIELD = arr[0].FIELD
				newForm[subTableFIELD] = newForm.SubFormValue
				delete newForm.SubFormValue
			} 
			
			// else {
				global.$axios(saveURL, newForm,'POST', true,true).then(res => {
					global.$_showToast('提交成功')
					setTimeout(() => {
						uni.$emit('reload')
						uni.navigateBack()
					}, 2000)
				}).catch(err => {})
			// }
		}).catch(err => {})
	}


	const getDetail = (queryUrl) => {
		let data = {
			BILLNO: isReal.value ? userStore.value.USERID : BILLNO.value,
		}
		global.$axios(queryUrl, data).then(res => {
			FormValue.value = Object.assign(FormValue.value, res.RESULT)
		}).catch(err => {})
	}
</script>

<style scoped lang="scss">
	.detail {
		padding: 10rpx;
		padding-bottom: 110rpx;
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
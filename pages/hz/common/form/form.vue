<template>
	<TopTabs :tabsList="tabsList" :hasQuery="false" @tabsChange="tabsChange" v-if="tabsList.length"></TopTabs>

	<scroll-view scroll-y="true" :scroll-into-view="intoView" :style="{'height':scrollHeight + 'px' }" @scroll="scroll"
		scroll-with-animation="true">
		<view class="detail">
			<MasterForm ref="FormRef" v-model="FormValue" :mConfig="MConfig" :sConfig="SConfig" :sformValue="sformValue"
				:detail="isReal?!isReal:isDetail" />
			<!-- <view class="footer" >
				<view class="driver-footer-left" @click="addCarries">添加承运商</view>
				<view class="driver-footer-right w100" @click="stowage">确认派车</view>
			</view> -->
			<view class="footer">
				<view class="footer-left" @click="addMater">添加物料</view>
				<view class="footer-right w100">
					<u-button type="primary" @click="$u.debounce(submit , 500)" class="sub-btn">提交</u-button>
				</view>
			</view>
		</view>
	</scroll-view>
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

	import MasterForm from "@/pages/hz/components/MasterForm"
	import TopTabs from "@/components/TopTabs/carriestabs.vue";

	import {
		mapState,
		mapActions
	} from 'pinia'

	const sysCode = ref(getApp().globalData.sysCode)
	const pageTitle = ref("")

	const intoView = ref('')
	const tabsList = ref([])
	const tabsChange = (e) => {
		console.log(e)
		intoView.value = e
	}

	const scroll = (e) => {
		setTimeout(() => {
			let scrollTop = e.detail.scrollTop //滚动的高度
			// 找到位于顶部元素的索引，距离大于滚动高度的第一个元素的上一个元素就是此时位于顶部的元素
			let index = tabsList.value.findIndex(it => {
				// 滚动条的位置大于元素距离顶部位置的距离时，说明元素已经滑过了顶部
				return (it > scrollTop)
			}) - 1
			if (index == intoView.value) return
			// this.tabIndex = index;		// 这里是个	bug
			intoView.value = index != -1 ? index : 0; //  修改后可以了正确了，找人花了我50大洋，五分钟解决，太厉害了！！！
		}, 200)
	}

	const scrollHeight = ref('200')
	import SendStore from '@/store/detail-ZLZH.js'
	import config from '@/uni_modules/vk-uview-ui/libs/config/config';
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
	const allButton = ref([]) // 上级单据主键

	let saveURL = ''
	onLoad((p) => {
		let menuHeight = uni.getSystemInfoSync().screenHeight - uni.getSystemInfoSync().statusBarHeight - 50
		scrollHeight.value = menuHeight
		// pageTitle.value = p.title
		// #ifdef APP-PLUS
		uni.setNavigationBarTitle({
			title: p.title
		});
		// #endif
		// if(p.isDetail != 1 ){
		if (p.isEdit != 1) {
			// #ifdef APP-PLUS
			// // 先隐藏 右上角新增按钮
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
		// #ifdef APP-PLUS
		let pages = getCurrentPages();
		let page = pages[pages.length - 1];
		let webView = page.$getAppWebview();
		webView.setTitleNViewButtonStyle(0, {
			text: isDetail.value ? '编辑' : '取消',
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
				VNAME,
				BILLNO,
				PK_MODULE,
				SUBTABLE
			} = res.RESULT
			// #ifdef APP-PLUS
			uni.setNavigationBarTitle({
				title: VNAME
			});
			// #endif
			allButton.value = BUTTON
			getSaveUrl(SLOTCFG, BUTTON)
			// showCOLUMNS.value = getShowCol(COLUMNS)
			FormValue.value = getForm(COLUMNS)
			console.log("FormValue:", FormValue.value)
			console.log("🚀 ~ file: form.vue:137 ~ global.$u.api.getConifg ~ FormValue.value:", FormValue
				.value)
			MConfig.value = COLUMNS
			let newTablist = MConfig.value.filter(ele => ele.CONTROLS == "ExTabs").map((t, i) => {
				let tt = {
					LABEL: t.LABEL,
					VALUE: t.FIELD,
				}
				return tt;
			})
			tabsList.value = newTablist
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
				FormValue.value.SUBLIST = [newsformValue]
				FormValue.value.SubFormTitle = SUBTABLE[0].VNAME
			}
			// if (isEdit.value) {
			if (isDetail.value) {
				// getDetail(SLOTCFG)
			}
			if (isReal.value) {
				if (userStore.value.CERTIFICATIONSTATUS == 1) {
					isDetail.value = true
				}
				if (userStore.value.CERTIFICATIONSTATUS != 0) {
					// getDetail(SLOTCFG)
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
		saveURL = isEdit.value == 1 && edit.length ? edit[0].ACTIONADDRESS : add.length ? add[0].ACTIONADDRESS :
			SLOTCFG
		BtnName.value = add.length ? add[0].VNAME : '提交'
	}
	const addMater = () => {
		let newsformValue = JSON.parse(JSON.stringify(sformValue.value))
		FormValue.value.SUBLIST.push(newsformValue)
	}
	const submit = () => {
		const {
			PK_MODULE,
			PK_PAGE
		} = allButton.value[0]
		console.log("PK_MODULE：", PK_MODULE)
		console.log("PK_PAGE：", PK_PAGE)
		getApp().globalData.activeMenuID.MODULEID = PK_MODULE
		getApp().globalData.activeMenuID.PAGEID = PK_PAGE	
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
			global.$axios(saveURL, resForm, ).then(res => {
				global.$_showToast('提交成功')
				setTimeout(() => {
					uni.$emit('reload')
					uni.navigateBack()
				}, 2000)
			}).catch(err => {})
		}).catch(err => {})
	}
	const getDetail = (queryUrl) => {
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

	.footer {
		width: 100%;
		height: 98rpx;
		// background-color: #307CFF;
		font-size: 28rpx;
		font-weight: 500;
		// color: #FFFFFF;
		text-align: center;
		line-height: 98rpx;
		position: fixed;
		bottom: 0;
		left: 0;
		z-index: 9;
		font-size: 28rpx;

		display: flex;

		&-left {
			color: #307cff;
			background-color: #fff;
			width: 35%;
		}

		&-right {
			background-color: #307cff;
			color: #fff;
			width: 65%;
		}


	}
</style>
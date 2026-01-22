<template>
	<view class="detail">
		<MasterForm ref="FormRef" v-model="FormValue" :mConfig="MConfig" :sConfig="SConfig" :sformValue="sformValue"
			:detail="isDetail" />
		
	
		<view class="mater-row disflex justify-sb" v-for="config in SConfig">
			<span> {{computedSUFFIX(config,item)}} </span>
		</view>	
		<view class="fixed-btn" v-if="!isDetail">
			<u-button type="primary" @click="submit" class="sub-btn">{{ BtnName }}</u-button>
		</view>
		
		
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow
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
	const newFormValue = ref({
		
	})
	const rules = ref({})
	const MConfig = ref([]) // 主表配置
	const SConfig = ref([]) // 子表配置 集合
	const showCOLUMNS = ref([])
	const subTableID = ref(null) // 子表的字段id  SUBLIST
	const sformValue = ref(null) // 子表的初始值
	const isDetail = ref(false) // 是否是详情
	const isReal = ref(false) // 用户认证，实名认证
	const isEdit = ref(false) // 是否是编辑，编辑需要获取详情
	const BILLNO = ref(false) // 上级单据主键
	let saveURL = ''
	onLoad((p) => {
		// pageTitle.value = p.title
		// #ifdef APP-PLUS
		uni.setNavigationBarTitle({
			title: p.title
		});
		// #endif
		// {title: "用户认证", isReal: "1"}
		isReal.value = p.isReal == 1 ? true : false
		isEdit.value = p.isEdit == 1 ? true : false
		BILLNO.value = p.BILLNO
		getPageConfig()
	})
	const computedSUFFIX = computed((config, row) => {
	  return (config, row) => {
	    if (config.SUFFIX.includes('@')) {
	      return row[config.SUFFIX.replace('@', '')]
	    } else {
	      return config.SUFFIX
	    }
	  }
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
				SUBTABLE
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
	
			getDetail(SLOTCFG)
	
			if (isReal.value) {
				if (userStore.value.CERTIFICATIONSTATUS == 1) {
					isDetail.value = true
				}
				if (userStore.value.CERTIFICATIONSTATUS != 0) {
					getDetail(SLOTCFG)
				}
			}
		})
	
	}

	const getSaveUrl = (SLOTCFG, BUTTON) => {
		let add = BUTTON.filter(i => i.ACTION == 'ADD');
		saveURL = add.length ? add[0].ACTIONADDRESS : SLOTCFG
		BtnName.value = add.length ? add[0].VNAME : '提交'
	}

	const submit = () => {
		FormRef.value.submitForm().then(resForm => {
			console.log('表单提交', resForm);
			
			let newForm = resForm
			
			// resForm.BILLNO = BILLNO.value
			
			
			
			let  billno = {
				BILLNO:BILLNO.value
			}
			newForm.MAININFO = [billno]
			// console.log(BILLNO.value,'11',newForm)
			
			
			let data = {
				newForm
			}
			console.log('22',data,saveURL)
			global.$axios(saveURL, newForm, ).then(res => {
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
</style>
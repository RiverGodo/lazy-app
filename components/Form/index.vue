<template>
	<div class="form">
		<u-form :model="modelValue" ref="formRef">
			<view v-for="Gi in groupConfig" :key="Gi.BILLNO" class="tabName">
				<template v-for="(Ci,CiIndex) in Gi.CHILDREN">
					<div :key="CiIndex" class="u-form-item u-border-bottom"
						v-if="Ci.CONTROLS == 'ExAptitude' && calcSHOW(Ci)">
						<slot name="ExAptitude" :OTHER="Ci.OTHER" :LABEL="Ci.LABEL" :modelValue="modelValue"
							:FIELD="Ci.FIELD"></slot>
					</div>
					<template v-else>
						<u-form-item :key="CiIndex" :label="Ci.LABEL"
							:label-width="Ci.CONTROLS == 'ExAptitude'?'0':'200rpx'" :prop="Ci.FIELD"
							:required="Ci.ISREQUIRE == '1'" border-bottom v-if="calcSHOW(Ci)">
							<div class="form-item-value">
								<!-- ExTextBox 输入框  -->
								<template v-if="Ci.CONTROLS == 'ExTextBox'">
									<!--  <view v-if="detail && Ci.SUFFIX && Ci.SUFFIX != ''" class="define-append tr w100" style="text-align: right;">{{modelValue[Ci.FIELD]}}{{ setSuffix(modelValue, Ci, false) }}</view>
                  <template v-else> -->
									<u-input v-model="modelValue[Ci.FIELD]" type="text" :placeholder="detail?'':'请输入'"
										@blur="setEncry(Ci)" :disabled="calcDISABLED(Ci)"
										:maxlength="Ci.MAXLENGTH == ''?200:Ci.MAXLENGTH" />
									<view class="define-append"
										v-if="Ci.SUFFIX && Ci.SUFFIX != '' && modelValue[Ci.FIELD]">
										{{ setSuffix(modelValue, Ci, false) }}</view>
									<!-- </template> -->
								</template>
								<!-- ExPassword 密码  -->
								<template v-else-if="Ci.CONTROLS == 'ExPassword'">
									<u-input v-model="modelValue[Ci.FIELD]" type="password"
										:placeholder="detail?'':'请输入'" @blur="setEncry(Ci)" :disabled="calcDISABLED(Ci)"
										:maxlength="Ci.MAXLENGTH == ''?200:Ci.MAXLENGTH" />
								</template>
								<!-- ExTextarea 文本域  -->
								<template v-else-if="Ci.CONTROLS == 'ExTextarea'">
									<u-input v-model="modelValue[Ci.FIELD]" type="textarea"
										:placeholder="detail?'':'请输入'" :disabled="calcDISABLED(Ci)"
										:maxlength="Ci.MAXLENGTH == ''?200:Ci.MAXLENGTH" />
								</template>
								<!-- ExNumber 数字输入框 -->
								<template v-else-if="Ci.CONTROLS == 'ExNumber'">
									<u-input v-model="modelValue[Ci.FIELD]" type="digit" :placeholder="detail?'':'请输入'"
										@input="calcPoint($event, Ci)" @blur="numberBlur(Ci)" @clear="numberBlur(Ci)"
										:disabled="calcDISABLED(Ci)" />
									<div class="define-append"
										v-if="Ci.SUFFIX && Ci.SUFFIX != '' && modelValue[Ci.FIELD]">
										{{ setSuffix(modelValue, Ci, false) }}</div>
								</template>
								<!-- ExSelect 选择 -->
								<template v-else-if="Ci.CONTROLS == 'ExSelect'">
									<view v-if="detail" class="select-input">
										{{selectDictLabel(EnumData[Ci.FIELD], modelValue[Ci.FIELD])}}</view>
									<template v-else>
										<div class="select-input" @click="openSelect(Ci)">
											{{selectDictLabel(EnumData[Ci.FIELD], modelValue[Ci.FIELD])}}</div>
										<div class="msgVal" @click="openSelect(Ci)"
											v-if="!modelValue[Ci.FIELD] && !detail">请选择</div>
									</template>
								</template>
								<!-- ExRadio 单选 -->
								<template v-else-if="Ci.CONTROLS == 'ExRadio'">
									<u-radio-group v-model="modelValue[Ci.FIELD]" @change="v=>selectChange(v,Ci)"
										width="50%">
										<u-radio v-for="item in EnumData[Ci.FIELD]" :key="item.VALUE"
											:name="item.VALUE">{{item.LABEL}}</u-radio>
									</u-radio-group>
								</template>
								<!-- ExSelectMultiple  下拉枚举多选 -->
								<template v-else-if="Ci.CONTROLS == 'ExSelectMultiple' || Ci.CONTROLS == 'ExCheckbox'">
									<u-checkbox-group v-model="modelValue[Ci.FIELD+'Arr']"
										@change="v=>selectChange(v,Ci)" width="50%">
										<u-checkbox v-for="item in EnumData[Ci.FIELD]" :key="item.VALUE"
											:name="item.VALUE">{{item.LABEL}}</u-checkbox>
									</u-checkbox-group>
								</template>
								<!-- ExSelectSearch 下拉查询 -->
								<!-- ExSelectMutiple 查询多项选择 -->
								<!-- ExSelectGroup 分组 树选择  -->
								<!-- ExRegion 级联选择 -->
								<!-- ExSelectTable 下拉表格 -->
								<!-- ExSelectModal 下拉表格 + 搜索弹窗  -->
								<!-- ExModalTable 表格弹窗 -->
								<template
									v-else-if="Ci.CONTROLS == 'ExSelectSearch' || Ci.CONTROLS == 'ExSelectMutiple' || Ci.CONTROLS == 'ExSelectGroup' || Ci.CONTROLS == 'ExRegion' || Ci.CONTROLS =='ExSelectModal' || Ci.CONTROLS == 'ExSelectModal' || Ci.CONTROLS == 'ExModalTable'">
									<u-input v-model="modelValue[Ci.FIELD]" placeholder="" disabled
										@click="openSelect(Ci)"></u-input>
									<!-- <div v-if="!detail" class="icon" @click="openSelect(Ci)">选择</div> -->
									<div class="msgVal" @click="openSelect(Ci)" v-if="!modelValue[Ci.FIELD] && !detail">
										请选择</div>
								</template>
								<!-- ExTime 时间选择 -->
								<template v-else-if="Ci.CONTROLS == 'ExTime'">
									<u-input v-model="modelValue[Ci.FIELD]" type="texst" placeholder="" disabled
										@click="openTimePick('time',Ci)" />
									<!-- <div v-if="!detail" class="icon" @click="openTimePick('time',Ci)">选择</div> -->
									<div class="msgVal" @click="openTimePick('time',Ci)"
										v-if="!modelValue[Ci.FIELD] && !detail">请选择</div>
								</template>
								<!-- ExDate 日期选择 -->
								<template v-else-if="Ci.CONTROLS == 'ExDate'">
									<u-input v-model="modelValue[Ci.FIELD]" type="texst" placeholder="" disabled
										@click="openTimePick('date',Ci)" />
									<!-- <div v-if="!detail" class="icon" @click="openTimePick('date',Ci)">选择</div> -->
									<div class="msgVal" @click="openTimePick('date',Ci)"
										v-if="!modelValue[Ci.FIELD] && !detail">请选择</div>
								</template>
								<!-- ExDateTime 日期时间选择  -->
								<template v-else-if="Ci.CONTROLS == 'ExDateTime'">
									<u-input v-model="modelValue[Ci.FIELD]" type="texst" placeholder="" disabled
										@click="openTimePick('datetime',Ci)" />
									<!-- <div v-if="!detail" class="icon" @click="openTimePick('datetime',Ci)">选择</div> -->
									<div class="msgVal" @click="openTimePick('datetime',Ci)"
										v-if="!modelValue[Ci.FIELD] && !detail">请选择</div>
								</template>
								<!-- ExDateRange 日期区间 -->
								<template v-else-if="Ci.CONTROLS == 'ExDateRange'">
									暂不支持
								</template>
								<!-- ExDateTimeRange 日期时间区间 -->
								<template v-else-if="Ci.CONTROLS == 'ExDateTimeRange'">
									暂不支持
								</template>
								<!-- ExArea 省市区选择 -->
								<template v-else-if="Ci.CONTROLS == 'ExArea'">
									<view class="" v-if="detail">
										{{ modelValue[Ci.FIELD+"NAME"] }}
									</view>
									<uni-data-picker :localdata="AreaData" v-else popup-title="选择省市区"
										@change="val=>selectChange(val,Ci)" @nodeclick="onnodeclick"
										:map="{text:'label', value:'value',children:'children'}">
										<div class="select-input">{{ modelValue[Ci.FIELD+"NAME"] }} </div>
									</uni-data-picker>
									<!-- <div class="icon">选择</div> -->
								</template>
								<!-- 可单选省市区 -->
								<template v-else-if="Ci.CONTROLS == 'ExAreaSub'">
									<view class="w100">
										<view class="msgVal" @click="clickArea(Ci)"
											v-if="!modelValue[Ci.FIELD] && !detail">请选择</view>
										<view v-else @click="clickArea(Ci)">{{modelValue[Ci.FIELD]}}</view>
									</view>
								</template>
								<!-- ExMapAddRess 地图-地址 -->
								<template v-else-if="Ci.CONTROLS == 'ExMap'">
									<view class="">
										<u-input v-model="modelValue[Ci.FIELD]" type="texst" placeholder="" disabled />
									</view>
								</template>
								<template v-else-if="Ci.CONTROLS == 'ExMapAddRess'">
									<view class="">
										{{ getLocation(Ci) }}
										<u-input v-model="modelValue[Ci.FIELD]" type="texst" placeholder="" disabled />
									</view>
								</template>
								<!-- ExSwitch 开关 -->
								<template v-else-if="Ci.CONTROLS == 'ExSwitch'">
									<u-switch v-model="modelValue[Ci.FIELD]" :active-value="'1'" :inactive-value="'0'"
										@change="SwitchChange(Ci)"></u-switch>
								</template>
								<!-- ExCarNum 车牌号组件 -->
								<template v-else-if="Ci.CONTROLS == 'ExCarNum'">
									<view v-if="detail">{{modelValue[Ci.FIELD]}}</view>
									<Plate v-else v-model="modelValue[Ci.FIELD]" :hasColor="false" />
								</template>
								<!-- ExUpload 图片上传 -->
								<template v-else-if="Ci.CONTROLS == 'ExUpload' || Ci.CONTROLS == 'ExUploadFile'">
									<ImagePreview v-if="detail || calcDISABLED(Ci)" :src="modelValue[Ci.FIELD]" />
									<ImageUpload v-else v-model="modelValue[Ci.FIELD]"
										:limit="Ci.MAXLENGTH == '' ? 1 : Ci.MAXLENGTH * 1" />
								</template>
								<!-- ExShowImage 图片预览 -->
								<template v-else-if="Ci.CONTROLS == 'ExShowImage'">
									<ImagePreview :src="modelValue[Ci.FIELD]" />
								</template>
								<!-- ExUploadFile 文件上传 -->
							<!-- 	<template v-else-if="Ci.CONTROLS == 'ExUploadFile'">
									<FileUpload v-model="modelValue[Ci.FIELD]" :list="modelValue[Ci.FIELD+'Arr']"
										:limit="Ci.MAXLENGTH == '' ? 1 : Ci.MAXLENGTH * 1" />
								</template> -->
								<!-- ExReadCard 只读 -->
								<template v-else-if="Ci.CONTROLS == 'ExReadCard'">
									<!-- {{modelValue[Ci.FIELD]}} -->
									<u-input v-model="modelValue[Ci.FIELD]" type="text" placeholder="" disabled />
								</template>
								<template v-else-if="Ci.CONTROLS == 'ExEditor'">
									<!-- {{modelValue[Ci.FIELD]}} -->
									<!-- <view v-html="modelValue[Ci.FIELD]"></view> -->
									<view v-html="sysNoticContent(modelValue[Ci.FIELD])"></view>
								</template>

								<!-- 其他组件 -->
								<u-input v-else v-model="modelValue[Ci.FIELD]" type="text" placeholder="" disabled />
							</div>

						</u-form-item>

					</template>
				</template>
			</view>
		</u-form>
		<!-- 时间弹出层 -->
		<u-picker v-model="TimePickShow" mode="time" :default-time="TimePickValue" :params="TimePickParams"
			@confirm="setTimePickValue"></u-picker>
		<!-- 选择弹出层  -->
		<u-select v-model="SelectShow" mode="single-column" :default-value="SelectDefaultValue" :list="SelectList"
			label-name="LABEL" value-name="VALUE" @confirm="setDictValue"></u-select>
		<u-popup v-model="AreaUnCascPop" mode="bottom" :mask-close-able="false">
			<AreaUnCasc @cancel="cancelArea" @confirm="confirmArea" />
		</u-popup>

	</div>
</template>

<script setup>
	import {
		ref,
		reactive,
		computed,
		watch,
		onMounted
	} from "vue"
	import {
		getForm,
		getRules,
		getEnum
	} from "@/common/form"
	import {
		GetDateAfter,
		evilFn,
		formatDate,
		deepClone,
		selectDictLabel
	} from "@/common"
	import {
		timeFormat
	} from "@/common/util"
	import Plate from "@/components/Plate"
	import ImagePreview from "@/components/Upload/preview"
	import FileUpload from "@/components/Upload/file"
	import ImageUpload from "@/components/Upload/img"
	import VideoUpload from "@/components/Upload/video"

	import AreaUnCasc from "@/components/areaUnCasc/index.vue"
	// import { getFormValue, setSuffix, GetDateAfter, evilFn, formatDate, deepClone, trimAll } from "@/utils";


	import md5Libs from "@/uni_modules/vk-uview-ui/libs/function/md5";
	import AreaData from "@/common/areadata"
	import {
		setSuffix
	} from "@/common/index";
	import useFormStore from '@/store/form'
	const useForm = useFormStore()
	import useUserStore from '@/store/user'
	const useUser = useUserStore()

	const props = defineProps({
		modelValue: Object,
		config: Array,
		MODULEID: String,
		PAGEID: String,
		detail: {
			type: Boolean,
			default: false,
		},
		MainData: {
			type: Object,
			default: {}
		},
	})
	const emit = defineEmits(["update:modelValue", "select", "copyto", "upload", "filedown"]);
	const formRef = ref(null)
	const rules = ref({})



	const AreaUnCascPop = ref(false)
	const areaCi = ref({})
	const clickArea = (ci) => {
		areaCi.value = JSON.parse(JSON.stringify(ci))
		AreaUnCascPop.value = true

	}
	
	const confirmArea = (province, city, district) => {
		// console.log(province,city,district)
		props.modelValue[areaCi.value.FIELD] = `${province.label},${city.label || ''},${district.label || ''}`
		areaCi.value = {}
		AreaUnCascPop.value = false
	}
	const cancelArea = () => {
		AreaUnCascPop.value = false
	}
	const imageUrl = computed(() => getApp().globalData.BaseURL)


	const sysNoticContent = (content) => {
		// return content.includes('http')? content : content.replace(/<img src="/gi,`<img class="showImg" src="${imageUrl.value}`)
		if (content.includes('http')) {
			return content
		} else {
			content = content.replace(/<img src="/gi, `<img class="showImg" src="${imageUrl.value}`)
			content = content.replace(/<img src=\"/gi, `<img class="showImg" src="${imageUrl.value}`)
			return content
		}
	}


	/** 设置 Rules 必填 && 外部调用 */
	const setRulesItemRequired = (key, value) => {
		let config = props.config.find(el => el.FIELD == key)
		setRules(config, value)
	}

	/** 加密数据 */
	const encryData = ref({});

	/** 枚举数据 */
	const EnumData = ref({});
	const mapEnumData = () => {
		let rowData = getEnum(props.config);
		EnumData.value = rowData;
	};
	/** 省市区数据 */
	// const optionsRegion = ref([]);
	// const getAreaData = import("@/static/areadata.js").then(res => {
	//   optionsRegion.value = res.default;
	// });

	const groupConfig = ref([])
	const mapGroupConfig = () => {
		let arr = []
		for (let i = 0; i < props.config.length; i++) {
			const el = props.config[i];
			if (el.CONTROLS == 'ExTabs') {
				arr.push({
					BILLNO: el.BILLNO,
					LABEL: el.LABEL,
					VALUE: el.DEFAULTVAL == 'open',
					CHILDREN: []
				})
			} else {
				if (arr.length == 0) arr.push({
					BILLNO: "0",
					LABEL: "",
					VALUE: true,
					CHILDREN: []
				})
				arr[arr.length - 1].CHILDREN.push(el)
			}
		}
		groupConfig.value = arr
	}

	/** 动态控制 显示 */
	const calcSHOW = computed(config => {
		return config => {
			if (!config) return false
			let {
				ISSHOW,
				LINKAGE
			} = config
			if (LINKAGE && LINKAGE.includes("ISREQUIRE")) calcREQUIRE(config);
			if (ISSHOW == '1') return true
			try {
				if (ISSHOW == 2) {
					let Data = props.modelValue,
						MData = props.MainData;
					if (LINKAGE && LINKAGE.includes("ISSHOW")) {
						let contj = JSON.parse(LINKAGE).ISSHOW;
						return eval(contj)
					}
					return false;
				}
			} catch (error) {
				console.error("级联控制显示异常", error);
				return false;
			}
		}
	})
	/** 级联控制必填 */
	const calcREQUIRE = config => {
		try {
			let {
				LINKAGE
			} = config
			let contj = JSON.parse(LINKAGE);
			let Data = props.modelValue;
			let required = evilFn(Data, contj.ISREQUIRE)
			setRules(config, required)
		} catch (err) {
			console.error("级联控制必填异常", err);
		}
	};
	const setRules = (config, value) => {
		let {
			LABEL,
			FIELD,
			CONTROLS
		} = config
		let hasRules = rules.value.hasOwnProperty(FIELD)
		let hasRequired = hasRules && rules.value[FIELD].find(el => el.hasOwnProperty('required'))
		let required = value == 1
		/** 控制动态配置必填标识 */
		config.ISREQUIRE = required
		/** 控制 Rules 规则 */
		if (hasRules && hasRequired) {
			rules.value[FIELD][0].required = required
		} else {
			let CtrlStr = "&ExSelect,ExSelectSearch,ExDateTime,ExCheckbox,ExCarNum";
			let err = "",
				trigger = "blur";
			if (CONTROLS == 'ExCarNum') {
				trigger = "blur"
				err = "请选择"
			} else if (CtrlStr.includes(CONTROLS)) {
				trigger = "change"
				err = "请选择"
			} else if (CONTROLS == "ExUpload") {
				trigger = "change"
				err = "请上传"
			} else {
				err = "请输入"
			}
			if (hasRules) {
				rules.value[FIELD].unshift({
					required,
					message: err + LABEL,
					type: CONTROLS == 'ExNumber' ? 'number' : 'string',
					transform: val => String(val),
					trigger
				})
			} else {
				rules.value[FIELD] = [{
					required,
					message: err + LABEL,
					type: CONTROLS == 'ExNumber' ? 'number' : 'string',
					transform: val => String(val),
					trigger
				}]
			}
		}
	}
	/** 动态控制 diabled */
	const calcDISABLED = computed(config => {
		return config => {
			if (props.detail) return true
			let {
				ISDISABLED,
				SLOTCFG,
				LINKAGE
			} = config
			if (!SLOTCFG || (SLOTCFG && !SLOTCFG.includes("ISDISABLED"))) return ISDISABLED == '1'
			try {
				let slotConfig = JSON.parse(SLOTCFG)
				let Data = props.modelValue
				if (LINKAGE) cleanEvent(config);
				return evilFn(Data, slotConfig.ISDISABLED)
			} catch (err) {
				console.error("动态DISABLED异常", err);
				return false;
			}
		}
	})

	/** 监听 配置 */
	watch(() => props.config, () => {
		mapGroupConfig()
		mapEnumData();
		// setDataArrs();
	}, {
		immediate: true,
	});

	/** 输入框相关 */
	const setEncry = config => {
		let {
			FIELD,
			ISAES,
			OTHER
		} = config;
		if (OTHER) {
			try {
				// let cc = JSON.parse(OTHER);
				// if (cc.setvalue) {
				//   for (let i in cc.setvalue) {
				//     props.modelValue[i] = props.modelValue[cc.setvalue[i]]
				//   }
				// }
			} catch (error) {
				console.error('输入框赋值逻辑配置错误');
			}
		}
		if (ISAES == "" || ISAES == "-") return;
		switch (ISAES) {
			case "4": // md5加密
				if (props.modelValue[FIELD] != "") {
					encryData.value[FIELD] = md5Libs.md5(props.modelValue[FIELD]);
				} else {
					delete encryData.value[FIELD];
				}
				break;
		}
	}
	/** 小数点&大小值 校验 */
	const calcPoint = (e, config) => {
		let value = e
		let {
			FIELD,
			LINKAGE,
			MAXLENGTH,
			SLOTCFG
		} = config,
		point = 0;
		props.modelValue[FIELD] = Number(value)

		let FIELDNUM = Number(value)
		if (MAXLENGTH && (FIELDNUM > Number(MAXLENGTH))) props.modelValue[FIELD] = Number(FIELDNUM.toString().slice(0,
			MAXLENGTH.length))
		if (SLOTCFG && SLOTCFG.includes("MIN")) {
			try {
				let slotConfig = JSON.parse(SLOTCFG)
				if (Number(props.modelValue[FIELD]) < Number(slotConfig.MIN)) props.modelValue[FIELD] = Number(
					slotConfig.MIN)
			} catch (err) {
				console.error("Error:number-MIN解析", err);
			}
		}
		// // 小数点控制
		// if (LINKAGE && LINKAGE.includes("POINT")) {
		//   try {
		//     let Linkage = JSON.parse(LINKAGE);
		//     point = Linkage?.POINT || 0;
		//     if (props.formDmodelValueata[FIELD]) props.modelValue[FIELD] = props.modelValue[FIELD].toFixed(point) * 1;
		//   } catch (err) {
		//     console.error("Error:POINT解析", err);
		//   }
		// }
	}
	/** 级联计算 */
	const numberBlur = config => {
		let {
			FIELD,
			LINKAGE,
			SLOTCFG
		} = config

		// 最小值
		if (SLOTCFG && SLOTCFG.includes("MIN")) {
			try {
				let slotConfig = JSON.parse(SLOTCFG)
				if (Number(props.modelValue[FIELD]) < Number(slotConfig.MIN)) props.modelValue[FIELD] = Number(
					slotConfig.MIN)
			} catch (err) {
				console.error("Error:number-MIN解析", err);
			}
		}

		if (!LINKAGE || /DAYCALC|DAYSTAGE/.test(LINKAGE)) return;
		// 小数点控制
		if (/POINT/.test(LINKAGE)) {
			try {
				const {
					POINT = 0
				} = JSON.parse(LINKAGE);
				// props.modelValue[FIELD] = !props.modelValue[FIELD] ? 0 : Number(props.modelValue[FIELD].toFixed(POINT));
				props.modelValue[FIELD] = !props.modelValue[FIELD] ? 0 : Number(props.modelValue[FIELD]).toFixed(
				POINT);
			} catch (err) {
				console.error("Error:POINT解析", err);
			}
		}
		// 计算
		if (/CALC/.test(LINKAGE)) {
			try {
				const {
					CALC,
					POINT = 2
				} = JSON.parse(LINKAGE);
				const calcArr = CALC.split("&");
				let value = Number(props.modelValue[FIELD])
				props.modelValue[FIELD] = Number(value.toFixed(POINT))
				for (let i = 0; i < calcArr.length; i++) {
					const [equ, res] = calcArr[i].split("=");
					const num = calcNUM(equ);
					props.modelValue[res] = Math.round(num * 10 ** POINT) / 10 ** POINT;
				}
			} catch (err) {
				console.error("Error:CALC解析", err);
			}
		}

	}

	function calcNUM(equ) {
		try {
			const Data = props.modelValue;
			return evilFn(Data, equ)
		} catch (err) {
			console.warn("Err:运算错误", err);
		}
	}
	/** 级联清空 */
	const cleanEvent = config => {
		let {
			LINKAGE
		} = config;
		if (!LINKAGE) return;
		if (LINKAGE.includes("CLEAN")) {
			try {
				let newObjLinkage = JSON.parse(LINKAGE),
					cleanArr = newObjLinkage.CLEAN.split(",");
				if (!cleanArr.length) return
				cleanArr.forEach((item) => {
					props.modelValue[item] = "";
				});
			} catch (err) {
				console.error("Error:级联控制是否必填异常了", err);
			}
		}
	}

	/** 时间选择 */
	const TimePickShow = ref(false)
	const TimePickValue = ref("")
	const TimePickType = ref("")
	const TimePickConfig = ref({})
	const TimePickParams = ref({
		year: true,
		month: true,
		day: true,
		hour: true,
		minute: true,
		second: true
	})
	const openTimePick = (type, config) => {
		TimePickValue.value = props.modelValue[config.FIELD] || GetDateAfter(0, type)
		if (props.detail) return
		if (TimePickConfig.value.BILLNO == config.BILLNO) return TimePickShow.value = true
		TimePickType.value = type
		TimePickConfig.value = config
		switch (type) {
			case "time":
				TimePickParams.value = {
					year: false,
					month: false,
					day: false,
					hour: true,
					minute: true,
					second: true
				}
				break;
			case "date":
				TimePickParams.value = {
					year: true,
					month: true,
					day: true,
					hour: false,
					minute: false,
					second: false
				}
				break;
			default:
				TimePickParams.value = {
					year: true,
					month: true,
					day: true,
					hour: true,
					minute: true,
					second: true
				}
				break;
		}
		TimePickShow.value = true
	}
	const setTimePickValue = val => {
		console.log(val)
		let {
			year,
			month,
			day,
			hour,
			minute,
			second
		} = val
		let timeval = ""
		switch (TimePickType.value) {
			case "time":
				timeval = `${hour}:${minute}:${second}`
				break;
			case "date":
				timeval = `${year}-${month}-${day}`
				break;
			default:
				timeval = `${year}-${month}-${day} ${hour}:${minute}:${second}`
				break;
		}



		if (!disabledDate(timeval, TimePickConfig.value)) {
			props.modelValue[TimePickConfig.value.FIELD] = timeval
			emit("update:modelValue", props.modelValue)
		}
	}

	const disabledDate = (time, config) => {
		console.log(time, config)
		let {
			OTHER
		} = config;
		if (!OTHER) return false;
		try {
			let cf = JSON.parse(OTHER);
			const date = new Date();

			// 判断是否需要设置区间的禁用
			// if (cf?.minVar.includes('Fixed')) {
			//   let minValue = cf.minVar.replace('Fixed=', '');
			//   if (cf?.maxVar && cf.maxVar.includes('Fixed')) {
			//     let maxValue = cf.maxVar.replace('Fixed=', '');
			//     return time.getTime() < new Date(minValue).getTime() || time.getTime() > new Date(maxValue).getTime()
			//   }
			//   return time.getTime() < new Date(minValue).getTime()
			// }

			// if (cf?.minVar.includes('Var')) {
			//   let row = props.formData;
			//   let minVarID = cf.minVar.replace('Var=', ''), minVarIDVal = minVarID ? row[minVarID] : GetDateAfter(0);
			//   if (cf.maxVar && cf.maxVar.includes('Var')) {
			//     let maxVarID = cf.maxVar.replace('Var=', ''), maxVarIDVal = maxVarID ? row[maxVarID] : GetDateAfter(0);
			//     return time.getTime() < new Date(minVarIDVal).getTime() || time.getTime() > new Date(maxVarIDVal).getTime()
			//   }
			//   return time.getTime() < new Date(minVarIDVal).getTime()
			// }

			// if (cf.hasOwnProperty('minVar') && cf.hasOwnProperty('maxVar')) {
			//   let minVal = Number.isNaN(parseInt(cf.minVar)) ? props.formData[cf.minVar] : GetDateAfter(parseInt(cf.minVar * 1 - 1));
			//   let maxVal = Number.isNaN(parseInt(cf.maxVar)) ? props.formData[cf.maxVar] : GetDateAfter(parseInt(cf.maxVar * 1 + 1));
			//   if (Number.isNaN(parseInt(cf.minVar))) {
			//     let ccminVal = new Date(props.formData[cf.minVar])
			//     let minVarIDVal = ccminVal.setDate(ccminVal.getDate() - 1)
			//     minVal = minVarIDVal
			//   }
			//   return time.getTime() < new Date(minVal).getTime() || time.getTime() > new Date(maxVal).getTime()
			// } else 
			if (cf.hasOwnProperty('minVar')) { // 有最小日期限制
				// 判断是否是变量，还是数字 如果是NaN  说明是变量值
				let minVal = null
				if (Number.isNaN(parseInt(cf.minVar))) {
					let ccminVal = new Date(props.modelValue[cf.minVar])
					let minVarIDVal = ccminVal.setDate(ccminVal.getDate() - 1)
					minVal = minVarIDVal
				} else {
					minVal = GetDateAfter(parseInt(cf.minVar * 1 - 1))
				}
				console.log('设置的日期', new Date(minVal).getTime())
				console.log('选择的日期', new Date(time).getTime())
				// if (minVal) return time.getTime() < new Date(minVal).getTime();
				if (minVal && new Date(time).getTime() <= new Date(minVal).getTime()) {
					uni.showToast({
						title: '所选日期不能早于' + timeFormat(new Date(minVal)),
						icon: 'none',
					})
					return true
				}
				// } else if (cf.hasOwnProperty('maxVar')) { // 只限制最大日期
				//   let maxVal = Number.isNaN(parseInt(cf.maxVar)) ? props.formData[cf.maxVar] : GetDateAfter(parseInt(cf.maxVar * 1 + 1));
				//   if (maxVal) return time.getTime() > new Date(maxVal).getTime()
				return false
			}
		} catch (err) {
			console.error("日期的禁用条件判断", err);
			return true;
		}
	};

	/** 选择 相关 */
	const SelectKey = ref("")
	const SelectShow = ref(false)
	const SelectDefaultValue = ref([])
	const SelectList = ref([])
	// const SelectConfig = computed(() => useSelectStore.rowConfig)
	const SelectConfig = ref({})
	const SelectValueTo = ref({})
	const openSelect = config => {
		if (props.detail) return
		// if (SelectConfig.value.BILLNO == config.BILLNO) return TimePickShow.value = true
		let {
			FIELD,
			LABEL,
			CONTROLS,
			OTHER
		} = config
		SelectConfig.value = config
		try {
			let LinePage = ["ExSelectSearch", "ExSelectMutiple"],
				TreePage = ["ExSelectGroup"],
				BlockPage = ["ExSelectTable", "ExSelectModal", "ExModalTable"];
			if (CONTROLS == 'ExSelect') {
				SelectKey.value = FIELD
				SelectList.value = EnumData.value[FIELD]
				let index = SelectList.value.findIndex(el => el.VALUE == props.modelValue[FIELD])
				index = index < 0 ? 0 : index
				SelectDefaultValue.value = [index]
				SelectShow.value = true
			} else {
				let otherConfig = OTHER.includes('{') ? JSON.parse(OTHER) : null
				otherConfig = Array.isArray(otherConfig) ? otherConfig[0] : otherConfig
				SelectValueTo.value = otherConfig ? otherConfig.setvalue : null
				uni.$off("Select")
				uni.$once("Select", res => {
					selectChange(res, config)
				})
				const forValue = mapFormValue(otherConfig?.relyOn)
				useForm.setConfig({
					title: "选择" + LABEL,
					url: otherConfig.url,
					params: {
						...otherConfig.params,
						...forValue
					},
					mutiple: CONTROLS == 'ExSelectMutiple',
					MENUID: props.MODULEID,
					PAGEID: props.PAGEID
				}).then(() => {
					if (LinePage.includes(CONTROLS)) {
						uni.navigateTo({
							url: '/pages/common/select/line'
						})
					} else if (TreePage.includes(CONTROLS)) {
						uni.navigateTo({
							url: '/pages/common/select/tree?Mutiple=false'
						})
					} else if (BlockPage.includes(CONTROLS)) {
						// uni.navigateTo({ url: '/pages/common/select/block' })
						const {
							menuid,
							pageid,
							setvalue
						} = JSON.parse(OTHER)
						let setvalueConfig = typeof setvalue === "object" ? setvalue : JSON.parse(setvalue)
						getApp().globalData.activeMenuID.MODULEID = menuid
						getApp().globalData.activeMenuID.PAGEID = pageid
						if (config.SLOTCFG.includes('{')) { // 跳车辆
							let protData = config.SLOTCFG ? JSON.parse(config.SLOTCFG) : null
							useForm.setCarQueryData(protData)
							uni.navigateTo({
								url: `/pages/common/list/list_record?title=选择${LABEL}&flag=sub`
							})
						} else {
							uni.navigateTo({
								url: '/pages/common/select/block'
							})
						}
						uni.$off("Select")
						uni.$once("Select", res => {
							for (const key in setvalueConfig) {
								if (!setvalueConfig[key]) continue
								// modelValue[key] = res[setvalueConfig[key]]
								props.modelValue[key] = res[setvalueConfig[key]]
							}
						})

					}
				})
			}
		} catch (error) {
			uni.showToast({
				title: LABEL + "解析错误222:" + error,
				icon: "none",
				mask: true
			})
		}
	}
	const selectChange = (val, config) => {
		if (!config || JSON.stringify(config) == '{}') return false
		const {
			FIELD,
			CONTROLS,
			LINKAGE,
			OTHER,
			SLOT
		} = config;
		let data = Array.isArray(val) ? [] : null;
		if (val != "" & val != null) {
			switch (CONTROLS) {
				case "ExSelectSearch":
				case "ExSelectMutiple":
				case "ExSelectGroup":
				case "ExRegion":
				case "ExSelectTable":
				case "ExSelectModal":
				case "ExModalTable":
					data = val;
					props.modelValue[FIELD] = val == null ? '' : Array.isArray(val) ? val.map(el => el.VALUE || el
						.BILLNO).join(",") : val.VALUE || val.BILLNO
					if (CONTROLS == 'ExSelectMultiple' || CONTROLS == 'ExSelectMutiple' || CONTROLS == 'ExRegion')
						setSelectMutipleValue(FIELD, val);
					break;
				case "ExArea":
					let [province, city, county] = val.detail.value;
					let areaData = {
						data: `${province.value},${city.value},${county.value}`,
						dataName: `${province.text},${city.text},${county.text}`,
						province: province.value,
						provinceName: province.text,
						city: city.value,
						cityName: city.text,
						county: county.value,
						countyName: county.text
					}
					props.modelValue[FIELD] = areaData.dataName
					props.modelValue[FIELD + 'NAME'] = areaData.dataName
					data = areaData;
					break;
			}

		} else {
			setSelectMutipleValue(FIELD, []);
		}
		if (LINKAGE) {
			cleanEvent(config);
			numberBlur(config);
			// DateCalc(config);
			// SelectChangeAfter(config, val)
		}
		setSelectValue(data);
		emit("update:modelValue", props.modelValue)
		emit("select", {
			id: FIELD,
			query: SLOT == 1 ? true : false,
			config,
			value: val,
			data,
			valueTo: SelectValueTo.value,
		});
	}
	const setSelectValue = data => {
		console.log(999, SelectValueTo.value);
		if (!SelectValueTo.value || JSON.stringify(SelectValueTo.value) == '{}') return
		for (const key in SelectValueTo.value) {
			if (data != null) {
				if (Array.isArray(data)) {
					props.modelValue[key] = data.length > 0 ? data.map(el => el[SelectValueTo.value[key]]).join(",") :
						""
				} else {
					props.modelValue[key] = data[SelectValueTo.value[key]]
				}
			} else {
				props.modelValue[key] = ""
			}
		}
		SelectValueTo.value = {}
	}
	/**  Switch组件 Change */
	const SwitchChange = config => {
		if (config.LINKAGE) {
			cleanEvent(config);
			numberBlur(config);
			// DateCalc(config);
		}
	};
	/** 多选组件 回写值 */
	const setSelectMutipleValue = (id, val) => {
		let obj = {}
		obj[id] = val.join(",")
		Object.assign(props.modelValue, obj)
	};
	const setDictValue = val => {
		let [res] = val, {
			value
		} = res;
		props.modelValue[SelectKey.value] = value
		const {
			FIELD,
			CONTROLS,
			REVERFIELD
		} = SelectConfig.value;
		if (REVERFIELD && (CONTROLS == 'ExSelect' || CONTROLS == 'ExSelectMultiple')) props.modelValue[REVERFIELD] =
			selectDictLabel(EnumData.value?.[FIELD], value) || ""; // 给字典回填名称
		emit("update:modelValue", props.modelValue)
	}
	const onnodeclick = e => {}
	/** 根据 config & form 合成 表单  */
	function mapFormValue(config) {
		if (!config || JSON.stringify(config) == '{}') return {}
		let form = {}
		for (const key in config) {
			form[key] = getFormValue(config[key])
		}
		return form
	}
	// 赋值用户信息
	function setUserinfoData(val = '') {
		if (val == null || val == '' || !val.includes("U$")) return val
		let Id = val.substring(2, val.length)
		// const Ids = ["ORGNAME", "PK_ORG", "GROUOPNAME", "PK_GROUP", "DEPTNAME", "PK_DEPT", "USERNAME", "BILLNO"]
		// if (!Ids.includes(Id)) return ""
		const UserInfo = useUserStore().userInfo
		if (!UserInfo) return ""
		return UserInfo[Id]
	}
	/** 获取表单值 */
	function getFormValue(config) {
		if (!config) return ""
		let val = ""
		if (config.includes("M$")) {
			let newKey = config.slice(2, config.length)
			val = props.MainData[newKey]
		} else if (config.includes("U$")) {
			val = setUserinfoData(config)
		} else {
			val = props.modelValue[config]
		}
		return val
	}
	/** 查找树结构中的数据 */
	function treeFind(tree, func, found = {
		value: false
	}) {
		for (const data of tree) {
			if (func(data)) {
				found.value = true;
				return data;
			}
			if (data.CHILDREN || data.children) {
				const res = treeFind(data.CHILDREN || data.children, func, found);
				if (res) return res;
				if (found.value) found.value = false;
			}
		}
		return null;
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
					latLon = res.latitude + ',' + res.longitude,
					key = cfg.FIELD,
					ysKey = cfg.REVERFIELD
				props.modelValue[key] = address
				props.modelValue[keysKeyy] = latLon
				// latitude.value = res.latitude
				// longitude.value = res.longitude
			},
			fail: (err) => {
				console.error("address:", err)
			},
		});
	}

	/** 重置表单 */
	const resetForm = () => {
		if (!formRef) return;
		formRef.value.resetFields();
	}
	const submitForm = () => {
		//  if (!formRef) return false;
		//  return new Promise((resolve) => {
		//    formRef.value.validate((valid) => {
		//      console.log("compontnet:form:valid", !valid);
		//      if (!valid) return;
		//      Object.assign(props.formData, encryData.value);
		//      resolve(valid);
		//    });
		//  }); 

		let code
		formRef.value.validate(valid => {
			if (valid) {
				// this.submitEvent()
				console.log('验证通过');
				code = true
				// this.$emit('submitEvent', true)
			} else {
				console.log('验证失败');
				code = false
			}
		});
		return code
	};

	onMounted(() => {
		rules.value = getRules(props.config)
		formRef.value.setRules(rules.value)
	})

	defineExpose({
		type: "Form",
		setRulesItemRequired,
		resetForm,
		submitForm
	});
</script>
<style lang="scss" scoped>
	:deep(.u-form-item) {
		padding: 10rpx 0;
	}

	:deep(.u-form-item--left__content__label) {
		line-height: 1.1;
		font-size: 26rpx;
		font-weight: 400;
		color: #0a0a0a;
	}

	:deep(.u-border-bottom:after) {
		border-color: #b6b6b6;
	}

	.form {
		box-sizing: border-box;
		background-color: #f2f2f2;

		&-item-value {
			width: 100%;
			min-height: 70rpx;
			display: flex;
			align-items: center;
			flex-direction: row;

			.icon {
				color: $primary;
				font-size: 24prx;
			}
		}

		.select-input {
			flex: 1;
			min-height: 70rpx;
		}

		:deep(.u-form-item__message) {
			text-align: right !important;
		}

		.tabName {
			// margin-top: 20rpx;
			background-color: #fff;
			padding: 30rpx;
		}

		:deep(.uni-input-placeholder) {
			font-size: 28rpx !important;
			font-weight: 400 !important;
			color: rgba(14, 14, 14, 0.6) !important;
			text-align: right !important;
		}

		:deep(.select-input, .form-item-value, .uni-input-wrapper, .uni-input-input) {
			text-align: right !important;
		}

		:deep(.uni-input-input) {
			text-align: right !important;
		}

		.msgVal {
			font-size: 28rpx !important;
			font-weight: 400 !important;
			color: rgba(14, 14, 14, 0.6) !important;
			text-align: right !important;
		}
	}

	.video-wrap {
		width: 100%;
		display: flex;
		justify-content: flex-end;
	}

	.tr {
		text-align: right;
	}

	.u-radio-group {
		width: 100%;
	}

	:deep(.showImg) {
		width: 100%;
		height: auto;
	}
</style>
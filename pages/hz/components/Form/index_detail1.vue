<template>
	<div class="form">
		<u-form :model="modelValue" ref="formRef">
			<view v-for="Gi in groupConfig" :key="Gi.BILLNO" class="tabName">
				<view :id="Gi.FIELD" class="title  mb-20">
					{{ Gi.LABEL }}
				</view>
				<view class="matter">
					<template v-for="Ci in Gi.CHILDREN" :key="Ci.BILLNO">
						<div v-if="Ci.CONTROLS == 'subTable' ">

						</div>

						<!-- ExTabs  -->
						<template v-else>
							<u-form-item class="from " :class="Ci.COL == '6'?'val1':'val2'" :prop="Ci.FIELD"
								:borderBottom='false' v-if="calcSHOW(Ci)">
								<!-- 过滤掉列表 -->
								<view class="label">
									{{ Ci.LABEL }}
								</view>
								<view class="value">
									<view v-if="Ci.CONTROLS == 'ExSelect'">
										
										{{selectDictLabel(EnumData[Ci.FIELD], modelValue[Ci.FIELD])}}
									</view>
									<view class="" v-else>
										
										<div class="define-append"
											v-if="Ci.SUFFIX && Ci.SUFFIX != '' && modelValue[Ci.FIELD]">
											{{ setSuffix(modelValue, Ci) }}
										</div>
										
										
									
										<div v-else>
											<div v-if="Ci.VTYPE=='exNum'">
												{{selectDictLabel(EnumData[Ci.FIELD], modelValue[Ci.FIELD])}}
											</div> 
											<div v-else>
												
												
												{{ modelValue[Ci.FIELD] }}
											</div>
											
												
											
										</div>
									</view>
								</view>


							</u-form-item>
						</template>


					</template>

				</view>

			</view>
		</u-form>


		<!-- 时间弹出层 -->
		<u-picker v-model="TimePickShow" mode="time" :default-time="TimePickValue" :params="TimePickParams"
			@confirm="setTimePickValue"></u-picker>
		<!-- 选择弹出层  -->
		<u-select v-model="SelectShow" mode="single-column" :default-value="SelectDefaultValue" :list="SelectList"
			label-name="LABEL" value-name="VALUE" @confirm="setDictValue"></u-select>
	</div>
</template>

<script setup>
	import {
		ref,
		reactive,
		computed,
		watch,
		onMounted,
		getCurrentInstance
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
	import Plate from "@/components/Plate"
	import ImagePreview from "@/components/Upload/preview"
	import FileUpload from "@/components/Upload/file"
	import ImageUpload from "@/components/Upload/img"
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

	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
	const emit = defineEmits(["update:modelValue", "select", "copyto", "upload", "filedown"]);
	const formRef = ref(null)
	const rules = ref({})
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
					FIELD: el.FIELD,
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
		// 小数点控制
		if (LINKAGE && LINKAGE.includes("POINT")) {
			try {
				let Linkage = JSON.parse(LINKAGE);
				point = Linkage?.POINT || 0;
				if (props.formDmodelValueata[FIELD]) props.modelValue[FIELD] = props.modelValue[FIELD].toFixed(point) *
					1;
			} catch (err) {
				console.error("Error:POINT解析", err);
			}
		}
	}
	/** 级联计算 */
	const numberBlur = config => {
		let {
			FIELD,
			LINKAGE
		} = config
		if (!LINKAGE || /DAYCALC|DAYSTAGE/.test(LINKAGE)) return;
		// 小数点控制
		if (/POINT/.test(LINKAGE)) {
			try {
				const {
					POINT = 0
				} = JSON.parse(LINKAGE);
				props.modelValue[FIELD] = !props.modelValue[FIELD] ? 0 : Number(props.modelValue[FIELD].toFixed(
					POINT));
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
		props.modelValue[TimePickConfig.value.FIELD] = timeval
		emit("update:modelValue", props.modelValue)
	}

	/** 选择 相关 */
	const SelectKey = ref("")
	const SelectShow = ref(false)
	const SelectDefaultValue = ref([])
	const SelectList = ref([])
	// const SelectConfig = computed(() => useSelectStore.rowConfig)
	const SelectConfig = ref({})
	const SelectValueTo = ref({})
	const openSelect = config => {
		console.log(config)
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
				let otherConfig = JSON.parse(OTHER)
				otherConfig = Array.isArray(otherConfig) ? otherConfig[0] : otherConfig
				console.log("🚀 ~ file: index.vue:505 ~ openSelect ~ otherConfig:", otherConfig)
				SelectValueTo.value = otherConfig.setvalue
				uni.$off("Select")
				uni.$once("Select", res => {
					console.log("form:openSelect:数据1", res);
					selectChange(res, config)
					LOADFORM(config);
				})
				const forVtalue = mapFormValue(otherConfig?.relyOn)
				console.log("forVtalue", forVtalue)
				useForm.setConfig({
					title: "选择" + LABEL,
					url: otherConfig.url,
					params: {
						...otherConfig.params
					},
					mutiple: CONTROLS == 'ExSelectMutiple',
					MENUID: props.MODULEID,
					PAGEID: props.PAGEID
				}).then(() => {
					if (LinePage.includes(CONTROLS)) {
						uni.navigateTo({
							url: '/pages/hz/common/select/line'
						})
					} else if (TreePage.includes(CONTROLS)) {
						uni.navigateTo({
							url: '/pages/hz/common/select/tree?Mutiple=false'
						})
					} else if (BlockPage.includes(CONTROLS)) {
						console.log("OTHER", OTHER);
						const {
							menuid,
							pageid,
							relyOn,
							setvalue
						} = JSON.parse(OTHER)
						let setvalueConfig = JSON.parse(setvalue)
						getApp().globalData.activeMenuID.MODULEID = menuid
						getApp().globalData.activeMenuID.PAGEID = pageid

						// let protData = {   // 增加车辆列表需要的参数
						//  CRSCLASS:props.modelValue.CRSCLASS || ''
						// }
						// let protData = config.SLOTCFG?JSON.parse(config.SLOTCFG):{}
						// useForm.setCarQueryData(protData)
						uni.navigateTo({
							url: `/pages/common/list/list_record?title=选择${LABEL}&flag=sub`
						})
						uni.$off("Select")
						uni.$once("Select", res => {
							console.log("form:openSelect:数据2", res);
							console.log("setvalueConfig:数据2", setvalueConfig);
							// getApp().globalData.activeMenuID.MODULEID = "MU231130338935"
							// getApp().globalData.activeMenuID.PAGEID = "PG231130743530"

							for (const key in setvalueConfig) {
								if (!setvalueConfig[key]) continue
								// modelValue[key] = res[setvalueConfig[key]]
								props.modelValue[key] = res[setvalueConfig[key]]
								console.log(key, res[setvalueConfig[key]])
							}
						})

					}
				})
			}
		} catch (error) {
			uni.showToast({
				title: LABEL + "解析错误:" + error,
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


		console.log("config", config);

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
					props.modelValue[FIELD] = val == null ? '' : Array.isArray(val) ? val.map(el => el.LABEL || el
						.VALUE).join(",") : val.LABEL || val.VALUE

					// if (CONTROLS == 'ExSelectMultiple' || CONTROLS == 'ExSelectMutiple' || CONTROLS == 'ExRegion') setSelectMutipleValue(FIELD, val);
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
					props.modelValue[FIELD] = areaData.data
					data = areaData;
					break;
			}

		} else {
			setSelectMutipleValue(FIELD, []);
		}
		if (LINKAGE) {
			cleanEvent(config);
			numberBlur(config);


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

	/** 级联 */
	const LOADFORM = config => {
		let {
			LINKAGE
		} = config;


		if (!LINKAGE) return;
		if (LINKAGE.includes("LOADFORM")) {
			let otherConfig = JSON.parse(LINKAGE)
			console.log("otherConfig", otherConfig.LOADFORM);


			const forVtalue = mapFormValue(otherConfig?.LOADFORM.relyOn)
			getDetail(otherConfig.LOADFORM.url, forVtalue);

		}
	}

	const getDetail = (queryUrl, forVtalue) => {
		console.log("queryUrl", queryUrl);
		console.log("forVtalue", forVtalue);
		let data = {
			...forVtalue
		}
		console.log("data", data);

		global.$axios(queryUrl, data).then(res => {


			for (const key in props.modelValue) {

				// modelValue[key] = res[setvalueConfig[key]]
				// props.modelValue[key] = res.RESULT[key]
				props.modelValue[key] = res.RESULT[key]
				console.log("111111", key, res.RESULT[key]);
			}
			// for (const key in props.modelValue) {
			// 	if (!props.modelValue[key]) continue
			// 	// modelValue[key] = res[setvalueConfig[key]]
			// 	props.modelValue[key] = res[setvalueConfig[key]]
			// 	console.log(key, res[setvalueConfig[key]])
			// }
			//
		}).catch(err => {})
	}


	const setSelectValue = data => {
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
			console.log("key", props.modelValue);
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
				console.log("address:", props.modelValue)
			},
			fail: (err) => {
				console.log("address:", err)
			},
		});
	}

	/** 重置表单 */
	const resetForm = () => {
		if (!formRef) return;
		formRef.value.resetFields();
	}
	const submitForm = () => {
		// console.log(formRef)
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


	.matter {
		justify-content: space-between;
		display: flex;
		flex-wrap: wrap;

	}


	.ExSwitch {
		margin-left: 20rpx;
	}

	.ExRadio {
		width: 190rpx;
	}

	.form {
		box-sizing: border-box;
		background-color: #F2F2F2;
		
		.val1 {
			width: 48%;
		}

		.val2 {
			width: 100%;
		}


		.tabName {
			
			padding-left: 30rpx;
			padding-right: 30rpx;
			padding-bottom: 30rpx;
			background-color: #fff;
		}
		
		.label {
			padding-top: 3rpx;
			display: inline-block;
			width: 120rpx;
			font-size: 24rpx;
			text-align: justify;
			text-align-last: justify;
			font-family: PingFang SC;
			font-weight: 400;
			color: #888888;
			line-height: 40rpx;

		}

		.value {
			width: 500rpx;
			margin-left: 20rpx;
			padding-top: 3rpx;
			font-size: 24rpx;
			font-family: PingFang SC;
			font-weight: 400;
			color: #3A3A3A;
			line-height: 32rpx;
		}

		.title {
			font-size: 32rpx;
			color: #333;
			font-weight: bold;
		}


		:deep(.uni-input-placeholder) {
			font-size: 28rpx !important;
			font-weight: 400 !important;
			color: rgba(14, 14, 14, 0.6) !important;
			text-align: left;
		}

		:deep(.select-input, .form-item-value, .uni-input-wrapper, .uni-input-input) {
			text-align: left !important;
		}

		:deep(.uni-input-input) {
			text-align: left !important;
			height: 27rpx;
			font-size: 28rpx;
			font-family: PingFang SC;
			font-weight: 400;
			color: #040404;
		}

		.msgVal {
			font-size: 28rpx !important;
			font-weight: 400 !important;
			margin-right: 10rpx;
			color: rgba(14, 14, 14, 0.6) !important;
			text-align: left !important;
		}


	}

	//子表
</style>s
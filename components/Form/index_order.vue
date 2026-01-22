<template>
	<div class="form">
		<u-form :model="modelValue" ref="formRef">
			<template v-for="Ci in config">
				<div>
					<u-form-item :border-bottom="false" :prop="Ci.FIELD" v-if="calcSHOW(Ci) ">
						<div class="detail">
							<view class="title">
								<view class="ver-line"></view>
								<view class="title-desc">{{Ci.LABEL}} <text class="t-sm">{{Ci.SUFFIX}}</text></view>
							</view>
							<!-- ExTextarea 文本域  -->
							<template v-if="Ci.CONTROLS == 'ExTextarea'">
								<view class="textarea">
									<u-input v-model="modelValue[Ci.FIELD]" type="textarea" placeholder="请输入"
										:disabled="calcDISABLED(Ci)" auto-height
										:maxlength="Ci.MAXLENGTH == ''?200:Ci.MAXLENGTH" />
								</view>
							</template>
							<template
								v-else-if="Ci.CONTROLS == 'ExSelectSearch' || Ci.CONTROLS == 'ExSelectMutiple' || Ci.CONTROLS == 'ExSelectGroup' || Ci.CONTROLS == 'ExRegion' || Ci.CONTROLS =='ExSelectModal' || Ci.CONTROLS == 'ExSelectModal' || Ci.CONTROLS == 'ExModalTable'">
								<view class="select" @click="openSelect(Ci)">
									<u-input v-model="modelValue[Ci.FIELD]" placeholder="" disabled
										@click="openSelect(Ci)"></u-input>
									<!-- <div v-if="!detail" class="icon" @click="openSelect(Ci)">选择</div> -->
									<div class="msgVal" v-if="!detail">
										<image src="/static/mine/icon19.png" mode="" style="width:26rpx;height: 26rpx;">
										</image>
									</div>
								</view>
							</template>

							<!-- ExSelect 选择 -->
							<template v-else-if="Ci.CONTROLS == 'ExSelect'">
								<view classs="select">
									<div class="item-value" @click="openSelect(Ci)">
										{{selectDictLabel(EnumData[Ci.FIELD], modelValue[Ci.FIELD])}}
										<div class="msgVal" @click="openSelect(Ci)" v-if="!detail">
											<image src="/static/mine/icon19.png" mode=""
												style="width:26rpx;height: 26rpx;"></image>
										</div>
									</div>
								</view>
							</template>

							<!-- ExUpload 图片上传 -->
							<template v-else-if="Ci.CONTROLS == 'ExUpload'">
								<ImagePreview v-if="!isEdit || detail || calcDISABLED(Ci)"
									:src="modelValue[Ci.FIELD]" />
								<ImageUpload v-else v-model="modelValue[Ci.FIELD]" :headline=Ci.LABEL
									:limit="Ci.MAXLENGTH == '' ? 1 : Ci.MAXLENGTH * 1" :data="watermark" />
							</template>

							<!-- ExShowImage 图片预览 -->
							<template v-else-if="Ci.CONTROLS == 'ExShowImage'">
								<ImagePreview :src="modelValue[Ci.FIELD]" />
							</template>

							<!-- ExRadio 单选 -->
							<template v-else-if="Ci.CONTROLS == 'ExRadio'">
								<u-radio-group v-model="modelValue[Ci.FIELD]" @change="v=>selectChange(v,Ci)"
									width="50%">
									<u-radio v-for="item in EnumData[Ci.FIELD]" :key="item.VALUE"
										:name="item.VALUE">{{item.LABEL}}</u-radio>
								</u-radio-group>
							</template>

							<!-- ExRadio 打分 -->
							<template v-else-if="Ci.CONTROLS == 'grade'">
								<u-rate :count="5" v-model="modelValue[Ci.FIELD]"></u-rate>
							</template>

							<!-- ExMapAddRess 地图-地址 -->
							<template v-else-if="Ci.CONTROLS == 'ExMap'">
								<view class="address">
									{{modelValue[Ci.FIELD]}}
								</view>
							</template>

							<!-- ExDate 日期选择 -->
							<template v-else-if="Ci.CONTROLS == 'ExDate'">
								<view class="select" @click="openTimePick('date',Ci)">
									<u-input v-model="modelValue[Ci.FIELD]" disabled type="texst" placeholder=""
										readonly @click="openTimePick('date',Ci)" />
									<div class="msgVal" v-if=" !detail">
										<image src="/static/mine/icon19.png" mode="" style="width:26rpx;height: 26rpx;">
										</image>
									</div>
								</view>
							</template>
							
							
							<!-- 其他组件 -->
							<u-input v-else v-model="modelValue[Ci.FIELD]" type="text" placeholder="" disabled />

						</div>

					</u-form-item>
				</div>
			</template>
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
	import Plate from "@/components/Plate"
	import ImagePreview from "@/components/Upload/preview"
	import FileUpload from "@/components/Upload/file"
	import ImageUpload from "@/components/Upload/img_order"
	import md5Libs from "@/uni_modules/vk-uview-ui/libs/function/md5";
	import AreaData from "@/common/areadata"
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
		isEdit: {
			type: Boolean,
			default: true,
		},
	})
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


	const watermark = ref({});


	const mapEnumData = () => {
		let rowData = getEnum(props.config);
		getwatermark(props.config);
		EnumData.value = rowData;
console.log("watermark.value：",watermark.value)
	};


	/** 动态控制 显示 */
	const calcSHOW = computed(config => {
		return config => {
			if (!config) return false
			let {
				CONTROLS,
				ISSHOW,
				LINKAGE
			} = config
			if (LINKAGE && LINKAGE.includes("ISREQUIRE")) calcREQUIRE(config);
			if (ISSHOW == '1') return true
			try {
				if (ISSHOW == 2) {
					let Data = props.modelValue;
					if (LINKAGE && LINKAGE.includes("ISSHOW")) {
						let contj = JSON.parse(LINKAGE);		
						return evilFn(Data, contj.ISSHOW)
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
		// if (SelectConfig.value.BILLNO == config.BILLNO) return TimePickShow.value = true
		let {
			FIELD,
			LABEL,
			CONTROLS,
			OTHER
		} = config
		SelectConfig.value = config
		console.log('SelectConfig.value', SelectConfig.value);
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
				SelectValueTo.value = otherConfig.setvalue
				uni.$off("Select")
				uni.$once("Select", res => {
					console.log("form:openSelect:数据", res);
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

						let setvalueConfig = JSON.parse(setvalue)
						getApp().globalData.activeMenuID.MODULEID = menuid
						getApp().globalData.activeMenuID.PAGEID = pageid
						uni.navigateTo({
							url: `/pages/common/list/list_record?title=选择${LABEL}&flag=sub`
						})
						uni.$off("Select")
						uni.$once("Select", res => {
							console.log("form:openSelect:数据", res);
		
							// selectChange(res, config)
							for (const key in setvalueConfig) {
								// console.log(setvalueConfig[key])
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
			SLOT,
			REVERFIELD,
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
					props.modelValue[FIELD] = areaData.data
					data = areaData;
					break;
				case "ExRadio":
					if (REVERFIELD && CONTROLS == 'ExRadio')
						props.modelValue[REVERFIELD] = selectDictLabel(EnumData.value?.[FIELD], val); // 给字典回填名称
					emit("update:modelValue", props.modelValue)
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
		console.log(val);
		let [res] = val, {
			value
		} = res;
		props.modelValue[SelectKey.value] = value

		const {
			FIELD,
			CONTROLS,
			REVERFIELD
		} = SelectConfig.value;
		if (REVERFIELD && (CONTROLS == 'ExSelect' || CONTROLS == 'ExSelectMultiple'))
			props.modelValue[REVERFIELD] = selectDictLabel(EnumData.value?.[FIELD], value) || ""; // 给字典回填名称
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
	
	// 获取水印
	function getwatermark(config) {
		if (!Array.isArray(config)) return {}
		config.forEach(item => {
			let {
				FIELD,
				CONTROLS,
				OTHER
			} = item
			switch (CONTROLS) {
				case "ExUpload":
					if (!OTHER || JSON.stringify(OTHER) == '{}') return {}
					let otherConfig = JSON.parse(OTHER)			
					for (const key in otherConfig) {
						console.log("key:", key, otherConfig[key]);
						if (key == "LOCATION"){
							watermark.value[key] = otherConfig[key];
						}
						if (key == "WATERMARKTEXT"){
							watermark.value[key] = getFormValue(otherConfig[key]);
						}
					}
					break;
			}
		})
	}
	
	
	/** 是否包含 */
	const isCONTROLS = (controls) => {
		const result = props.config.findIndex(item => item.CONTROLS == controls)
		if (result != -1) {
			return true;
		} else {
			return false;
		}
	};
	
	/** 获取表单值 */
	function getFormValue(config) {
		if (!config) return ""
		let val = ""
		if (config.includes("M$")) {
			let newKey = config.slice(2, config.length)
			val = props.MainData[newKey]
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
		padding: 10rpx 0rpx;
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



	}

	.item-value {

		flex: 1;
		min-height: 85rpx;
		display: flex;
		margin: 20rpx;
		align-items: center;
		flex-direction: row;
		border: 1rpx solid #B0B0B0;
		border-radius: 12rpx;
		padding-left: 20rpx;
	}

	.msgVal {
		font-size: 28rpx !important;
		margin-right: 10rpx;
		color: rgba(14, 14, 14, 0.6) !important;
		text-align: left !important;
	}

	.detail {
		background-color: #ffffff;
		padding-bottom: 30rpx;
		border-radius: 20rpx;
		padding-top: 10rpx;
		padding-left: 20rpx;
		padding-right: 20rpx;
		padding-bottom: 20rpx;
		width: 670rpx;

		.title {
			box-sizing: border-box;
			width: 100%;
			padding: 10rpx 10rpx;
			display: flex;
			flex-direction: row;
			justify-content: flex-start;
			align-items: center;

			.ver-line {
				height: 30rpx;
				width: 8rpx;
				border-radius: 10rpx;
				background-color: #4e9d77;
			}

			.title-desc {
				font-size: 30rpx;
				color: #555555;
				margin-left: 16rpx;
				font-weight: bold;
			}
		}

		.textarea {
			border: 2rpx solid #b6b6b6;
			height: 200rpx;
			margin: 10rpx;
			padding: 10rpx;
			border-radius: 10rpx;
		}

		.select {

			flex: 1;
			min-height: 65rpx;
			display: flex;
			align-items: center;
			flex-direction: row;
			border: 1px solid #B0B0B0;
			border-radius: 12rpx;
			padding-left: 12rpx;
		}



		.address {
			min-height: 50rpx;
		}
	}
</style>
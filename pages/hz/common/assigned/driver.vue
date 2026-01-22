<template>
	<view class="driver">
		<view class="content" v-if="showMsg">
			<view class="content-item submitSuccessly">
				<view>
					<image src="/static/assigned/success.png" mode="" class="submitSuccessly-image"></image>
				</view>
				<view class="submitSuccessly-title">配载成功</view>
				<view class="submitSuccessly-msg">委托单：{{tableData[0].BILLNO}}</view>
				<view class="submitSuccessly-msg">将进行配置</view>
				<view class="submitSuccessly-btnList">
					<view v-if="false" class="submitSuccessly-btnList-detail" @click="goToDetails">查看详情</view>
					<view class="submitSuccessly-btnList-continue" @click="carryOn">继续配载</view>
				</view>
			</view>
		</view>
		<view v-else>
			<view class="content">
				<view class="content-item" :class="{'billsTop':pageFlae == 'bills' && index == 0}"
					v-for="(row,index) in tableData" :key="row.BILLNO">
					<view v-for="config in showCOLUMNS">
						<view v-if="config.VTYPE == 'ExOrder'" class="header disflex justify-sb">
							<view class="header-left">{{row[config.FIELD] || '' }}</view>


							<view class="header-rightText" v-if="row.ASSIGNMENTUNIT == 4">
								{{row.ENTRUSTNUM}}次
							</view>
						</view>
						<view v-if="config.VTYPE == 'ExOrder'" class="transverseLine mb-20"></view>
						<view v-else-if="config.VTYPE == 'ExJoint'" class="askfor">
							车辆要求：{{setExJoint(config.OTHER,row).newStr}}
						</view>
						<!-- 子表 -->
						<view v-else-if="config.VTYPE == 'ExSubtable'">
							<view class="" v-for="(subRow,subIndex) in row.SUBLIST">
								<view class="colorLump">
									<view class="colorLump-rowLine justify-sb">
										<view class="colorLump-title">
											{{subRow[setExSubtableSLOTCFG(config.SLOTCFG).left]}}
										</view>
										<template v-if="sysCode!='JDWL'">
											<view class="colorLump-rightText" v-if="row.ASSIGNMENTUNIT != 4">
												总量:{{subRow[setExSubtableSLOTCFG(config.SLOTCFG).arr[0]]}}
												余量:{{subRow[setExSubtableSLOTCFG(config.SLOTCFG).arr[1]]}}
											</view>
										</template>
									</view>
									<view class="colorLump-transverseLine"></view>
									<view class="colorLump-rowLine"
										v-for="subItem in setExSubtable(config.OTHER,row).list">
										<view class="colorLump-label">{{subItem.label}}：</view>
										<view class="colorLump-value">{{setExJoint(subItem,subRow,'sub')}}</view>
									</view>
								</view>
							</view>
						</view>
					</view>
					<view v-show="false" class="checkDetail" @click="goToDetails">
						查看详情
						<u-icon name="arrow-right"></u-icon>
					</view>
				</view>

				<view class="content-item customForm" v-for="(modelValue,index) in list">
					<view class="header disflex justify-sb">
						<view class="header-left">派车{{index+1}}</view>
						<view class="header-rightBtn" v-if="list.length>1" @click="del(index)">
							<image src="/static/assigned/del.png" mode="" class="header-image"></image>
							<text>删除</text>
						</view>
					</view>
					<view class="transverseLine"></view>
					<u-form :model="modelValue" ref="formRef" :label-width="200" class="form" :label-style="{
						fontSize: '24rpx',
						fontWeight: 500,
						color:' #000000'
					}">
						<template v-for="Ci in sConfig">
							<u-form-item :label="Ci.LABEL" :prop="Ci.FIELD" :required="Ci.ISREQUIRE == '1'"
								v-show="calcSHOW(Ci,modelValue)">

							<view v-if="Ci.CONTROLS == 'ExModalTable'" class="choose"
								@click="openSelect(Ci,modelValue)" :class="{'active':modelValue[Ci.FIELD]}">
								<text>{{modelValue[Ci.FIELD] || `请选择${Ci.LABEL}`}}</text>
								<text v-if="modelValue[Ci.FIELD] && modelValue[Ci.SUFFIX]"> |
									{{modelValue[Ci.SUFFIX]}}吨</text>
								<u-icon name="arrow-right" v-show="!modelValue[Ci.FIELD]"></u-icon>
							</view>
								<view v-else-if="Ci.CONTROLS == 'ExSelectSearch'" class="choose"
									@click="openSelect1(Ci,modelValue)" :class="{'active':modelValue[Ci.FIELD]}">
									<text>{{modelValue[Ci.FIELD] || `请选择${Ci.LABEL}`}}</text>
									<text v-if="modelValue[Ci.FIELD] && modelValue[Ci.SUFFIX]"> |
										{{modelValue[Ci.SUFFIX]}}吨</text>
									<u-icon name="arrow-right" v-show="!modelValue[Ci.FIELD]"></u-icon>
								</view>
								<!-- ExUpload 图片上传 -->
								<view class="amountInput" v-else-if="Ci.CONTROLS == 'ExUpload' || Ci.CONTROLS == 'ExUploadFile'">
									<ImageUpload  v-model="modelValue[Ci.FIELD]"
										:limit="1" />
								</view>
								
								<!-- ExNumber 数字输入框 -->
								<view v-else-if="Ci.CONTROLS == 'ExNumber'" class="amountInput">
									<u-input v-model="modelValue[Ci.FIELD]" type="digit" :placeholder="detail?'':'请输入'"
										@blur="setEncry(Ci)" :maxlength="Ci.MAXLENGTH == ''?200:Ci.MAXLENGTH" />
					
									<div class="define-append"
										v-if="Ci.SUFFIX && Ci.SUFFIX != '' && modelValue[Ci.FIELD]">
										{{ setSuffix(modelValue, Ci, false) }}</div>
								</view>

								<view class="" v-else-if="Ci.CONTROLS == 'ExDateTime' || Ci.CONTROLS == 'ExDate'">
									<uni-datetime-picker placeholder="请选择"
										:type="Ci.CONTROLS == 'ExDateTime'?'datetime' :'date' " :border="false"
										v-model="modelValue[Ci.FIELD]" start="2023-08-01" />
								</view>
								<view v-else-if="Ci.CONTROLS == 'ExNumberBox'" class="cound choose">
									<u-number-box v-model="modelValue[Ci.FIELD]" bg-color="#EBEBEB" size="32"
										color="#000" :min="1" :max="5"></u-number-box>
								</view>
								<view v-else-if="Ci.CONTROLS == 'ExSwitch'" class="amount">
									<switch :checked="modelValue[Ci.FIELD] == '1'"
										@change="changeSwitch($event,Ci.FIELD,index)" style="transform:scale(0.6)" />
								</view>
								<view v-else-if="Ci.CONTROLS == 'ExSelect'" class="amount">
									<div class="select-input" @click="openExSelect(Ci,index)">
										{{selectDictLabel(EnumData[Ci.FIELD], modelValue[Ci.FIELD]) || '请选择'+Ci.LABEL+'>' }}
									</div>
								</view>
								<view v-else-if="Ci.CONTROLS == 'ExTextBox'" class="amountInput">
									<u-input v-model="modelValue[Ci.FIELD]" type="text" :placeholder="detail?'':'请输入'"
										@blur="setEncry(Ci)" :maxlength="Ci.MAXLENGTH == ''?200:Ci.MAXLENGTH" />
									<view class="define-append"
										v-if="Ci.SUFFIX && Ci.SUFFIX != '' && modelValue[Ci.FIELD]">
										{{ setSuffix(modelValue, Ci, false) }}
									</view>
								</view>
							</u-form-item>
						</template>
						<template v-if="sysCode!='JDWL'">
							<template v-if="tableData.length && tableData[0].ASSIGNMENTUNIT != 4">
								<u-form-item :label="subRow.MATERIALNAME"
									v-for="(subRow,subIndex) in modelValue.MATERIALPARAMLIST">
									<view class="amount">
										<u-input v-model="modelValue.MATERIALPARAMLIST[subIndex].ENTRUSTNUM"
											placeholder="请输入" type="digit"
											laceholder-style="{fontSize:' 24rpx',fontWeight: 400,color: 'rgba(0, 0, 0, 0.8)',textAlign:'center'}"
											:custom-style="{
										background: '#EBEBEB',
										borderRadius: '17rpx',
										width:'160rpx',
										padding:'0 20rpx'
									}" />
										<!-- <view v-if="subRow.SUFFIX && subRow.SUFFIX != ''" style="margin-left: 20rpx;">{{subRow.SUFFIX}}
									</view> -->
										<!--   <view v-if="subRow.WTUNIT && subRow.WTUNIT != ''" style="margin-left: 20rpx;">
                      {{subRow.WTUNIT}}
                    </view> -->

										<view
											v-if="modelValue.MATERIALPARAMLIST[subIndex].TRANSUNIT && modelValue.MATERIALPARAMLIST[subIndex].TRANSUNIT != ''"
											style="margin-left: 20rpx;">
											{{modelValue.MATERIALPARAMLIST[subIndex].TRANSUNIT}}

										</view>

										<view class="amount-img" v-show="modelValue.MATERIALPARAMLIST.length>1"
											@click="delMaterial(index,subIndex)">
											<image src="/static/assigned/del.png" mode="" class="header-image"></image>
										</view>
									</view>
								</u-form-item>
							</template>
						</template>
					</u-form>
				</view>
			</view>

			<view class="driver-footer" v-if="pageFlae == 'tab02'">
				<template v-if="sysCode!='JDWL'">
					<view class="driver-footer-left" @click="addCar">添加车辆</view>
					<view class="driver-footer-right" @click="confirm">确认派车</view>
				</template>
				<view v-else class="driver-footer-right w100" @click="confirm">确认派车</view>
			</view>

			<view class="driver-footer" v-else>
				<view class="driver-footer-right w100" @click="$u.debounce(confirm , 500)">确认派车</view>
			</view>

			<!-- <view class="driver-footer bills" v-else-if="pageFlae == 'bills'">
				<view class="driver-footer-left">
					<text class="text">{{tableData.length}}单尾差,</text>
					<text class="text">合计：</text>
					<text class="text">{{totalWeight}}吨</text>
				</view>
				<template v-if="sysCode!='JDWL'">
					<view class="driver-footer-right" @click="confirm">确认派车</view>
				</template>
				<view v-else class="driver-footer-right" @click="stowage">确认派车</view>
			</view> -->


		</view>

		<u-modal v-model="showModel" title="确认配载" :title-style="{fontSize: '39rpx',fontWeight: bold,color: '#1B1C1E'}"
			:show-confirm-button="false">
			<view class="twiceAffirm">
				<view class="twiceAffirm-title">
					委托单：{{tableData[0].BILLNO}}
				</view>
				<view class="transverseLine mt-20 mb-20" v-if="isTailDifference"></view>
				<view class="twiceAffirm-warningMsg" v-if="isTailDifference">当前运量不够一车，可与其他尾差单进行合并配置。</view>
			</view>
			<view class="twiceAffirm-footer" v-if="isTailDifference">
				<u-button shape="square" class="twiceAffirm-footer-cancel" @click="stowage">确认派车</u-button>
				<u-button shape="square" class="twiceAffirm-footer-confirm" @click="goToBills">尾差配置</u-button>
			</view>
			<view class="twiceAffirm-footer" v-else>
				<u-button shape="square" class="twiceAffirm-footer-cancel" @click="showModel = false">取消</u-button>
				<u-button shape="square" class="twiceAffirm-footer-confirm" @click="stowage">配载</u-button>
			</view>
		</u-modal>
		<u-select v-model="SelectShow" mode="single-column" :default-value="SelectDefaultValue" :list="SelectList"
			label-name="LABEL" value-name="VALUE" @confirm="setDictValue"></u-select>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onReady,
		onBackPress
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
		getShowCol,
		getFormValue,
		getRules,
		getEnum
	} from '@/common/form.js'
	import {
		GetDateAfter,
		evilFn,
		formatDate,
		deepClone,
		selectDictLabel
	} from "@/common"
	// import {
	// 	selectDictLabel
	// } from "@/common/ruoyi";

	import ImageUpload from "@/components/Upload/img"
	import {
		setSuffix
	} from "@/common/index";

	import {
		mapState,
		mapActions
	} from 'pinia'
	import SendStore from '@/store/assigned.js'
	import lineVue from '../select/line.vue';
	const SendDetail = SendStore();
	const sysCode = ref(getApp().globalData.sysCode)
	const {
		proxy
	} = getCurrentInstance();
	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();

	import commonTable from "@/components/table";

	const showCOLUMNS = ref([])
	const allCOLUMNS = ref([])
	const tableData = ref([])
	const btnList = ref([])
	const allBUTTON = ref([])

	const showMsg = ref(false)
	const showModel = ref(false)

	// const form = ref({})
	const list = ref([])
	const sConfig = ref([])
	const rules = ref({})
	const modelValue = ref({})
	const formRef = ref(null)
	const PAGEID = ref(null)
	const pageFlae = ref('tab02')
	const totalWeight = ref(null)
	const BILLNO = ref("")
	import useFormStore from '@/store/form'
	const useForm = useFormStore()
	onLoad((options) => {
		PAGEID.value = options.PAGEID
		pageFlae.value = options.flag
		BILLNO.value = options.BILLNO
		// showCOLUMNS.value = SendDetail.$state.showCOLUMNS
		// allCOLUMNS.value = SendDetail.$state.allCOLUMNS
		tableData.value = SendDetail.$state.tableData
		btnList.value = SendDetail.$state.btnList
		console.log(888, SendDetail);
		getPageConfig()
	})
	onBackPress((e) => {
		if (e.from == 'backbutton') {
			uni.navigateBack({
				delta: pageFlae.value == 'bills' && showMsg.value == true ? 3 : 1
			});
			return true; //阻止默认返回行为
		}
	})
	const changeSwitch = (val, FIELD, index) => {
		list.value[index][FIELD] = val.detail.value ? '1' : '0'
	}
	/** 动态控制 显示 */
	const calcSHOW = computed((config, modelValue) => {
		return (config, modelValue) => {
			if (!config) return false
			let {
				ISSHOW,
				LINKAGE
			} = config
			// if (LINKAGE && LINKAGE.includes("ISREQUIRE")) calcREQUIRE(config, modelValue);
			if (ISSHOW == '1') return true
			try {


				// if (ISSHOW == 2) {
				let Data = modelValue
				if (LINKAGE && LINKAGE.includes("ISSHOW")) {
					let contj = JSON.parse(LINKAGE);
					console.log("ISSHOW:", contj.ISSHOW)
					// return evilFn(Data, contj.ISSHOW)
					return eval(contj.ISSHOW)
				}
				return false;
				// }
			} catch (error) {
				console.error("级联控制显示异常", error);
				return false;
			}
		}
	})
	/** 级联控制必填 */
	const calcREQUIRE = (config, modelValue) => {
		try {
			let contj = JSON.parse(config.LINKAGE);
			let Data = modelValue;
			// if (evilFn(Data, contj.ISREQUIRE)) props.rules[config.FIELD][0].required = true;
			if (evilFn(Data, contj.ISREQUIRE)) rules[config.FIELD][0].required = true;
		} catch (err) {
			console.error("级联控制必填异常", err);
		}
	}




	/** 枚举数据 */
	const EnumData = ref({});
	const mapEnumData = () => {
		// let rowData = getEnum(props.config);
		let rowData = getEnum(sConfig.value);
		EnumData.value = rowData;
	};

	/** 选择 相关 */
	const SelectKey = ref("")
	const SelectShow = ref(false)
	const SelectDefaultValue = ref([])
	const SelectList = ref([])
	// const SelectConfig = computed(() => useSelectStore.rowConfig)
	const SelectConfig = ref({})
	const SelectValueTo = ref({})

	const selectlistindex = ref(null)
	const openExSelect = (config, listIndex) => {
		let {
			FIELD,
			LABEL,
			CONTROLS,
			OTHER
		} = config
		SelectConfig.value = config
		try {
			if (CONTROLS == 'ExSelect') {
				SelectKey.value = FIELD
				SelectList.value = EnumData.value[FIELD]

				selectlistindex.value = listIndex
				// let index = SelectList.value.findIndex(el => el.VALUE == modelValue[FIELD])
				let index = SelectList.value.findIndex(el => el.VALUE == list.value[listIndex][FIELD])
				index = index < 0 ? 0 : index
				SelectDefaultValue.value = [index]
				SelectShow.value = true
			}
		} catch (error) {
			uni.showToast({
				title: LABEL + "解析错误:" + error,
				icon: "none",
				mask: true
			})
		}
	}

	const setDictValue = val => {
		let [res] = val, {
			value
		} = res;

		list.value[selectlistindex.value][SelectKey.value] = value
		const {
			FIELD,
			CONTROLS,
			REVERFIELD
		} = SelectConfig.value;
		// console.log(FIELD,REVERFIELD,CONTROLS)
		// console.log(selectDictLabel(EnumData.value?.[FIELD], value))
		if (REVERFIELD && (CONTROLS == 'ExSelect' || CONTROLS == 'ExSelectMultiple')) list.value[selectlistindex.value]
			[REVERFIELD] = selectDictLabel(EnumData.value?.[FIELD], value) || ""; // 给字典回填名称
		// if (FIELD && CONTROLS == 'ExSelect') modelValue.value[FIELD] = selectDictLabel(EnumData.value?.[FIELD], value) || ""; // 给字典回填名称
	}

	const openSelect = (config, modelValue) => {
		try {
			let {
				FIELD,
				LABEL,
				CONTROLS,
				OTHER
			} = config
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
				for (const key in setvalueConfig) {
					// console.log(setvalueConfig[key])
					if (!setvalueConfig[key]) continue
					modelValue[key] = res[setvalueConfig[key]]
				}
			})
		} catch (err) {
			console.error("openSelect失败", err);
		}
	}

	const delMaterial = (index, subIndex) => {
		console.log("index:", index)
		list.value[index].MATERIALPARAMLIST.splice(subIndex, 1)
	}


	const isTailDifference = ref(false)
	const LOADWEIGHT = ref(null)
	const TRANSURPLUS = ref(null)
	const confirm = () => {

		let err = ''
		list.value.forEach((itemwl, indexwl) => {
			console.log("list.value11:", itemwl.ISONLINE)
			if (itemwl.ISONLINE == 1) {
				console.log("list.value22:", itemwl.PROVIDER)
				if (itemwl.PROVIDER == "") {
					err = "服务方不能为空"

				}
			}

			itemwl.MATERIALPARAMLIST.forEach((item, index) => {
				if (item.ENTRUSTNUM == "") {
					err = "物料分配数量不能为空"
				}
				if (item.ENTRUSTNUM == 0) {
					err = "物料分配数量不能为0"
				}
			})

		})
		if (err != '') {
			return uni.showToast({
				title: err,
				icon: 'none'
			})
		}

		let hasPK_CAR = hasVal(list.value, 'PK_CAR')
		if (!hasPK_CAR) {
			return uni.showToast({
				title: '车辆不可为空～',
				icon: 'none'
			})
		}
		if (pageFlae.value != 'QR') {
			let hasPK_DRIVER = hasVal(list.value, 'PK_DRIVER')
			if (!hasPK_DRIVER) {
				return uni.showToast({
					title: '司机不可为空～',
					icon: 'none'
				})
			}
		}
		let hasSENDSTIME = hasVal(list.value, 'SENDSTIME')
		if (!hasSENDSTIME) {
			return uni.showToast({
				title: '预计开始时间不可为空～',
				icon: 'none'
			})
		}



		let PK_CARFlag = hasDuplicateField(list.value, 'PK_CAR')
		let PK_DRIVERFlag = hasDuplicateField(list.value, 'PK_DRIVER')
		if (PK_CARFlag) {
			return uni.showToast({
				title: '车辆不可重复～',
				icon: 'none'
			})
		}
		if (PK_DRIVERFlag) {
			return uni.showToast({
				title: '司机不可重复～',
				icon: 'none'
			})
		}

		// showModel.value = true
		// if (pageFlae.value == 'bills') return
		// LOADWEIGHT.value = list.value.reduce((sum, e) => sum + Number(e.LOADWEIGHT || 0), 0)
		// TRANSURPLUS.value = tableData.value[0].SUBLIST.reduce((sum, e) => sum + Number(e.TRANSURPLUS || 0), 0)
		// // if(LOADWEIGHT.value < tableData.value[0].SUBLIST[0].TRANSURPLUS || list.value.length > 1) return
		// // if (tableData.value[0].ASSIGNMENTUNIT == 4 || (LOADWEIGHT.value <= TRANSURPLUS.value || list.value.length > 1))
		// if (tableData.value[0].ASSIGNMENTUNIT != 1 && (LOADWEIGHT.value <= TRANSURPLUS.value || list.value.length > 1))
		//   return
		// isTailDifference.value = true

		//let newArr = JSON.parse(JSON.stringify(list.value))
		//SendDetail.setSendCarListFixation(newArr)
		stowage();
	}

	const addCar = () => {
		let aa = JSON.parse(JSON.stringify(modelValue.value))
		aa.BILLNO = tableData.value[0].BILLNO
		list.value.push(aa)
	}
	const del = (index) => {
		list.value.splice(index, 1)
	}
	const getPageConfig = () => {
		
		global.$u.api.getConifg({
			PAGEID: PAGEID.value
		}).then(res => {
			// commonData.value = res.RESULT
			const {
				COLUMNS,
				BUTTON,
				SLOTCFG,
				QUERY,
				MAINTABLE,
				SUBTABLE,
				PAGES
			} = res.RESULT
			showCOLUMNS.value = getShowCol(COLUMNS)
			allCOLUMNS.value = COLUMNS
			allBUTTON.value = BUTTON

			modelValue.value = JSON.parse(JSON.stringify(getForm(SUBTABLE[0].COLUMNS)))
			modelValue.value.MATERIALPARAMLIST = tableData.value[0].SUBLIST
			modelValue.value.MATERIALPARAMLIST = modelValue.value.MATERIALPARAMLIST.filter(ele => ele
				.ENTRUSTNUM != "0")
		    modelValue.value.BUSSTYPE = tableData.value[0].BUSSTYPE
					
		 
		    let aa = JSON.parse(JSON.stringify(modelValue.value))
			list.value.push(aa)
			list.value[0].BILLNO = tableData.value[0].BILLNO

			getDetail(SUBTABLE[0].SLOTCFG)
			sConfig.value = SUBTABLE[0].COLUMNS
			mapEnumData()
			rules.value = getRules(SUBTABLE[0].COLUMNS)
			uni.hideLoading()
		})
	}

	const carryOn = () => {
		uni.$emit('reload')
		showMsg.value = false
		// setTimeout(() => {
		uni.navigateBack({
			delta: pageFlae.value == 'bills' ? 3 : 1
		})
		// }, 100)
	}

	const goToDetails = () => {
		let detailBtn = btnList.value.filter(ele => ele.ACTION == 'DTL')
		if (detailBtn.length == 0) return uni.showToast({
			title: '暂无详情内容～',
			icon: 'none'
		})
		getApp().globalData.activeMenuID.PAGEID = detailBtn[0].PK_PAGE
		const {
			PAGEPATH
		} = detailBtn[0]
		return uni.navigateTo({
			// url: `/pages/common/detail/detail?BILLNO=${tableData.value[0].BILLNO}`
			url: (PAGEPATH ? PAGEPATH : '/pages/common/detail/detail') + `?BILLNO=${tableData.value[0].BILLNO}`
		})
	}

	function setExOrder(config, data) {
		try {
			const {
				YLNUM
			} = JSON.parse(config);

			console.log(YLNUM, data);
			return data[YLNUM]
		} catch (error) {
			console.log("setExOrder配置出错", error)
			return ''
		}
	}

	function setExJoint(config, data, flag = 'main') {
		try {
			let reg = new RegExp("[`~!@#$^&*()=|{}':;',\\[\\].<>《》/?~！@#￥……&*（）——|{}【】‘；：”“'。，、？ ]")
			let reg1 = new RegExp("[a-zA-Z0-9_\u4e00-\u9fa5]+")
			if (flag == 'main') {
				const {
					icon,
					id,
					label
				} = JSON.parse(config)
				let newarr = id.split(',')
				let newStr = ''
				newarr.forEach(item => {
					if (item.includes('$')) { //拼接变量
						let fileid = item.replace('$', '');
						newStr = newStr.concat(data[fileid])
					} else if (item.includes('#')) { //拼接字典
						let fileid = item.replace('#', '');
						let arr = allCOLUMNS.value.filter(ele => ele.FIELD == fileid)
						if (arr.length == 0) return
						if (arr[0].OTHER == '') return
						return newStr = newStr.concat(setArrToDictLabel(arr[0].OTHER, data[fileid]))
					} else {
						newStr = newStr.concat(item)
					}
				})
				return {
					icon: icon || 'car',
					newStr,
					label
				}
			} else if (flag == 'sub') {
				if (!config.id.includes('$')) return data[config.id]
				let newarr = config.id.split(',')
				let newStr = ''

				newarr.forEach(item => {
					let fileid = item.replace('$', '');
					let str = data[fileid] ? data[fileid] : reg.test(fileid) ? fileid : ''
					newStr = newStr.concat(str)
				})
				return reg1.test(newStr) ? newStr : '' //判断必须有个正常字符才显示
				// return newStr
			}
		} catch (error) {
			console.log("setExJoint配置出错", error)
		}
	}

	function setExSubtable(config, data) {
		try {
			const {
				list,
				progressBar
			} = JSON.parse(config)
			const newList = JSON.parse(list)
			return {
				list: newList,
				progressBar: progressBar,
			}
		} catch (error) {
			console.log("setExSubtable配置出错", error)
		}
	}

	function setExSubtableSLOTCFG(config) {
		try {
			const {
				left,
				right
			} = JSON.parse(config)
			let arr = right.split(',')
			return {
				left,
				arr
			}
		} catch (error) {
			console.log("setExSubtable配置出错", error)
		}
	}

	function hasDuplicateField(array, field) {
		const map = {};

		for (let i = 0; i < array.length; i++) {
			const value = array[i][field];
			if (map[value]) {
				return true;
			}
			map[value] = true;
		}

		return false;
	}

	function hasVal(array, field) {
		const map = {};

		for (let i = 0; i < array.length; i++) {
			// const value = array[i][field];
			if (!array[i][field]) {
				return false;
			}
			// if (map[value]) {
			//   return true;
			// }
			// map[value] = true;
		}

		return true;
	}

	const stowage = () => {



		let data = {
			"ISLEFTOVER": pageFlae.value == 'bills' ? 1 : 0,
			CARPARAMLIST: list.value,
			PARENTOBJ: tableData.value[0]
		}

		console.log("pageFlae.value:", pageFlae.value)
		const url = pageFlae.value == 'QR' ? '/oms/app/orderDeal/trustDriversByQR' : '/oms/app/orderDeal/trustDrivers'

		global.$axios(url, data, 'POST').then(res => {
			global.$_showToast('配载成功')
			setTimeout(() => {
				uni.$emit('reload')
				uni.navigateBack()
			}, 200)
		}).catch(err => {
			showModel.value = false
		})
	}

	const goToBills = () => {
		showModel.value = false
		SendDetail.setTableData(tableData.value)
		SendDetail.setSendCarList(list.value)
		// LOADWEIGHT.value < tableData.value[0].SUBLIST[0].TRANSURPLUS

		return uni.navigateTo({
			url: `/pages/hz/common/assigned/bills?id=${allBUTTON.value[0].PAGEPATH}&LOADWEIGHT=${LOADWEIGHT.value}&TRANSURPLUS=${TRANSURPLUS.value}&PAGEID=${PAGEID.value}`
		})

	}


	const getDetail = (queryUrl) => {
		if (queryUrl == "") return
		let data = {
			BILLNO: BILLNO.value
		}
		global.$axios(queryUrl, data).then(res => {
			console.log("res.RESULT", list.value[0])

			list.value[0] = Object.assign(list.value[0], res.RESULT)

		}).catch(err => {})
	}

	const openSelect1 = config => {
		// if (SelectConfig.value.BILLNO == config.BILLNO) return TimePickShow.value = true
		let {
			FIELD,
			LABEL,
			CONTROLS,
			OTHER
		} = config
		SelectConfig.value = config
		console.log('SelectConfig.value', SelectConfig.value);
		// try {
		let LinePage = ["ExSelectSearch", "ExSelectMutiple"],
			TreePage = ["ExSelectGroup"],
			BlockPage = ["ExSelectTable", "ExSelectModal", "ExModalTable"];

		let otherConfig = JSON.parse(OTHER)
		console.log(otherConfig)
		otherConfig = Array.isArray(otherConfig) ? otherConfig[0] : otherConfig
		SelectValueTo.value = otherConfig.setvalue
		let setvalueConfig = otherConfig.setvalue
		console.log("11111111111", otherConfig.setvalue)
		uni.$off("Select")
		uni.$once("Select", res => {
			for (const key in setvalueConfig) {
				// console.log(setvalueConfig[key])
				if (!setvalueConfig[key]) continue
				let a = list.value[0]
				a[key] = res[setvalueConfig[key]]
			}
		})
		const forValue = mapFormValue(otherConfig?.relyOn)
		useForm.setCarQueryData({}) // 先清空，不然可能会被别的页面选择过得影响到

		useForm.setConfig({
			title: "选择" + LABEL,
			url: otherConfig.url,
			params: {
				...otherConfig.params,
				...forValue
			},
			mutiple: CONTROLS == 'ExSelectMutiple',
			MENUID: getApp().globalData.activeMenuID.MODULEID,
			PAGEID: getApp().globalData.activeMenuID.PAGEID,


		}).then(() => {
			if (LinePage.includes(CONTROLS)) {
				uni.navigateTo({
					url: '/pages/common/select/line'
				})
			}
		})
		// } catch (error) {
		// 	uni.showToast({
		// 		title: LABEL + "解析错误:" + error,
		// 		icon: "none",
		// 		mask: true
		// 	})
		// }
	}

	function mapFormValue(config) {
		if (!config || JSON.stringify(config) == '{}') return {}
		let form = {}
		for (const key in config) {
			console.log(2222, list.value[0])
			let a = list.value[0];
			form[key] = a[config[key]]
		}
		return form
	}



	// /** 监听 配置
	// /** 监听 配置 */
	// watch(() => list.value[0], (val) => {
	//   console.log(val)
	// }, {
	//   immediate: true,
	// });
</script>

<style scoped lang="scss">
	.uni-date-x--border {
		border: none !important;
	}

	.amountInput {
				display: flex;
				align-items: center;
				// justify-content: end;
				// justify-content: flex-end;
				font-size: 24rpx;
				font-weight: 400;
				color: #000000;

				// text-align: right;
				// margin-left: auto;
				.uni-input-placeholder {
					text-align: right;

					font-size: 24rpx;
					font-weight: 400;
					color: rgba(0, 0, 0, 0.8) !important;
				}

				:deep(.uni-input-input) {
					text-align: right;
				}
			}



	.driver {
		padding-top: 20rpx;
		padding-bottom: 118rpx;

		.header {
			margin-bottom: 20rpx;

			&-left {
				font-size: 32rpx;
				font-weight: bold;
				color: #101010;
			}

			&-rightText {
				font-size: 28rpx;
				font-weight: 500;
				color: #307cff;
			}

			&-rightBtn {
				display: flex;
				align-items: center;
				padding: 10rpx;
				border: 1px solid #e54444;
				border-radius: 7rpx;
				font-size: 24rpx;
				font-weight: 500;
				color: #e54444;
			}



			&-image {
				width: 23rpx;
				height: 26rpx;
				margin-right: 8rpx;
			}
		}

		.askfor {
			font-size: 26rpx;
			font-weight: 400;
			color: #000000;
			margin: 20rpx 0;
		}

		.colorLump {
			background: #f8f8f8;
			border-radius: 16rpx;
			padding: 20rpx;
			font-size: 24rpx;
			font-weight: 500;
			margin-bottom: 10rpx;

			&-rowLine {
				display: flex;
				align-items: center;
				margin-top: 10rpx;
			}

			&-title {
				color: #1c1a1a;
			}

			&-rightText {
				color: #276bff;
				font-weight: 400;
			}

			&-transverseLine {
				width: 100%;
				height: 1rpx;
				background: #ebebeb;
				margin: 10rpx 0;
			}

			&-label {
				font-size: 24rpx;
				font-weight: 400;
				color: #1c1a1a;
				width: 220rpx;
			}

			&-value {
				font-size: 24rpx;
				color: #9c9c9c;
				width: 100%;
			}
		}

		.checkDetail {
			font-size: 24rpx;
			font-weight: 500;
			color: #979797;
			text-align: center;
			margin-top: 15rpx;
		}

		.form {
			.choose {
				font-size: 24rpx;
				font-weight: 400;
				color: rgba(0, 0, 0, 0.8);
				text-align: right;
				width: 100%;

				&.active {
					font-size: 24rpx;
					font-weight: 400;
					color: #000000;
				}
			}

			.cound {
				:deep(.u-number-input) {
					margin: 0;
					background-color: #f4f4f4 !important;
				}

				:deep(.u-icon-minus) {
					border-radius: 17rpx 0 0 17rpx;
				}

				:deep(.u-icon-plus) {
					border-radius: 0 17rpx 17rpx 0;
				}
			}

			.amount {
				display: flex;
				align-items: center;
				// justify-content: end;
				// justify-content: flex-end;
				font-size: 24rpx;
				font-weight: 400;
				color: #000000;

				&-img {
					margin-left: 20rpx;
				}

				// text-align: right;
				// margin-left: auto;
			}

			&-label {
				font-size: 24rpx;
				font-weight: 500;
				color: #000000;
			}

			:deep(.u-form-item--right__content__slot) {
				display: flex;
				justify-content: flex-end;
			}
		}

		&-footer {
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

			&.bills {
				.driver-footer-left {
					width: 35%;
				}

				.driver-footer-left {
					width: 65%;
					display: flex;
					align-items: center;

					padding-left: 40rpx;

					.text:nth-of-type(1) {
						font-size: 26rpx;
						color: #6f6f6f;
					}

					.text:nth-of-type(2) {
						font-size: 26rpx;
						color: #171717;
						font-weight: bold;
					}

					.text:nth-of-type(3) {
						color: #dd1d1d;
						font-size: 30rpx;
						font-weight: bold;
					}
				}
			}
		}

		.billsTop {
			background-color: #f8f8f8;

			.header-left {
				color: rgba(16, 16, 16, 0.8);
			}

			.header-rightText {
				color: #909091;
			}

			.askfor {
				color: rgba(0, 0, 0, 0.8);
			}

			.colorLump-title {
				color: rgba(28, 26, 26, 0.8);
			}

			.colorLump-rightText {
				color: rgba(39, 107, 255, 0.8);
			}
		}
	}


	.w100 {
		width: 100%;
	}
</style>
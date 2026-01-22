<template>
	<view class="content">
		<view :class="isSub?'content-item':''">
			<view class="disflex justify-sb tableHeader" v-if="isSub">
				<view class="disflex">
					<view class="tableHeader-blueBlock"></view>
					<view class="tableHeader-title">子表信息</view>
				</view>
				<view class="tableHeader-totleNum">共{{tableData.length}}单</view>
			</view>
			<view class="transverseLine mb-30" v-if="isSub"></view>
			<view v-for="(row,index) in tableData" :key="row.BILLNO" :class="isSub?'innerBlock':'content-item'"
				@click="clickAlone(row)">
				<view class="subTop" v-if="isSub">
					订单编号：{{row.BILLNO}}
				</view>
				
				<view :class="isSub?'subContent':''">
					<view v-for="config in showCOLUMNS">
						<!-- 倒计时 -->
						<view v-if="config.VTYPE == 'ExCountdown'"
							:class="['countDown',setExCountdownTheme(config.OTHER,row,'typeID').color]">
							<view class="countDown-left ">
								<view class="countDown-left-tag" v-if=" config.OTHER.includes('typeID') ">
									<view class="countDown-left-tag-text">
										{{setExCountdownTheme(config.OTHER,row,'typeID').name}}
									</view>
								</view>
								<countDown :time="countDownTime || setLoadAndUnload(config.OTHER,row,'timeID')"
									ref="countDownRef" />
							</view>
							<view class="countDown-right">
								<view class="countDown-right-number">{{setLoadAndUnload(config.OTHER,row,"price")}}
								</view>
								<view class="" v-if="setLoadAndUnload(config.OTHER,row,'unit')">
									{{setLoadAndUnload(config.OTHER,row,"unit")}}
								</view>
								<view :class="setExOrderStatus(config.OTHER,row).COLOR" v-else>
									{{setExOrderStatus(config.OTHER,row).LABEL}}
								</view>
							</view>
						</view>
						
						<!-- 编号和状态 -->
						<view v-else-if="config.VTYPE == 'ExOrder'" class="disflex justify-sb ExOrder">
							<view class="ExOrder-number disflex">
								<slot name="customCheckbox" :row="row"></slot>
								<span class="ExOrder-tag" v-if="config.OTHER.includes('BUSSTYPE')">
									{{ bussType[row.BUSSTYPE] }}
								</span>
								<span class="ExOrder-text">
									{{row[config.FIELD] || '' }}
								</span>
							</view>
							<view class="ExOrder-status" v-if="setExOrderStatus(config.OTHER,row)">
								{{setExOrderStatus(config.OTHER,row).LABEL}}
							</view>
							<slot name="detailBtn"></slot>
						</view>
						
						<!-- 起止点 -->
						<view class="loadAndUnload1" v-else-if="config.VTYPE == 'ExStartPoint'">
							<view>
								<view class="disflex">
									<view class="loadAndUnload1-tag left">装</view>
									<view class="loadAndUnload1-label">
										{{setLoadAndUnload(config.OTHER,row,"startPoint") || '' }}
									</view>

								</view>
								<view class="disflex">
									<view class="">
										<image src="/static/home/arrb.png" mode="" class="loadAndUnload1-img"></image>
									</view>
									<view class="loadAndUnload1-address">
										{{setLoadAndUnload(config.OTHER,row,"startAddress")}}
									</view>
								</view>

							</view>

							<view>
								<view class="disflex">
									<view class="loadAndUnload1-tag right">卸</view>
									<view class="loadAndUnload1-label">{{setLoadAndUnload(config.OTHER,row,"endPoint")}}
									</view>
								</view>
								<view class="loadAndUnload1-address1">
									{{setLoadAndUnload(config.OTHER,row,"endAddress")}}
								</view>
							</view>
						</view>


						<view v-else-if="config.VTYPE == 'drag'" class="drag disflex">
							<view class="material1-vessel" v-for="subItem in setExSubtable(config.OTHER,row).list">
							<view class="drag-tag"  v-if="setExJoint(subItem.id,row,'drag')">
								{{setExJoint(subItem.id,row,"drag")}}
							</view>
							</view>
						</view>

						<!-- 子表 -->
						<view class="material1" v-else-if="config.VTYPE == 'ExSubtable'">
							<view class="material1-subtitle">
								<image src="/static/home/box.png" mode="" class="material1-subtitle-icon"></image>
								{{config.LABEL}}
							</view>

							<view class=" material1-matter" v-for="(subRow,subIndex) in row.SUBLIST"
								:class="subIndex<row.SUBLIST.length-1?'borderB':''">
								<view class="material1-vessel" v-for="subItem in setExSubtable(config.OTHER,row).list">
									<view class="material1-vessel-flex"
										:class="subItem.col==6?'material1-val1':'material1-val2'">
										<view class="material1-label">{{subItem.label}}</view>
										<view class="">:</view>
										<view class="material1-value pl-10">{{setExJoint(subItem,subRow,'sub')}}</view>
									</view>
								</view>

								<view class="disflex" v-if="setExSubtable(config.OTHER,subRow).progressBar">
									<u-line-progress active-color="#2C76FF" inactive-color="#EAEAEA" :height="6"
										:percent="setExSubtable(config.OTHER,subRow).progressBar"
										:show-percent="false"></u-line-progress>
									<text class="material1-residue">剩余</text>
									<text
										class="material1-parcent">{{100 - setExSubtable(config.OTHER,subRow).progressBar}}%</text>
								</view>
							</view>
							<!-- </view> -->
						</view>

						<!-- 拼接 -->
						<view v-else-if="config.VTYPE == 'ExJoint'" class="ExJoint">
							<view class="disflex">
								<image :src="`/static/table/${setExJoint(config.OTHER,row).icon}.png`" mode="widthFix"
									style="width: 24rpx;"></image>
								<view class="ExJoint-text">{{setExJoint(config.OTHER,row).newStr}}</view>
							</view>
						</view>





						<!-- 宫格 -->
						<view v-else-if="config.VTYPE == 'ExGrid'" class="ExGrid tc">

							<template v-if="computedExNumber(config,row)">
								<view v-for="(item,index) in setExGrid(config.OTHER,row)" class="ExGrid-item">
									<view>
										<view class="ExGrid-num mb-10">{{row[item.id]}}{{item.unit}}</view>
										<view class="ExGrid-text">{{item.name}}</view>
									</view>
									<view v-if="!(/^\+?[0-9][0-9]*$/).test((index+1)/3)" class="ExGrid-line"></view>
								</view>
							</template>
						</view>
						<!-- 报价报量 -->
						<view v-else-if="config.VTYPE == 'ExNumber'" class="ExNumber">
							<view class="disflex justify-sb mb-30">
								<view class="ExNumber-left disflex">
									<template v-if="computedExNumber(config,row)">
										<text class="mr-20">{{config.LABEL}}：</text>
										<u-input v-model="row[config.FIELD]" type="number" border :height="50"
											style="width: 200rpx;" @blur="e=>ExNumberBlur(e,row,config)" />
										<!-- <view class="ExNumber-unit tr">{{config.LINKAGE}}</view> -->
										<view class="ExNumber-unit tr" v-if="config.SUFFIX && config.SUFFIX != ''">
											{{ setExNumberSuffix(row, config) }}
										</view>
									</template>
								</view>
								<view class="disflex">
									<u-button size="mini" class="ExNumber-btn" type="warning"
										v-if="setExNumber(config.OTHER).btnName"
										@click="clickExNumber(config,row)">{{setExNumber(config.OTHER).btnName}}</u-button>
								</view>
							</view>
						</view>
						<view class="material1-vessel-flex" v-else>
							<view class="material1-label">{{config.LABEL}}：</view>
							<view class="value tableValue"
								:class="config.OTHER ? computedTableValueColor(config.OTHER) :''">
								<view v-if="config.VTYPE == 'ExImg'" class="">
									<image :src="commonUrl + row[config.FIELD]" mode="widthFix" class="listPicture">
									</image>
								</view>
								<!-- 枚举转译 -->
								<view v-else-if="config.VTYPE == 'exNum'">
									{{setArrToDictLabel(config.OTHER, row[config.FIELD]) }}
								</view>
								<view v-else-if="config.SUFFIX && config.SUFFIX != ''">
									{{ setSuffix(row, config) }}
								</view>
								<view v-else>
									{{row[config.FIELD] || '' }}
									<text
										v-if="config.SUFFIX && config.SUFFIX != ''">{{ setSuffix(row, config) || ''}}</text>
								</view>
							</view>

						</view>
						<view class="transverseLine mt-20 mb-24"
							v-if="config.VTYPE == 'ExCountdown' || config.VTYPE == 'ExOrder'"></view>
						<!-- </template> -->
					</view>
					<slot name="bidInfo"></slot>
				</view>
				<view class="disflex justify-sb" @tap.stop="">
					<view @tap.stop="show = true,rowData = row" v-if="leftBtn.length>0 && showLeftBtn(row)">
						<u-icon name="more-dot-fill" color="#919191" size="36"></u-icon>
					</view>
					<view v-else></view>
					<view class="tr mt-10">
						<template v-for="btn in rightBtn">
							<u-button type="primary" size="mini" shape="circle" class="mr-10 mb-10 btn"
								:class="btn.COLOR" v-if="btnStatus(btn,row)" @click="clickBtn(btn,row)">{{btn.VNAME}}
								<u-icon name="arrow-right"
									v-if="btn.COLOR == 'warning' || btn.COLOR == 'danger'"></u-icon>
							</u-button>
						</template>
					</view>
				</view>

			</view>
		</view>
		<u-popup v-model="show" mode="bottom" :closeable="true" border-radius="22" close-icon-color="#666666"
			close-icon-size="24">
			<view class="btnProps">
				<view class="btnProps-more">更多功能</view>
				<view class="btnProps-btnList">
					<template v-for="btn in leftBtn">
						<view class="disflex" v-if="btnStatus(btn,rowData)" @click="clickBtn(btn,rowData)">
							<image :src="'/static/table/' + (btn.BTNTITLE ? btn.BTNTITLE : 'btn2.png' ) " mode="">
							</image>
							<text class="btnProps-btn">{{btn.VNAME}} </text>
						</view>
					</template>
				</view>
			</view>
		</u-popup>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow,
		onReady,
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		watch,
		getCurrentInstance,
		onMounted,
		onUnmounted,
		onUpdated
		// nextTick
	} from 'vue';

	import {
		getForm,
		getShowCol,
		getFormValue
	} from '@/common/form.js'

	import {
		selectDictLabel
	} from "@/common/ruoyi";

	import {
		setSuffix
	} from "@/common/index";

	import countDown from "@/components/countDown"

	import useUserStore from '@/store/user.js'
	const userStore = computed(() => useUserStore().userInfo)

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

	const bussType = ref({
		1: '采',
		2: '销',
		3: '调'
	})

	const props = defineProps({
		// 配置
		tableCFG: {
			type: Object,
			default: undefined,
		},
		showCOLUMNS: {
			type: Array,
			default: [],
		},
		allCOLUMNS: {
			type: Array,
			default: [],
		},
		// 数据
		tableData: {
			type: Array,
			default: [],
		},
		btnList: {
			type: Array,
			default: [],
		},
		isSub: {
			type: Boolean,
			default: false,
		},
		countDownTime: {
			type: String,
			default: ''
		}
		// // 当前的值
		// value: [Number, String, Array],
		// // 操作栏是否展示
		// actionBar: {
		//   type: Boolean,
		//   default: false,
		// },
		// actionBarWidth: {
		//   type: Number,
		//   default: 150,
		// },
		// totalData: {
		//   type: Object,
		// },
	});
	const uToast = ref(null)
	const commonUrl = ref(null)

	const show = ref(false)

	const rowData = ref({})


	let ISOFTENbtn = ref([]) // 过滤出来4个常用按钮
	// // const PRICESUBMITBtn = ref([])
	// watch(() => props.btnList, () => {
	// 	ISOFTENbtn = props.btnList.filter(i => {
	// 		return i.ISOFTEN == 1
	// 	})
	// 	// PRICESUBMITBtn.value = props.btnList.filter( i=> {return i.ACTION =='PRICESUBMIT'}  )
	// 	rightBtn.value = ISOFTENbtn.slice(0, 4)
	// 	console.log('rightBtn.value', rightBtn.value);
	// 	leftBtn.value = props.btnList.slice(4)
	// 	leftBtn.value = leftBtn.value.map((ele, index) => {
	// 		return {
	// 			label: ele.VNAME,
	// 			value: index,
	// 			...ele
	// 		}
	// 	})
	// }, {
	// 	immediate: true,
	// });
	const sortBtn = computed(() => {
		return props.btnList.sort((a, b) => {
			return b.ISOFTEN - a.ISOFTEN
		})
	})
	const computedTableValueColor = (config) => {
		if (!config) return ''
		try {
			const {
				color
			} = JSON.parse(config)
			return color
		} catch (e) {
			return ''
		}

	}
	const isoftenLength = computed(() => {
		return props.btnList.filter((a, b) => {
			return a.ISOFTEN == 1
		}).length
	})


	const rightBtn = computed(() => {
		return isoftenLength.value ? sortBtn.value.slice(0, isoftenLength.value) : sortBtn.value
	})

	const leftBtn = computed(() => {
		return isoftenLength.value ? sortBtn.value.slice(isoftenLength.value) : []
	})



	onLoad(() => {
		commonUrl.value = getApp().globalData.BaseURL
	})

	const setExNumberSuffix = (data, cf) => {
		try {
			if (cf.SUFFIX.indexOf("|") < 0) {
				if (cf.SUFFIX.indexOf("@") < 0) return value + [cf.SUFFIX];
				let suffixID = cf.SUFFIX.replace("@", "");
				return data[suffixID];
			}
			let arr = cf.SUFFIX.split("|"),
				unit = "";
			arr.forEach((item, index) => {
				if (item.indexOf("@") < 0) {
					unit = unit + (index == 0 ? "" : "/") + item;
				} else {
					unit = unit + (index == 0 ? "" : "/") + data[item.replace("@", "")];
				}
			});
			return unit;
		} catch (e) {
			return ''
		}
	}

	const countDownRef = ref('')


	const clickBtn = (btn, row) => {
		show.value = false
		proxy.$emit("clickBtn", btn, row);
	}

	const clickAlone = (row) => {
		proxy.$emit("clickAlone", row);
	}

	const ExNumberBlur = (e, row, config) => {
		// row[config.REVERFIELD] = row[config.FIELD]
		// row[config.FIELD] = Number(e).toFixed(3)
		row[config.FIELD] = Number(e).toFixed(config.MAXLENGTH)

		row[config.REVERFIELD] = row[config.FIELD]
	}

	// const clickExNumberBtn = (config,row)=>{
	// 	proxy.$emit("clickExNumberBtn", config,row);
	// }

	const clickExNumber = (config, row) => {
		const {
			btnType,
			rules,
			url,
			valueBy
		} = JSON.parse(config.OTHER)
		if (btnType == 1) {
			row[config.FIELD] = row[valueBy]
		} else {

			let valArr = rules.split(',')
			let portdata = {}
			let checkPass = true
			// const DATA = props.tableData[0]
			// if (config.SLOTCFG && !eval(config.SLOTCFG)) {
			if (config.SLOTCFG && props.tableData[0].ISEXPECTTYPE != 1) {
				portdata.BIDPRICE = props.tableData[0].BIDPRICE
				if (!portdata.BIDPRICE) {
					checkPass = false
					uni.showToast({
						title: '请输入值',
						icon: 'none'
					})
				}
			} else {
				valArr.forEach(item => {
					portdata[item] = row[item]
					if (item && !row[item]) {
						checkPass = false
						uni.showToast({
							title: '请输入值',
							icon: 'none'
						})
					}

				})
			}
			if (!checkPass) return
			portdata.BILLNO = row.BILLNO
			global.$axios(url, portdata, 'POST').then(res => {
				global.$_showToast('提交成功')
				proxy.$emit("refreshDetails", row);

			}).catch(err => {})
		}
	}

	const btnStatus = computed((btn, row) => {
		return (btn, row) => {
			if (!btn.SCRNCONDITION) return true
			try {
				if (btn.SCRNCONDITION.includes('DATA')) {
					let DATA = row,
						USERINFO = userStore.value;
					// console.log(333, USERINFO );

					if (eval(btn.SCRNCONDITION)) {
						return false
					}
					if (btn.OTHER) { //如果配置了代表要判断子表的数据
						let obj = JSON.stringify(btn.OTHER)
						let arr = row.SUBLIST.filter(ele => ele[obj.id] == obj.value)
						if (arr.length > 0) {
							return true
						} else {
							return false
						}

					}
					return true
				}
			} catch (e) {
				console.error('按钮状态解析异常', e);
				return true
			}
			return false
		}
	})



	function btnStatusSSS(btn, row) {
		// return (btn, row) => {
		if (!btn.SCRNCONDITION) return true
		try {
			if (btn.SCRNCONDITION.includes('DATA')) {
				let DATA = row,
					USERINFO = userStore.value;
				// console.log(333, USERINFO );
				if (eval(btn.SCRNCONDITION)) {
					return false
				}
				return true
			}
		} catch (e) {
			console.error('按钮状态解析异常', e);
			return true
		}
		return false
		// }
	}
	const showLeftBtn = computed((row) => {
		return (row) => {
			let arr = leftBtn.value.filter(btn => btnStatusSSS(btn, row) == true)
			return arr.length > 0
		}
	})

	// 处理枚举数据转换的校验
	function setArrToDictLabel(Arr, value) {
		try {
			if (!value) return "";
			let newArr = JSON.parse(Arr);
			if (value.includes(",")) {
				let a = [],
					valueArr = value.split(",");
				valueArr.forEach((i) => {
					a.push(selectDictLabel(newArr, i));
				});
				return a.join(",");
			} else {
				return selectDictLabel(newArr, value);
			}
		} catch (error) {
			return "";
		}
	}

	// 获取线路   市区拼接
	function setLoadAndUnload(config, data, label) {
		try {
			let newObj = JSON.parse(config);
			let newStr = ''
			for (const key in newObj) {
				if (!newObj[key]) continue
				if (label == 'unit') return newObj[label] //处理倒计时的单位
				if (key == label) {
					if (newObj[key].includes('$')) { //拼接变量
						newObj[key].split(',').forEach(item => {
							if (item.includes('$')) { //拼接变量
								let fileid = item.replace('$', '');
								newStr = newStr.concat(data[fileid]) + "   "
							}
						})
					} else {
						newStr = data[newObj[key]]
					}
				}
			}
			return newStr
		} catch (error) {
			console.log("setLoadAndUnload配置出错", error)
			return ''
		}
	}

	const setExCountdownTheme = computed((config, data, label) => {
		return (config, data, label) => {
			try {
				let newObj = JSON.parse(config);
				let newType = JSON.parse(newObj.type)
				let newArr = newType.filter(ele => ele.id == data[newObj[label]])
				if (newArr.length > 0) return newArr[0]
				return {
					name: '',
					color: 'red',
					id: '',
				}
			} catch (error) {
				console.log("setExCountdownTheme配置出错", error)
			}
		}
	})

	const computedExNumber = computed((config, DATA) => {
		return (config, DATA) => {
			try {
				if (!config.SLOTCFG) return true
				if (eval(config.SLOTCFG)) return true
				return false
			} catch (error) {
				console.log("computedExNumber配置出错", error)
			}
		}
	})


	// function setExCountdownTheme(config, data, label) {
	// 	try {
	// 		let newObj = JSON.parse(config);
	// 		let newType = JSON.parse(newObj.type)
	// 		let newArr = newType.filter(ele => ele.id == data[newObj[label]])
	// 		if (newArr.length > 0) return newArr[0]
	// 		return {
	// 			name: '暂无配置',
	// 			color: 'red',
	// 			id: '',
	// 		}
	// 	} catch (error) {
	// 		console.log("setExCountdownTheme配置出错", error)
	// 	}
	// }

	function setExSubtable(config, data) {
		// console.log(config, data)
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

	// 从字典取
	function setExOrderStatus(config, data) {
		let arr = []
		let otherList = []
		try {
			const {
				statusID
			} = JSON.parse(config)
			arr = props.allCOLUMNS.filter(ele => ele.FIELD == statusID)
			if (!data[statusID]) return ''
			// arr = props.showCOLUMNS.filter(ele => ele.FIELD == statusID)
			if (arr.length) {
				otherList = JSON.parse(arr[0].OTHER)
				let newVal = otherList.filter(ele => ele.VALUE == data[statusID])
				// console.log(newVal[0])
				return newVal[0]
			}
		} catch (error) {
			console.log("setExOrderStatus配置出错", error)
		}
	}
	// 拼接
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
						let arr = props.allCOLUMNS.filter(ele => ele.FIELD == fileid)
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
					let str = data[fileid] == 0 ? 0 : data[fileid] ? data[fileid] : reg.test(fileid) ? fileid : ''
					newStr = newStr.concat(str)
				})
				return reg1.test(newStr) ? newStr : '' //判断必须有个正常字符才显示
				// return newStr
			} else if (flag == 'drag') {
					let newStr = ''
				if (config.includes('#')) { //拼接字典
					let fileid = config.replace('#', '');
					let arr = props.allCOLUMNS.filter(ele => ele.FIELD == fileid)
					if (arr.length == 0) return
					if (arr[0].OTHER == '') return
					return newStr = newStr.concat(setArrToDictLabel(arr[0].OTHER, data[fileid]))
				} 
			}
		} catch (error) {
			console.log("setExJoint配置出错", error)
		}
	}

	function setExGrid(config, data, ) {
		try {
			const {
				list
			} = JSON.parse(config)
			return list
		} catch (error) {
			console.log("setExGrid配置出错", error)
		}
	}

	function setExNumber(config, row) {
		try {
			if (!config) return {}
			const obj = JSON.parse(config)
			return obj
		} catch (error) {
			console.log("setExNumber配置出错", error)
			return {}
		}
	}
	const clearCountDown = () => {
		countDownRef.value[0]?countDownRef.value[0].countDownClearInterval():''
	}
	// onUpdated(() => {
	// 	console.log('执行了销毁倒计时组件执行了销毁倒计时组件执行了销毁倒计时组件执行了销毁倒计时组件')
	// 	clearCountDown()


	// })

	defineExpose({
		clearCountDown
	})
</script>

<style scoped lang="scss">
	//子表
	.material1 {
		background: #F2F6FC;
		border-radius: 6rpx;
		border-top: 14rpx solid #D8E3F9;
		margin-bottom: 30rpx;

		&-alone {
			border-top: 14rpx solid #D8E3F9;
			background: #F2F6FC;
			margin-bottom: 20rpx;
		}

		&-subtitle {
			font-size: 20rpx;
			font-weight: 500;
			color: #081834;
			width: 200rpx;
			height: 40rpx;
			background-color: #D8E3F9;
			position: relative;
			// line-height: 30rpx;
			padding: 0 20rpx 10rpx 20rpx;
			display: flex;
			align-items: center;

			&-icon {
				width: 22rpx;
				height: 22rpx;
				margin-right: 10rpx;
			}
		}

		&-subtitle::after {
			content: '';
			width: 0;
			height: 0;
			position: absolute;
			right: 0;
			bottom: 0;
			border: 20rpx solid #F2F6FC;
			border-top-color: transparent;
			border-left-color: transparent;
		}

		&-matter {
			padding: 20rpx;
			justify-content: space-between;
			display: flex;
			flex-wrap: wrap;

			&.borderB {
				border-bottom: 1rpx solid #C3C3C3;
				padding-bottom: 0;
			}
		}

		&-val1 {
			width: 309rpx;
		}

		&-val2 {
			width: 618rpx;
		}

		&-vessel {
			display: flex;
			align-items: center;
			margin-bottom: 14rpx;


			&-flex {
				display: flex;
			}
		}



		&-label {
			width: 120rpx;
			font-size: 24rpx;
			font-weight: 400;
			color: #636363;
			flex-shrink: 0;
			display: inline-block;
			text-align: justify;
			text-align-last: justify;
		}

		&-value {

			font-size: 24rpx;
			font-weight: 500;
			color: #000000;
		}

		&-residue {
			font-size: 24rpx;
			font-weight: 500;
			color: #8E9093;
			flex-shrink: 0;
			margin: 0 4rpx 0 26rpx;
		}

		&-parcent {
			font-size: 32rpx;
			font-weight: bold;
			color: #18191B;
		}
	}



	.tableValue.red {
		color: #E52222;
		font-size: 26rpx;
		font-weight: 700;
	}

	.bs-type {
		padding-right: 16rpx;
	}

	.ExJoint {
		margin-bottom: 20rpx;

		&-text {
			font-size: 26rpx;
			font-weight: 400;
			color: #000000;
			margin-left: 12rpx;
		}
	}

	.btnProps {
		padding: 30rpx;
		padding-top: 30rpx;
		margin: 0 auto;

		&-more {
			font-size: 32rpx;
			font-weight: bold;
			color: #151515;
			margin-bottom: 50rpx;
		}

		image {
			width: 50rpx;
			height: 50rpx;
		}

		&-btnList {
			// display: grid;
			// grid-template-columns: 25% 25% 25% 25%;
			// // grid-column-gap: 50rpx;
			// grid-row-gap: 10rpx;
			display: flex;
			flex-wrap: wrap;
			justify-content: flex-start;

			.disflex {
				flex-direction: column;
				width: 25%;
				margin-bottom: 20rpx;
			}
		}

		&-btn {
			font-size: 24rpx;
			font-weight: 500;
			color: #151515;
			white-space: nowrap;
			margin: 10rpx;
		}
	}

	// .leftBtn{
	// 	:deep(.u-dropdown__menu){
	// 		// width: 50rpx;
	// 	}
	// }
	.btn {
		&.danger {
			background: linear-gradient(to right, #F6966D, #ED7550);

		}

		&.warning {
			background: linear-gradient(to right, #FCB977, #F9A451);

		}
	}

	.ExGrid {
		margin-bottom: 30rpx;
		display: grid;
		// grid-template-columns: 31% 3% 31% 3% 31%;
		grid-template-columns: 33% 33% 33%;

		&-item {
			// border-right: ;
			display: flex;
			align-items: center;
			justify-content: space-around;
		}

		&-num {
			font-size: 26rpx;
			font-weight: bold;
			color: #E52222;
		}

		&-text {
			color: #959595;
			font-size: 24rpx;
		}

		&-line {
			width: 1rpx;
			height: 45rpx;
			background: #C3C3C3;
		}
	}

	.tableLabel {
		font-size: 26rpx;
		font-weight: bold;
		color: #000;
	}

	.content-item-row {
		margin-bottom: 20rpx;
		justify-content: space-between;
	}



	.ExNumber {

		// display: flex;
		// align-items: center;
		// justify-content: space-between;
		// margin-bottom: 30rpx;
		&-left {
			font-size: 28rpx;
			font-weight: bold;
			color: #000000;
		}

		&-unit {
			width: 100rpx;
			font-size: 24rpx;
			font-weight: 400;
			color: #000000;
		}

		&-btn {
			background: #F7F8FA;
			border: 1px solid #1964F8;
			border-radius: 14rpx;
			font-size: 24rpx;
			font-weight: 500;
			color: #226AFA;
		}

		:deep(.u-number-input) {
			margin: 0;
			background-color: #F6F6F6 !important;
		}

		:deep(.u-icon-minus) {
			border-radius: 17rpx 0 0 17rpx;
		}

		:deep(.u-icon-plus) {
			border-radius: 0 17rpx 17rpx 0;
		}
	}

	// 编号和状态 ,名称
	.ExOrder {
		&-tag {
			width: 28rpx;
			height: 28rpx;
			border-radius: 4rpx;
			font-size: 20rpx;
			font-weight: 500;
			color: #ffffff;
			background-color: #1D58FF;
			margin-right: 14rpx;
			text-align: center;
		}

		&-number {
			font-size: 28rpx;
			font-family: PingFang SC;
			font-weight: bold;
			color: #101010;
			line-height: 32rpx;
		}

		&-status {
			font-size: 28rpx;
			font-weight: 500;
			color: #F53F0E;
		}

		&-name {
			font-size: 28rpx;
			font-weight: bold;
			color: #101010;
		}
	}

	//装卸
	.loadAndUnload1 {

		align-items: center;
		justify-content: space-between;
		margin-bottom: 30rpx;

		&-tag {
			width: 26rpx;
			height: 26rpx;
			border-radius: 6rpx;
			font-size: 18rpx;
			font-weight: 500;
			color: #FFFFFF;
			margin-right: 14rpx;
			text-align: center;

			&.left {
				background: #52B18C;
			}

			&.right {
				background: #E7927B;
			}
		}

		&-label {
			font-size: 28rpx;
			font-weight: bold;
			color: #101010;

		}

		&-address {
			font-size: 22rpx;
			font-weight: 400;
			color: #515151;

			margin-left: 10rpx;
			overflow: hidden;
			white-space: nowrap;
			text-overflow: ellipsis;
		}



		&-address1 {
			font-size: 22rpx;
			font-weight: 400;
			color: #515151;
			line-height: 50rpx;
			margin-left: 40rpx;
			overflow: hidden;
			white-space: nowrap;
			text-overflow: ellipsis;
		}

		&-date {
			font-size: 18rpx;
			font-weight: 400;
			color: #222222;

			margin-left: 20rpx;
		}

		&-img {
			margin: auto;
			width: 30rpx;
			height: 50rpx;
		}

	}
	
	.drag{
		&-tag {
			margin-left: 10rpx;
			border-radius: 4rpx;
			font-size: 26rpx;
			font-weight: 500;
			color: #2C76FF ;
			padding: 5rpx 10rpx 5rpx 10rpx;
			text-align: center;
		    border: 1rpx solid #2C76FF;
			
		}
	}
</style>
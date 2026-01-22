<template>
	<view class="content1">
		<u-swipe-action :options="DELETEButton.length>0?options:''" :show="show" v-for="(row,index) in tableData"
			:key="row.BILLNO" :class="hasGrid.length?'content1-itempadding':'content1-itempadding1'"
			@click="clickBtn(DELETEButton[0],row)">
			
			<view class="content1-item-row">
				<view v-if="hasAvatar.length" class="head">
					<view class="head-img">
						<u-avatar :src="row[hasAvatar[0].FIELD]" size="75"></u-avatar>
					</view>
				</view>
				<view class="row-content" @click="clickBtn(DTLButton[0],row)">
					<template v-for="config in showCOLUMNS">
						<!-- 编号和状态 -->
						<view v-if="config.VTYPE == 'ExOrder'" class="disflex">
							<view class="name">{{row[config.FIELD] || '' }}</view>
							<view v-if="config.OTHER">
								<u-tag v-if="setExOrderType(config.OTHER,row).LABEL=='是'" class="tag" shape="circle"
									size="mini" border-color="#fff" text="企业认证" mode="light" />
								<u-tag class="tag" shape="circle" size="mini" border-color="#fff"
									:type="setExOrderStatus(config.OTHER,row).COLOR"
									:text="setExOrderStatus(config.OTHER,row).LABEL" mode="light" />
								<u-tag v-show="setExOrderISIDLE(config.OTHER,row).LABEL" class="tag" shape="circle" size="mini" border-color="#fff"
									:type="setExOrderISIDLE(config.OTHER,row).COLOR"
									:text="setExOrderISIDLE(config.OTHER,row).LABEL" mode="light" />
							</view>

						</view>

						<view v-else-if=" 'ExImg,ExImg'.includes(config.VTYPE) ">
						</view>
						<!-- 宫格 -->
						<view v-else-if="config.VTYPE == 'ExGrid'" class="ExGrid disflex ">

						</view>


						<!-- 拼接 -->
						<view v-else-if="config.VTYPE == 'ExJoint'" class="ExJoint">
							<scroll-view scroll-x class="navscroll"> <!-- 设置滚动条方向为横向 -->
								<view class="item" v-for="(item, index) in setExJoint(config.OTHER,row)">
									<view class="item" v-if="item.VTYPE == 'exNum'">
										{{setArrToDictLabel(item.OTHER, row[item.FIELD]) }}
									</view>
									<view class="item" v-else>{{row[item.FIELD] || '' }}</view>
									<view class="item" v-if="item.SUFFIX && item.SUFFIX != ''">
										{{ item.SUFFIX }}
									</view>
									<view class="item mr-10 ml-10" v-if="row[item.FIELD]"
										v-show="index!=(setExJoint(config.OTHER,row)).length-1">
										{{'|'}}
									</view>
								</view>
							</scroll-view>
						</view>

						<!-- 电话 -->
						<view v-else-if="config.VTYPE == 'ExPhone'" class="ExPhone">
							<view class="disflex">
								<image :src="`/static/mine/ico_phone.png`" mode="widthFix" style="width: 20rpx;">
								</image>
								<view class="ExPhone-text">{{row[config.FIELD] || ''}}</view>
							</view>
						</view>

						<!-- 地址 -->
						<view v-else-if="config.VTYPE == 'ExStartPoint'" class="ExStartPoint">
							<view class="disflex">
								<image :src="`/static/mine/ico_address.png`" mode="widthFix" style="width: 28rpx;">
								</image>
								<view class="ExPhone-text">{{row[config.FIELD] || ''}}</view>
							</view>
						</view>


						<view class="cont" v-else>
							<view class="text">{{config.LABEL}}:</view>
							<view class="text1 ml-10">
								<!-- 枚举转译 -->
								<view v-if="config.VTYPE == 'exNum'">
									{{setArrToDictLabel(config.OTHER, row[config.FIELD]) }}
								</view>
								<view v-else-if="config.SUFFIX && config.SUFFIX != ''">
									{{ setSuffix(row, config) }}
								</view>
								<view v-else>{{row[config.FIELD] || '' }}</view>
							</view>
						</view>
					</template>
				</view>

				<view v-if="hasPhone.length" :class="hasPhone[0].OTHER?'phone':'phone1'" @click="callPhone(row)">
					<u-icon class="phone-img" name="phone-fill" color="#fff" size="24"></u-icon>
					<text v-if="hasPhone[0].OTHER"> {{ row[hasPhone[0].OTHER].substr(0,4) }} </text>
				</view>




			</view>

			<view v-if="hasGrid.length" class="ExGrid disflex">
				<view class="item" v-for="(item, index) in setExJoint(hasGrid[0].OTHER,row)">
					<view class="item_text">{{row[item.FIELD] || '' }}</view>
				</view>

			</view>
		</u-swipe-action>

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

	const show = ref(false);

	const options = ref([{
		text: '删除',

		style: {
			backgroundColor: 'red',
			border: '1px solid #fff',
		}
	}]);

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
		DELETEButton: {
			type: Array,
			default: [],
		},
		DTLButton: {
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
		disabled: {
			type: Boolean,
			default: false,
		},
	});
	const uToast = ref(null)




	const commonUrl = getApp().globalData.BaseURL
	const hasAvatar = computed(() => {
		return props.showCOLUMNS.filter(i => {
			return i.VTYPE == 'ExImg'
		})
	})

	const hasGrid = computed(() => {
		return props.showCOLUMNS.filter(i => {
			return i.VTYPE == 'ExGrid'
		})
	})

	const hasPhone = computed(() => {
		return props.showCOLUMNS.filter(i => {
			return i.VTYPE == 'ExPhone'
		})
	})

	const callPhone = (row) => {
		let tel = row[hasPhone.value[0].FIELD];
		console.log(999, tel);
		// #ifdef APP-PLUS
		uni.makePhoneCall({
			phoneNumber: tel //仅为示例
		});
		// #endif
	}

	const clickBtn = (btn, row) => {
		proxy.$emit("clickBtn", btn, row);
	}

	const open = (index) => {
		this.tableData[index].show = true;
		this.tableData.map((val, idx) => {
			if (index != idx) this.list[idx].show = false;
		})
	}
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

	function setLoadAndUnload(config, data, label) {
		try {
			let newObj = JSON.parse(config);
			for (const key in newObj) {
				if (!newObj[key]) continue
				if (label == 'unit') return newObj[label] //处理倒计时的单位
				if (key == label) return data[newObj[key]]
			}
		} catch (error) {
			console.log("setLoadAndUnload配置出错", error)
			return ''
		}
	}

	function setExCountdownTheme(config, data, label) {
		try {
			let newObj = JSON.parse(config);
			let newType = JSON.parse(newObj.type)
			let newArr = newType.filter(ele => ele.id == data[newObj[label]])
			if (newArr.length > 0) return newArr[0]
			return {
				name: '暂无配置',
				color: 'red',
				id: '',
			}
		} catch (error) {
			console.log("setExCountdownTheme配置出错", error)
		}
	}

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
				return newVal[0]
			}
		} catch (error) {
			console.log("setExOrderStatus配置出错", error)
		}
	}

	function setExOrderType(config, data) {
		let arr = []
		let otherList = []
		try {
			const {
				bTypeID
			} = JSON.parse(config)
			arr = props.allCOLUMNS.filter(ele => ele.FIELD == bTypeID)
			if (!data[bTypeID]) return ''
			if (arr.length) {
				otherList = JSON.parse(arr[0].OTHER)
				let newVal = otherList.filter(ele => ele.VALUE == data[bTypeID])

				return newVal[0]
			}
		} catch (error) {
			console.log("setExOrderStatus配置出错", error)
		}
	}

	function setExOrderISIDLE(config, data) {
		let arr = []
		let otherList = []
		try {
			const {
				ISIDLE
			} = JSON.parse(config)
			arr = props.allCOLUMNS.filter(ele => ele.FIELD == ISIDLE)
			if (!data[ISIDLE]) return ''
			if (arr.length) {
				otherList = JSON.parse(arr[0].OTHER)
				let newVal = otherList.filter(ele => ele.VALUE == data[ISIDLE])
				return newVal[0]
			}
		} catch (error) {
			console.log("setExOrderStatus配置出错", error)
		}
	}


	function setExJoint(config, data, flag = 'main') {
		try {
			if (flag == 'main') {
				const {
					icon,
					id,
					label
				} = JSON.parse(config)
				let newarr = id.split(',')
				let newStr = ''
				let Joints = []
				newarr.forEach(item => {
					if (item.includes('$')) {
						let fileid = item.replace('$', '');
						newStr = newStr.concat(data[fileid])
						let columns = props.allCOLUMNS;

						columns.forEach(item1 => {
							if (fileid == item1.FIELD) {
								Joints.push(item1)
							}
						})
					} else {
						newStr = newStr.concat(item)
					}
				})
				return Joints
			} else if (flag == 'sub') {
				if (!config.id.includes('$')) return data[config.id]
				let newarr = config.id.split(',')
				let newStr = ''
				newarr.forEach(item => {
					let fileid = item.replace('$', '');
					newStr = newStr.concat(data[fileid] != undefined ? data[fileid] : '')
				})
				return newStr
			}
		} catch (error) {
			console.log("setExJoint配置出错", error)
		}
	}
</script>

<style scoped lang="scss">
	.content1 {
		// background-color: $bg-color-F3F3F3;
		margin-top: 18rpx;

		&-itempadding {
			background-color: #fff;
			margin-bottom: 15rpx;
			border-radius: 12rpx;
			padding: 12rpx 0rpx 0rpx 0rpx;
		}

		&-itempadding1 {
			background-color: #fff;
			margin-bottom: 15rpx;
			border-radius: 12rpx;
			padding: 12rpx 0rpx 12rpx 0rpx;
		}

		&-item {



			&-row {
				display: flex;
				justify-content: space-between;
				margin-top: 16rpx;
				padding: 6rpx 30rpx 22rpx;



				.head {
					margin-right: 30rpx;

					&-img {
						width: 75rpx;
						height: 75rpx;
					}
				}

				.row-content {
					flex: 1;


					.disflex {
						display: flex;
						align-items: center;
						margin-bottom: 5rpx;
					}

					.name {
						font-size: 28rpx;
						font-family: PingFang SC;
						font-weight: bold;
						color: #131313;
					}

					.tag {
						margin-left: 30rpx;
					}

					.cont {
						display: flex;
						align-items: center;

					}

					.text {
						font-size: 24rpx;
						font-family: PingFang SC;
						font-weight: 400;
						color: #888888;

					}

					.text1 {
						font-size: 24rpx;
						font-family: PingFang SC;
						font-weight: 400;
						color: #383838;

					}
				}

				.ExJoint {
					.navscroll {
						white-space: nowrap; // 设置内容不换行

						.item {
							display: inline-block; // 设置为行内块
							font-size: 24rpx;
							font-family: PingFang SC;
							font-weight: 400;
							color: rgba(83, 83, 83, 0.8);

						}

					}




				}



				.ExPhone {
					&-text {
						font-size: 24rpx;
						font-family: PingFang SC;
						font-weight: 400;
						color: #424242;

					}
				}


				.phone {
					width: 150rpx;
					height: 48rpx;
					border-radius: 24rpx;
					line-height: 48rpx;
					padding-left: 5rpx;
					padding-right: 5rpx;
					font-size: 24rpx;
					font-family: PingFang SC;
					font-weight: 400;
					background-color: #307CFF;
					text-align: center;
					color: white;

					&-img {
						margin-right: 2rpx;

					}
				}

				.phone1 {
					width: 120rpx;
					height: 48rpx;
					border-radius: 24rpx;
					line-height: 48rpx;
					padding-left: 5rpx;
					padding-right: 5rpx;
					font-size: 24rpx;
					font-family: PingFang SC;
					font-weight: 400;
					background-color: #307CFF;
					text-align: center;
					color: white;

					&-img {
						margin-right: 2rpx;

					}
				}

			}


		}



		.ExGrid {




			.item {
				margin-left: 1rpx;
				margin-top: 10rpx;
				height: 71rpx;
				background: #F2F7FF;
				flex: 1;



				.item_text {
					line-height: 71rpx;
					height: 18rpx;
					font-size: 24rpx;
					font-family: PingFang SC;
					font-weight: 400;
					color: #383838;

					text-align: center;
				}

			}



		}

	}
</style>
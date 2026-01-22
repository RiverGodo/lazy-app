var isIos
// #ifdef APP-PLUS
isIos = (plus.os.name == "iOS")
// #endif
const typeString = "number,int,float,decimal";
// import * as CryptoJS from "./crypto-js.min.js"
function formatTime(time) {
	if (typeof time !== 'number' || time < 0) {
		return time
	}
	var hour = parseInt(time / 3600)
	time = time % 3600
	var minute = parseInt(time / 60)
	time = time % 60
	var second = time

	return ([hour, minute, second]).map(function(n) {
		n = n.toString()
		return n[1] ? n : '0' + n
	}).join(':')
}

function formatLocation(longitude, latitude) {
	if (typeof longitude === 'string' && typeof latitude === 'string') {
		longitude = parseFloat(longitude)
		latitude = parseFloat(latitude)
	}

	longitude = longitude.toFixed(2)
	latitude = latitude.toFixed(2)

	return {
		longitude: longitude.toString().split('.'),
		latitude: latitude.toString().split('.')
	}
}
var dateUtils = {
	UNITS: {
		'年': 31557600000,
		'月': 2629800000,
		'天': 86400000,
		'小时': 3600000,
		'分钟': 60000,
		'秒': 1000
	},
	humanize: function(milliseconds) {
		var humanize = '';
		for (var key in this.UNITS) {
			if (milliseconds >= this.UNITS[key]) {
				humanize = Math.floor(milliseconds / this.UNITS[key]) + key + '前';
				break;
			}
		}
		return humanize || '刚刚';
	},
	format: function(dateStr) {
		var date = this.parse(dateStr)
		var diff = Date.now() - date.getTime();
		if (diff < this.UNITS['天']) {
			return this.humanize(diff);
		}
		var _format = function(number) {
			return (number < 10 ? ('0' + number) : number);
		};
		return date.getFullYear() + '/' + _format(date.getMonth() + 1) + '/' + _format(date.getDay()) + '-' +
			_format(date.getHours()) + ':' + _format(date.getMinutes());
	},
	parse: function(str) { //将"yyyy-mm-dd HH:MM:ss"格式的字符串，转化为一个Date对象
		var a = str.split(/[^0-9]/);
		return new Date(a[0], a[1] - 1, a[2], a[3], a[4], a[5]);
	}
};

function getBaseUrl() {
	let BaseUrl;
	uni.getStorage({
		key: 'baseUrl',
		success: function(res) {
			BaseUrl = res.data;
		}
	});
}
// 获取今天的月份
function getToMonth() {
	const date = new Date();
	let year = date.getFullYear();
	let month = date.getMonth() + 1;
	month = month > 9 ? month : '0' + month;
	// let day = 1;
	// return `${year}-${month}-${day}`;
	return `${year}-${month}`;
}
// 获取今天的日期
function getToDay() {
	const date = new Date();
	let year = date.getFullYear();
	let month = date.getMonth() + 1;
	let day = date.getDate();
	month = month > 9 ? month : '0' + month;
	day = day > 9 ? day : '0' + day;
	return `${year}-${month}-${day}`;
}

// 获取多少天后的日期
function GetDateAfter(AddDayCount) {
	var AddDayCount = parseInt(AddDayCount);
	var dd = new Date();
	dd.setDate(dd.getDate() + AddDayCount); //获取AddDayCount天后的日期 
	var y = dd.getFullYear();
	var m = dd.getMonth() + 1; //获取当前月份的日期 
	var d = dd.getDate();

	function checkT(s) {
		return s < 10 ? '0' + s : s;
	}
	return y + "-" + checkT(m) + "-" + checkT(d);
}

// 获取本月第一天
function getMonthDay() {
	var dd = new Date();
	var y = dd.getFullYear();
	var m = dd.getMonth() + 1; //获取当前月份的日期 
	var d = '1';

	function checkT(s) {
		return s < 10 ? '0' + s : s;
	}
	return y + "-" + checkT(m) + "-" + checkT(d);
}

// 设置开始时间 0：本日、1：本月、2：本年:3：自定义区间  

function setStartDay(t, d = 0) {
	let AAA = {
		0: getToDay(),
		1: getMonthDay(),
		2: new Date().getFullYear() + '-01-01',
		3: GetDateAfter(d),
	}
	return AAA[t];
}


// 身份证号验证
var aCity = {
	11: "北京",
	12: "天津",
	13: "河北",
	14: "山西",
	15: "内蒙古",
	21: "辽宁",
	22: "吉林",
	23: "黑龙江",
	31: "上海",
	32: "江苏",
	33: "浙江",
	34: "安徽",
	35: "福建",
	36: "江西",
	37: "山东",
	41: "河南",
	42: "湖北",
	43: "湖南",
	44: "广东",
	45: "广西",
	46: "海南",
	50: "重庆",
	51: "四川",
	52: "贵州",
	53: "云南",
	54: "西藏",
	61: "陕西",
	62: "甘肃",
	63: "青海",
	64: "宁夏",
	65: "新疆",
	71: "台湾",
	81: "香港",
	82: "澳门",
	91: "国外"
}

function isCardID(sId) {
	var iSum = 0;
	var info = "";
	if (!/^\d{17}(\d|x)$/i.test(sId)) return "身份证长度或格式错误";
	sId = sId.replace(/x$/i, "a");
	if (aCity[parseInt(sId.substr(0, 2))] == null) return "身份证地区非法";
	var sBirthday = sId.substr(6, 4) + "-" + Number(sId.substr(10, 2)) + "-" + Number(sId.substr(12, 2));
	var d = new Date(sBirthday.replace(/-/g, "/"));
	if (sBirthday != (d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate())) return "身份证上的出生日期非法";
	for (var i = 17; i >= 0; i--) iSum += (Math.pow(2, i) % 11) * parseInt(sId.charAt(17 - i), 11);
	if (iSum % 11 != 1) return "身份证号非法";
	//aCity[parseInt(sId.substr(0,2))]+","+sBirthday+","+(sId.substr(16,1)%2?"男":"女");//此次还可以判断出输入的身份证号的人性别
	return true;
}
// 手机号验证
function isMobile(tel) {
	var regex = /0?(13|14|15|16|17|18|19)[0-9]{9}/;
	if (!regex.test(tel)) return "手机号格式错误！";
	return true;
}
// 中文姓名验证
function isChines(name) {
	var regex = /^[\u4E00-\u9FA5]{1,6}$/;
	if (!regex.test(name)) return false;
	return true;
}
// 车牌号验证
function isCarNumber(car) {
	var result = false;
	if (car.length > 6 && car.length < 9) {
		// var regex =
		// 	/^(([京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-Z](([0-9]{5}[DF])|([DF]([A-HJ-NP-Z0-9])[0-9]{4})))|([京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-Z][A-HJ-NP-Z0-9]{4}[A-HJ-NP-Z0-9挂学警港澳使领]))$/;
		var regex = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]$/
		if (!regex.test(car)) {
			result = "车牌格式错误！"
		} else {
			result = regex.test(car);
		}
	}
	return result;
}

// 验证正整数
function isInteger(e) {
	var regex = /^[1-9]\d*$/;
	if (!regex.test(e)) {
		return false;
	} else {
		return true;
	}
}
// 大于= 0的数字，包含小数
function isIntNum(e) {
	var regex = /^[0-9]\d*(\.\d+)?$/;
	if (!regex.test(e)) {
		return false;
	} else {
		return true;
	}
}
// 判断参数是否已经存在数组内      存在false   不存在true
function checkArray(e, Arrays) {
	let flag = true;
	for (let i in Arrays) {
		if (e == Arrays[i]) {
			return false;
		}
	}
	return flag;
}

function hideBirthday(e) {
	var idcard = '';
	if (e) {
		idcard = e.replace(/^(.{6})(?:\d+)(.{4})$/, "$1****$2");
	}
	return idcard;
}

// 获取表单数据  
function getValueByclass(getVal, getHtm) {
	let myobject = {};
	if (getVal) {
		let formID = document.getElementsByClassName(getVal);
		for (var i = 0; i < formID.length; i++) {
			let oneId = formID[i].id;
			myobject[oneId] = document.getElementById(oneId).value;
		}
	}
	if (getHtm) {
		let formID2 = document.getElementsByClassName(getHtm);
		for (var i = 0; i < formID2.length; i++) {
			let oneId2 = formID2[i].id;
			myobject[oneId2] = document.getElementById(oneId2).innerHTML;
		}
	}
	return myobject;
}

function getRules(data, formData) {
	let rule = [];
	for (var i = 0; i < data.length; i++) {
		let t = {}; // ISQUERYSORT   && data[i].IsShow == 1
		t.name = data[i].ID;
		t.checkType = 'NotNull' // data[i].FIELDTYPE
		t.checkRule = '';
		t.errorMsg = data[i].Label + '不能为空或格式错误';
		if (data[i].IsRequire == 1 && data[i].IsShow == 1) {
			t.checkType = data.Rules || 'NotNull'
			rule.push(t);
		} else if (data[i].IsRequire != 0 && data[i].IsRequire != 1 && data[i].IsRequire != '' && data[i].IsRequire !=
			null && formData) {
			if (actionJS(formData, data[i].IsRequire)) {
				t.checkType = data.Rules || 'NotNull'
				rule.push(t);
			}
		}
	}
	return rule;
}

function actionJS(Data, str) {
	let a = false,
		MData = Data,
		SData = Data;

	// #ifdef MP-WEIXIN
	if (str) {
		return true
	} else {
		return false
	}
	// #endif

	// #ifdef H5 || APP-PLUS
	if (str && eval(str)) {
		return true
	} else {
		return false
	}
	// #endif	


}

// 获取url 后面的参数 
function getUrlParamteter(url) {
	let reg = /([^&?=]+)=([^&?=]+)/g,
		obj = {};
	url.replace(reg, function() {
		obj[arguments[1]] = arguments[2];
	})
	return obj;
}

function forMatNum(num) {
	return num < 10 ? '0' + num : num + '';
}

function initDays(year, month) {
	let totalDays = new Date(year, month, 0).getDate();
	let dates = [];
	for (let d = 1; d <= totalDays; d++) {
		dates.push(forMatNum(d));
	};
	return dates;
}

function initPicker(start, end, mode = "date", step, value, flag) {
	let aToday = new Date();
	let tYear, tMonth, tDay, tHours, tMinutes, tSeconds, defaultVal = [];
	let initstartDate = new Date(start);
	let endDate = new Date(end);
	if (start > end) {
		initstartDate = new Date(end);
		endDate = new Date(start);
	};
	let startYear = initstartDate.getFullYear();
	let startMonth = initstartDate.getMonth() + 1;
	let endYear = endDate.getFullYear();
	let years = [],
		months = [],
		days = [],
		hours = [],
		minutes = [],
		seconds = [],
		returnArr = [];
	let curMonth = flag ? value[1] * 1 : (value[1] + 1);
	let totalDays = new Date(startYear, curMonth, 0).getDate();
	for (let s = startYear; s <= endYear; s++) {
		years.push(s + '');
	};
	for (let m = 1; m <= 12; m++) {
		months.push(forMatNum(m));
	};
	for (let d = 1; d <= totalDays; d++) {
		days.push(forMatNum(d));
	}
	for (let h = 0; h < 24; h++) {
		hours.push(forMatNum(h));
	}
	for (let m = 0; m < 60; m += step * 1) {
		minutes.push(forMatNum(m));
	}
	for (let s = 0; s < 60; s++) {
		seconds.push(forMatNum(s));
	}
	if (flag) {
		returnArr = [
			years.indexOf(value[0]),
			months.indexOf(value[1]),
			days.indexOf(value[2]),
			hours.indexOf(value[3]),
			minutes.indexOf(value[4]) == -1 ? 0 : minutes.indexOf(value[4]),
			seconds.indexOf(value[5])
		]
	};
	switch (mode) {
		case "range":
			if (flag) {
				defaultVal = [returnArr[0], returnArr[1], returnArr[2], 0, returnArr[0], returnArr[1], returnArr[2]];
				return {
					years,
					months,
					days,
					defaultVal
				}
			} else {
				return {
					years,
					months,
					days
				}
			}
			break;
		case "date":
			if (flag) {
				defaultVal = [returnArr[0], returnArr[1], returnArr[2]];
				return {
					years,
					months,
					days,
					defaultVal
				}
			} else {
				return {
					years,
					months,
					days
				}
			}
			break;
		case "yearMonth":
			if (flag) {
				defaultVal = [returnArr[0], returnArr[1]];
				return {
					years,
					months,
					defaultVal
				}
			} else {
				return {
					years,
					months
				}
			}
			break;
		case "dateTime":
			if (flag) {
				defaultVal = returnArr;
				return {
					years,
					months,
					days,
					hours,
					minutes,
					seconds,
					defaultVal
				}
			} else {
				return {
					years,
					months,
					days,
					hours,
					minutes,
					seconds
				}
			}
			break;
		case "time":
			if (flag) {
				defaultVal = [returnArr[3], returnArr[4], returnArr[5]];
				return {
					hours,
					minutes,
					seconds,
					defaultVal
				}
			} else {
				return {
					hours,
					minutes,
					seconds
				}
			}
			break;
	}
}
// 延迟关闭加载中动画
function delayHide() {
	setTimeout(function() {
		uni.hideLoading();
	}, 1500);
}

/**
 * 获取指定日期的周的第一天、月的第一天、季的第一天、年的第一天
 * @param date new Date()形式，或是自定义参数的new Date()
 * @returns 返回值为格式化的日期，yy-mm-dd
 */
//日期格式化，返回值形式为yy-mm-dd
function timeFormat(date) {
	if (!date || typeof(date) === "string") {
		this.error("参数异常，请检查...");
	}
	var y = date.getFullYear(); //年
	var m = date.getMonth() + 1; //月
	var d = date.getDate(); //日
	m = m < 10 ? '0' + m : m;
	d = d < 10 ? '0' + d : d;
	return y + "-" + m + "-" + d;
}

//获取这周的周一
function getFirstDayOfWeek(date) {
	var weekday = date.getDay() || 7; //获取星期几,getDay()返回值是 0（周日） 到 6（周六） 之间的一个整数。0||7为7，即weekday的值为1-7
	date.setDate(date.getDate() - weekday + 1); //往前算（weekday-1）天，年份、月份会自动变化
	return timeFormat(date);
}
//获取当月第一天
function getFirstDayOfMonth(date) {
	date.setDate(1);
	return timeFormat(date);
}

//获取当季第一天
function getFirstDayOfSeason(date) {
	var month = date.getMonth();
	if (month < 3) {
		date.setMonth(0);
	} else if (2 < month && month < 6) {
		date.setMonth(3);
	} else if (5 < month && month < 9) {
		date.setMonth(6);
	} else if (8 < month) {
		date.setMonth(9);
	}
	date.setDate(1);
	return timeFormat(date);
}

//获取当年第一天
function getFirstDayOfYear(date) {
	date.setDate(1);
	date.setMonth(0);
	return timeFormat(date);
}
// 设置单据状态
function setStatus(data, value) {
	return setFormat(data, value);
}

// 格式化列表数据
function setFormat(e, value, data) {
	// e 配置中EXPESSION  , value是数据中值  data 为整条配置数据
	value = value + '';
	if (value == 'null' || value == 'undefined') {
		return '';
	} else if (!e) {
		return value;
	}
	// let Arrays = e.split('$');
	let color = '',
		text = '',
		status = '';
	let t = e.split('|');
	if (t[0] == 'FORMAT') {
		let keys = t[1].split(';');
		keys.forEach(items => {
			let textItem = data[items] ? data[items] : '';
			textItem += '		|		';
			text += textItem
		})
		return text = text.slice(0, text.lastIndexOf('|'));
	} else if (t[0] == 'Enum') {
		let t1 = t[1].split(';');
		t1.forEach((items, i) => {
			let a = items.split('-');
			if (a[0] == value) {
				return text = a[1];
			}
		})
	} else if (t[0] == 'UNIT') {
		return text = value + ' ' + t[1];
	}
	return text;

}

function openGPS() {
	let system = uni.getSystemInfoSync(); // 获取系统信息
	if (system.platform === 'android') { // 判断平台
		var context = plus.android.importClass("android.content.Context");
		var locationManager = plus.android.importClass("android.location.LocationManager");
		var main = plus.android.runtimeMainActivity();
		var mainSvr = main.getSystemService(context.LOCATION_SERVICE);
		if (!mainSvr.isProviderEnabled(locationManager.GPS_PROVIDER)) {
			uni.showModal({
				title: '重要提示',
				content: '为保证服务，请开启GPS定位服务功能！',
				showCancel: true, // 不显示取消按钮
				success(res) {
					if (res.cancel) {
						return plus.runtime.quit();
					}
					if (!mainSvr.isProviderEnabled(locationManager.GPS_PROVIDER)) {
						var Intent = plus.android.importClass('android.content.Intent');
						var Settings = plus.android.importClass('android.provider.Settings');
						var intent = new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS);
						main.startActivity(intent); // 打开系统设置GPS服务页面
					} else {
						console.log('GPS功能已开启');
					}
				}
			});
		}
	}

}


function openAllGPS(isIos) {
	let content = isIos ? "为保证签到成功，请打开系统设置->隐私->定位服务->开启定位服务" :
		"为保证签到成功，请务必开启GPS定位服务！"
	uni.showModal({
		title: '警告',
		content: content,
		showCancel: false, // 不显示取消按钮
		success(res) {
			if (res.cancel) {
				return plus.runtime.quit();
			}
			if (isIos) {
				var UIApplication = plus.ios.import("UIApplication");
				var application2 = UIApplication.sharedApplication();
				var NSURL2 = plus.ios.import("NSURL");
				// var setting2 = NSURL2.URLWithString("prefs:root=LOCATION_SERVICES");		
				var setting2 = NSURL2.URLWithString("app-settings:");
				application2.openURL(setting2);

				plus.ios.deleteObject(setting2);
				plus.ios.deleteObject(NSURL2);
				plus.ios.deleteObject(application2);
			} else {
				var main = plus.android.runtimeMainActivity();
				var Intent = plus.android.importClass('android.content.Intent');
				var Settings = plus.android.importClass('android.provider.Settings');
				var intent = new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS);
				main.startActivity(intent); // 打开安卓系统设置GPS服务页面
			}
		}
	});
}


// 上传GPS 坐标
function uploadGps(baseUrl, userName, userId) {
	uni.getLocation({
		type: 'gcj02',
		success: function(result) {
			// result.latitude,result.longitude
			let data = {
				"Account": userName,
				"UserId": userId,
				"Longitude": result.longitude,
				"Latitude": result.latitude
			}
			uni.request({
				url: baseUrl + '/api/Common/GspLocation', // api.apiPublic.GspLocation,
				method: 'POST',
				data: data,
				success: function(res) {}
			})

		}
	});
}

function runUploadGps(baseUrl, userName, userId) {
	setInterval(function() {
		uploadGps(baseUrl, userName, userId);
	}, 60000)
}


function strToArray(str) {
	if (!str && str.length < 1) {
		return [];
	}
	let arr = str.split(';');
	let tnt = arr.map((item, index) => {
		let a = item.split('-');
		let b = {};
		b.id = a[0];
		b.name = a[1];
		return b;
	})
	let t = str.split(';');
	if (!str.slice(str.lastIndexOf(';') + 1, -1)) {
		tnt.pop();
	}
	return tnt;
}

function speak(contents) {
	var speaktext = contents; //传入的值是需要播报的内容
	switch (plus.os.name) {
		case "iOS":
			var AVSpeechSynthesizer = plus.ios.importClass("AVSpeechSynthesizer");
			var AVSpeechUtterance = plus.ios.importClass("AVSpeechUtterance");
			var AVSpeechSynthesisVoice = plus.ios.import("AVSpeechSynthesisVoice");
			var sppech = new AVSpeechSynthesizer();
			var voice = AVSpeechSynthesisVoice.voiceWithLanguage("zh-CN");
			var utterance = AVSpeechUtterance.speechUtteranceWithString(speaktext);
			utterance.setVoice(voice);
			sppech.speakUtterance(utterance);
			plus.ios.deleteObject(voice);
			plus.ios.deleteObject(utterance);
			plus.ios.deleteObject(sppech);
			break;
		case "Android":
			if (parseInt(plus.os.version) >= 8) {
				/* console.log(plus.os.version);
				var timestamp = Date.parse(new Date());  
					if(!plus.storage.getItem("oneTime")){  
							getBaiDuToken(msg.content); //获取百度token  
							plus.storage.setItem("oneTime",JSON.stringify(timestamp));  
					}else{  
							var oneTime = plus.storage.getItem("oneTime");  
							if((parseInt(timestamp)-parseInt(oneTime)) > 24*60*60){ //因为token24小时后过期,重新获取一次  
									console.log("大于24小时");  
									plus.storage.setItem("oneTime",JSON.stringify(timestamp)); //大于24小时就更新,再次获取token  
									getBaiDuToken(msg.content); //获取百度token  
							}else{  
									//小于24小时无需重新获取百度token  
									console.log("小于24小时");  
									baiduAubio(msg.content);  
							}  
					} */
			} else {
				var main = plus.android.runtimeMainActivity();
				var SpeechUtility = plus.android.importClass("com.iflytek.cloud.SpeechUtility");
				SpeechUtility.createUtility(main, "appid=53feacdd");
				var SynthesizerPlayer = plus.android.importClass("com.iflytek.cloud.SpeechSynthesizer");
				var play = SynthesizerPlayer.createSynthesizer(main, null);
				play.startSpeaking(speaktext, null);
			}
			break;
	}


}

// 弹出协议
function openProtocol(url, titles) {
	uni.request({
		url: url,
		method: 'POST',
		success: function(result) {
			if (result.statusCode == 200 && result.data.IsSuccess) {
				let main = result.data.Result;
				uni.showModal({
					title: titles || '提示',
					content: main,
					success: function(res) {

					}
				});
			} else {
				uni.showToast({
					icon: 'none',
					title: '请求错误' + result.data.Message
				})
			}
		}
	})
}

// 获取当天的上个月的今天 或者下个月的今天
function getXmonthToday(type) {
	// type 0 是当天 -1 是上个月   1是下个月
	var now = new Date(); // 可以传值调式 now = new Date(2019,2,30); 今天是3月30号
	var year = now.getFullYear(); //getYear()+1900=getFullYear()
	var month = now.getMonth() + 1; //0-11表示1-12月
	var day = now.getDate(); // 当天日期
	if (parseInt(month) < 10) {
		month = "0" + month;
	}
	if (parseInt(day) < 10) {
		day = "0" + day;
	}
	now = year + '-' + month + '-' + day; // 如果取当月日期可直接 return 返回

	var preMonth = parseInt(month) - 1;
	preMonth = preMonth < 10 ? '0' + preMonth : preMonth; // 获取上个月的值
	var nextMonth = parseInt(month) + 1;
	nextMonth = nextMonth < 10 ? '0' + nextMonth : nextMonth; // 获取下个月个月的值

	if (parseInt(month) == 1 && type == -1) { //如果是1月份，要上个月 ，则取上一年的12月份
		return (parseInt(year) - 1) + '-12-' + day;
	} else if (parseInt(month) == 12 && type == 1) { // 如果是12月，要下个月，取下一年的1月
		return (parseInt(year) + 1) + '-01-' + day;
	}

	var preSize = new Date(year, parseInt(month) - 1, 0).getDate(); //上月总天数
	var nextSize = new Date(year, parseInt(month) + 1, 0).getDate(); //下月总天数
	// console.log(preSize, nextSize)
	if (preSize < parseInt(day) && type == -1) { // 取上个月，如果上个月总天数小于本月今天，取上个月最后一天    
		return year + '-' + preMonth + '-' + preSize;
	} else if (nextSize < parseInt(day) && type == 1) { // 如果下个月总天数小于本月今天，取下个月最后一天  
		return year + '-' + nextMonth + '-' + nextSize;
	}

	if (type == -1) {
		return year + '-' + preMonth + '-' + day;
	} else if (type == 1) {
		return year + '-' + nextMonth + '-' + day;
	} else if (type == 0) {
		return now;
	}
}
// 计算润年 
function isLeapYear(year) {
	return (year % 4 == 0) && (year % 100 != 0 || year % 400 == 0);
}
// 重置默认日期
function setDefaultDate(type, num) {
	// type 0 是当天  , m 是月分，y 是年份  type 某个月的今天 
	var now = new Date(); // 可以传值调式 now = new Date(2019,2,30); 今天是3月30号
	var year = now.getFullYear(); //getYear()+1900=getFullYear()
	var month = now.getMonth() + 1; //0-11表示1-12月
	var day = now.getDate(); // 当天日期
	var num = parseInt(num);
	if (parseInt(month) < 10) {
		month = "0" + month;
	}
	if (parseInt(day) < 10) {
		day = "0" + day;
	}

	if (type == 0) {
		return year + '-' + month + '-' + day;
	} // 如果取当月日期可直接 return 返回

	if (type == 'Y') {
		var resYear = year + num; // 计算后的年 
		if (parseInt(month) == 2) { // 如果是2月，是平年 ，今天又是2/29日 ，日期设置为28号
			if (!isLeapYear(resYear) && parseInt(day) == 29) { // 判断是否是闰年 2月是29天。
				day = 28;
			}
		}
		return resYear + '-' + month + '-' + day;
	} else if (type == 'M') {
		var resMonth = parseInt(month) + parseInt(num); // 计算后的月数
		// preMonth = preMonth < 10 ? '0' + preMonth : preMonth;
		if (resMonth > 0 && resMonth > 12) {
			var newYear = year + 1;
			var newMonth = resMonth - 12;
			var allDayNum = new Date(newYear, newMonth, 0).getDate(); // 该月的总天数
			newMonth = newMonth < 10 ? '0' + newMonth : newMonth;
			if (allDayNum < parseInt(day)) { // 该月最大天数小于今天
				return newYear + '-' + newMonth + '-' + allDayNum;
			}
			newMonth
			return newYear + '-' + newMonth + '-' + day;
		} else if (resMonth > 0 && resMonth < 13) {
			resMonth = resMonth < 10 ? '0' + resMonth : resMonth;
			var allDayNum = new Date(year, resMonth, 0).getDate(); // 该月的总天数
			if (allDayNum < parseInt(day)) { // 该月最大天数小于今天
				return year + '-' + resMonth + '-' + allDayNum;
			}
			return year + '-' + resMonth + '-' + day;
		} else if (resMonth < 0) {
			var newYear = year - 1;
			var newMonth = resMonth + 12; // 计算后的月份
			var allDayNum = new Date(newYear, newMonth, 0).getDate(); // 该月的总天数
			newMonth = newMonth < 10 ? '0' + newMonth : newMonth;
			if (allDayNum < parseInt(day)) { // 该月最大天数小于今天
				return newYear + '-' + newMonth + '-' + allDayNum;
			}
			return newYear + '-' + newMonth + '-' + day;
		}
	}

}



function resolveDate(data, type) {
	var myDate = new Date(); //实例一个时间对象；
	let HH = myDate.getHours(); //获取系统时， 
	let MS = myDate.getMinutes(); //分 
	let SS = myDate.getSeconds(); //秒 
	let time = '',
		mdate = '',
		dateTime = '';
	if (data.indexOf("CurrentDateTime") > -1) {
		let dtval = data.split('|');
		if (dtval[1].indexOf('M') > -1) {
			let type = dtval[1].replace('M', '');
			mdate = setDefaultDate('M', type);
		} else if (dtval[1].indexOf('D') > -1) {
			let type = dtval[1].replace('D', '');
			mdate = GetDateAfter(type);
		} else if (dtval[1].indexOf('Y') > -1) {
			let type = dtval[1].replace('Y', '');
			mdate = setDefaultDate('Y', type);
		}

		// 判断是否需要带上时间
		if (type == "hour") {
			time = " " + materTime(HH)
		} else if (type == "minute") {
			time = " " + materTime(HH) + ":" + materTime(MS)
		} else if (type == "second") {
			time = " " + materTime(HH) + ":" + materTime(MS) + ":" + materTime(SS)
		}
		dateTime = dtval[2] ? mdate + ' ' + dtval[2] : mdate + time
	}
	return dateTime;
}

function materTime(DD) {
	DD = DD > 9 ? DD : '0' + DD
	return DD;
}

// 计算坐标距离
function Rad(d) {
	return d * Math.PI / 180.0; //经纬度转换成三角函数中度分表形式。
}

function GetDistance(lat1, lng1, lat2, lng2) {
	var radLat1 = Rad(lat1);
	var radLat2 = Rad(lat2);
	var a = radLat1 - radLat2;
	var b = Rad(lng1) - Rad(lng2);
	var s = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin(a / 2), 2) +
		Math.cos(radLat1) * Math.cos(radLat2) * Math.pow(Math.sin(b / 2), 2)));
	s = s * 6378.137; // EARTH_RADIUS;
	s = Math.round(s * 10000) / 10000; //输出为公里
	//s=s.toFixed(4);
	return s * 1000;
}

function judgeSign(allPark, lat, lon) { // 计算坐标距离
	// console.log(allPark);
	// console.log(lat, lon);
	let status = false,
		carParkLast, err = '未知错误';
	if (allPark.carParkList.length < 1) {
		return {
			ok: false,
			err: '未配置停车场'
		};
	};
	let firstDistance = 0,
		distance = [],
		getIndex = 0,
		myRADIUS;

	let getOkPark = allPark.carParkList.filter(item => {
		return item.PK_ORG == allPark.PK_ORG;
	})

	if (getOkPark.length == 0) {
		err = '未找到该单据下的停车场';
	} else {
		getOkPark.forEach((item, index) => {
			let tt = GetDistance(lat, lon, item.LATITUDE, item.LONGITUDE);
			// console.log(tt, item.RADIUS);
			if (tt < item.RADIUS) { // 在允许签到范围内
				distance.push(tt);
				status = true;
				item.myRADIUS = tt;
				getIndex = index;
				err = '';
				if (index != 0 && distance[index] < distance[index - 1]) {
					getIndex = index;
					carParkLast = item;
					item.myRADIUS = tt;
					err = '';
				}
			} else {
				err = '您不在签到范围内';
			}
		})
	}
	let b = allPark.carParkList[getIndex];
	// console.log(getIndex);
	// console.log(distance);
	return {
		ok: status,
		item: b,
		err: err
	};

}

function tips(t, d = 2000) {
	uni.showToast({
		title: t,
		icon: 'none',
		duration: d
	})
}

function showLoading() {
	uni.showLoading({
		title: '加载中...',
		mask: true
	})
}


function toNum(a) {
	var a = a.toString();
	//这里变了
	var c = a.split(/\D/);
	var num_place = ["", "0", "00", "000", "0000"],
		r = num_place.reverse();
	for (var i = 0; i < c.length; i++) {
		var len = c[i].length;
		c[i] = r[len] + c[i];
	}
	var res = c.join('');
	return res;
}

function vsVersion(a, b) {
	var _a = toNum(a),
		_b = toNum(b);
	if (_a == _b || _a > _b) return false;
	if (_a < _b) return true;
}

import axios from '@/common/axios.js'

// 获取更新
function handleUpdate(isTip = 0) {
	let version = plus ? plus.runtime.version : '0';
	let dcType = plus.os.name == 'iOS' ? 2 : 1;
	let URL = '/sys/app/version/getDataByType';
	let query = {
		"VTYPE": dcType,
		"BILLFROM": getApp().globalData.appType ,
		"SORTNAME": "CREATIONTIME",
		"REVERSE": "desc",
		"MODULEID": "1",
		"PAGEID": "2",
	}
	axios(URL, query).then(res => {
		if (!res.RESULT) return;
		let newData = res.RESULT
		let {
			VERSIONCODE,
			UPDATEDESC,
			DOWNLOADURL,
			ISUPDATE
		} = newData;
		if (vsVersion(version, VERSIONCODE)) {
			updateAppTTT(DOWNLOADURL, UPDATEDESC, '版本更新', ISUPDATE)
		} else {
			if (isTip) {
				return uni.showToast({
					title: '您已经是最新版本',
					icon: 'none'
				})
			}
		}
	}).catch(err => {
		console.log(444, err);
	})
}

function updateAppTTT(downUrl, message, titles, ISUPDATE) {
	uni.showModal({ //提醒用户更新
		title: titles,
		showCancel: ISUPDATE ? false : true,
		content: message,
		success: (res) => {
			if (res.confirm) {
				if (plus.os.name == 'iOS') {
					plus.runtime.openURL('https://apps.apple.com/cn/app/id1567853569');
				} else {
					uni.hideTabBar()
					downFile(downUrl)
				}
			}
		},
	})
}

function downFile(downUrl) {
	downUrl = downUrl.includes('http') ? downUrl : getApp().globalData.BaseURL + downUrl
	var downloadTask = uni.downloadFile({
		url: downUrl, //仅为示例，并非真实接口地址。
		complete: () => {}
	});

	var prg = 0;
	var showLoading = plus.nativeUI.showWaiting("正在下载"); //创建一个showWaiting对象 

	var dtask = plus.downloader.createDownload(downUrl, {}, function(d, status) {
		// 下载完成 
		if (status == 200) {
			uni.hideLoading();
			showLoading.setTitle("下载完成");
			plus.nativeUI.closeWaiting();
			plus.runtime.install(plus.io.convertLocalFileSystemURL(d.filename), {
					force: true
				}, function() {
					plus.nativeUI.closeWaiting();
					plus.nativeUI.alert('应用更新完成', function() {
						//'应用更新完成！'
						plus.runtime.restart();
					});
				},
				function(error) {
					uni.showTabBar()
					uni.showToast({
						title: '安装失败' + error.message,
						mask: false,
						duration: 1500
					});
				})
		} else {
			plus.nativeUI.closeWaiting();
			uni.showToast({
				title: '更新失败',
				mask: false,
				duration: 1500
			});
		}
	});
	dtask.start();
	downloadTask.onProgressUpdate((res) => {
		prg = res.progress
		console.log("正在下载" + prg + "%");
		showLoading.setTitle("正在下载" + prg + "%");
		if (prg == 100) {
			showLoading.setTitle("正在解析安装包");
		}
	});
}


// 跳转到**应用**的权限页面
function gotoAppPermissionSetting() {
	if (isIos) {
		var UIApplication = plus.ios.import("UIApplication");
		var application2 = UIApplication.sharedApplication();
		var NSURL2 = plus.ios.import("NSURL");
		// var setting2 = NSURL2.URLWithString("prefs:root=LOCATION_SERVICES");		
		var setting2 = NSURL2.URLWithString("app-settings:");
		application2.openURL(setting2);

		plus.ios.deleteObject(setting2);
		plus.ios.deleteObject(NSURL2);
		plus.ios.deleteObject(application2);
	} else {
		var Intent = plus.android.importClass("android.content.Intent");
		var Settings = plus.android.importClass("android.provider.Settings");
		var Uri = plus.android.importClass("android.net.Uri");
		var mainActivity = plus.android.runtimeMainActivity();
		var intent = new Intent();
		intent.setAction(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
		var uri = Uri.fromParts("package", mainActivity.getPackageName(), null);
		intent.setData(uri);
		mainActivity.startActivity(intent);
	}
}

// 设置页面标题
function setPageTitle(d) {
	uni.setNavigationBarTitle({
		title: d
	});
}

function openShowModal(title, content, callBack) {
	uni.showModal({ //提醒用户更新
		title: title,
		showCancel: true,
		content: content,
		success: (res) => {
			if (res.confirm) {
				callBack()
			}
		}
	})
}

function openShowConfirm(type, content, callBack) {
	let okText = {
		'alert': '我知道了',
		'confirm': '确定',
		'continue': '继续',
	}
	let showCancel = type == 'alert' ? false : true,
		confirmText = okText[type];
	uni.showModal({ //提醒用户更新
		title: '提示',
		showCancel: true,
		confirmText: confirmText,
		content: content,
		success: (res) => {
			if (res.confirm && type != 'alert') {
				callBack()
			}
		}
	})
}

// UT_Audit
function UT_Audit(url, data, callBack) {
	let msg = `您确定要审核通过-${data.PK_ASSIGNPLAN}-单据？`;
	uni.showModal({ //提醒用户更新
		title: '审核提示',
		showCancel: true,
		content: msg,
		success: (res) => {
			if (res.confirm) {
				callBack()
			}
		}
	})
}

// Void
function UT_Void(url, data, callBack) {
	let msg = `您确定要作废-${data.PK_ASSIGNPLAN}-单据？`;
	uni.showModal({ //提醒用户更新
		title: '作废提示',
		showCancel: true,
		content: msg,
		success: (res) => {
			if (res.confirm) {
				callBack()
			}
		}
	})
}

// 图片查看 传图片地址
function previewImage(imageList) {
	let baseUrl = getApp().globalData.BaseURL
	imageList = imageList.indexOf('http') > -1 ? imageList : baseUrl + imageList;
	uni.previewImage({
		current: 0,
		urls: [imageList]
	})
}

// 计量单位校验
function setSuffix(cf, data) {
	if (!cf) {
		return '';
	}
	if (cf == 'UNIT') {
		return data.UNIT;
	}
	return cf;
}


// 列表数据解析 主要解析枚举和 单位
// function resolveItem(cf, val) {
// 	console.log(cf);
// 	if (!cf.Other && !cf.Suffix) {
// 		return val[cf.ID] + '' == '0' ? '0' : (val[cf.ID] + '' == 'null' ? '' : val[cf.ID]);
// 	} else if (cf.Other && cf.Controls == "ExEnum") {
// 		let m = JSON.parse(cf.Other);
// 		return m[val[cf.ID]]
// 	}
// 	if (cf.Suffix && cf.Suffix == "UNIT") {
// 		return val[cf.ID] + val.UNIT;
// 	} else if (cf.Suffix) {
// 		return val[cf.ID] + '/' + cf.Suffix;
// 	}
// 	return val[cf.ID] + '' == '0' ? '0' : (val[cf.ID] + '' == 'null' ? '' : val[cf.ID]);
// }

function resolveItem(cf, val) {
	if (!cf.Other && !cf.Suffix) {
		let AAA = val[cf.ID] + '' == '0' ? '0' : (val[cf.ID] + '' == 'null' ? '' : val[cf.ID]);
		return {
			v: AAA,
			color: ''
		};
	} else if (cf.Other && cf.Controls == "ExEnum") {
		let m = JSON.parse(cf.Other);
		return Array.isArray(m) ? resetColor(m, val[cf.ID]) : {
			v: m[val[cf.ID]],
			color: ''
		};
	} else if ((cf.Controls == "ExReadCard" || cf.Controls == "ExSearchMatch") && !cf.Suffix) {
		let AAA = val[cf.ID] + '' == '0' ? '0' : (val[cf.ID] + '' == 'null' ? '' : val[cf.ID]);
		return {
			v: AAA,
			color: ''
		};
	}

	if (cf.Suffix && cf.Suffix == "UNIT") {
		let AAA = val[cf.ID] + val.UNIT;
		return {
			v: AAA,
			color: ''
		};
	} else if (cf.Suffix) {
		let AAA = val[cf.ID] + '/' + cf.Suffix;
		return {
			v: AAA,
			color: ''
		};
	}
	return val[cf.ID] + '' == '0' ? '0' : (val[cf.ID] + '' == 'null' ? '' : val[cf.ID]);
}
//  枚举的数组转换为带颜色的问本
function resetColor(arr, val) {
	// console.log(arr,val);
	let index = arr.findIndex(i => {
		return i.id == val;
	})
	if (index == -1) {
		return {
			v: '',
			color: ''
		}
	}
	let CC = (arr[index] && arr[index].color) ? arr[index].color : 'black'
	let color = 'c-' + arr[index].color + ' text-bold';
	return {
		v: arr[index].name,
		color: color
	}
}

// function resolveItem(key, val, Other, Suffix,unit) {
// 	if (!Other && !Suffix) {
// 		return val[key];
// 	} else if (Other) {
// 		let m = JSON.parse(Other);
// 		return m[val[key]]
// 	}
// 	if (Suffix && Suffix == "UNIT" || key == 'UNIT') {
// 		return val[key] + val;
// 	} else if (Suffix) {
// 		return val[key] + '/' + Suffix;
// 	}
// }

function UnitConversion(val, unit) {
	val = val * 1;
	let num;
	if (!val || val == '' || val == undefined || val == null) return `0 ${unit}`
	if (val) {
		if (val > 99999999) {
			num = (Math.floor(val / 10000000) / 10);
			unit = '亿' + unit;
		} else if (val > 9999999) { //大于9999显示x.xx万
			num = (Math.floor(val / 1000000) / 10);
			unit = '千万' + unit;
		} else if (val > 999999) { //大于9999显示x.xx万
			num = (Math.floor(val / 100000) / 10);
			unit = '百万' + unit;
		} else if (val > 9999) { //大于9999显示x.xx万
			num = (Math.floor(val / 1000) / 10);
			unit = '万' + unit;
		} else if (val < 9999 && val > 0) {
			num = val;
		} else {
			num = 0
		}
		return `${num} ${unit}`;
	}
}


// 初始化表单
function initForm(data = []) {
	let _formValue = {
		EnumData: {}
	};
	let typeString = 'number,int,float,decimal';
	data.forEach((item, index) => {
		_formValue[item.ID] = item.Default || '';
		if (item.Controls == "ExEnum" && item.Other) {
			// console.log(item.Other);
			let range =
				item.Other.indexOf("[") > -1 ? JSON.parse(item.Other) : [];
			let a = 0;
			range.forEach((itemC, indexC) => {
				itemC.id == item.Default ? (a = indexC) : '';
			});
			_formValue[item.ID + "Index"] = a;
			_formValue[item.ID + "Range"] = range;
			_formValue[item.ID] = range[a].id
			if (item.Default == '') {
				_formValue[item.ID] = range[0].id
			}
		} else if (item.Controls == "ExDate") {
			_formValue[item.ID] = GetDateAfter(item.Default || 0);
		} else if (item.Controls == "ExDateTime") {
			var myDate = new Date(); //实例一个时间对象； 
			let YY = myDate.getFullYear(); //获取系统的年； 
			let MM = myDate.getMonth() + 1; //获取系统月份，由于月份是从0开始计算，所以要加1 
			let DD = myDate.getDate(); // 获取系统日， 
			let HH = myDate.getHours(); //获取系统时， 
			let MS = myDate.getMinutes(); //分 
			let SS = myDate.getSeconds(); //秒 
			MM = MM > 9 ? MM : '0' + MM
			DD = DD > 9 ? DD : '0' + DD
			HH = HH > 9 ? HH : '0' + HH
			MS = MS > 9 ? MS : '0' + MS
			SS = SS > 9 ? SS : '0' + SS
			if (item.FieldType == "year") {
				_formValue[item.ID] = YY
			} else if (item.FieldType == "month") {
				_formValue[item.ID] = YY + '-' + MM
			} else if (item.FieldType == "day") {
				_formValue[item.ID] = GetDateAfter(item.Default || 0)
			} else if (item.FieldType == "hour") {
				_formValue[item.ID] = GetDateAfter(item.Default || 0) + " " + HH
			} else if (item.FieldType == "minute") {
				_formValue[item.ID] = GetDateAfter(item.Default || 0) + " " + HH + ":" + MS
			} else if (item.FieldType == "second") {
				_formValue[item.ID] = GetDateAfter(item.Default || 0) + " " + HH + ":" + MS + ":" + SS
			}
			if (item.Default.indexOf('-') > 0) {
				_formValue[item.ID] = item.Default
			} else if (item.Default.indexOf('CurrentDateTime') > -1) {
				_formValue[item.ID] = resolveDate(item.Default, item.FieldType)
			}
			// else if( item.Default*0 != NaN && typeof(item.Default*0) == 'number' ){
			// }

		} else if (item.Controls == "ExSwitch") {
			_formValue[item.ID] = item.Default || ''
		} else if (item.Controls == "ExAesTextBox") {
			_formValue.EnumData[item.ID] = null
		} else if (item.Controls == "ExNumber") {
			_formValue[item.ID] = item.Default * 1 || null;
		}

		if (typeString.includes(item.FieldType)) {
			_formValue[item.ID] = _formValue[item.ID] * 1 || null
		}
	});
	return _formValue;
}

// 图片上传  sourceType = 1 是否是可以相册，album 从相册选图    camera 使用相机
function updateImg(sourceType, Num = 1, callBack) {
	// console.log(sourceType, Num);
	let token = getApp().globalData.Token;
	let baseUrl = getApp().globalData.BaseURL
	let sourceTypeS = sourceType == 1 ? ['camera', 'album'] : ['camera'];
	uni.chooseImage({
		count: Num,
		sourceType: sourceTypeS,
		success: (chooseImageRes) => {
			const tempFilePaths = chooseImageRes.tempFilePaths;
			// console.log(tempFilePaths);
			uni.uploadFile({
				url: baseUrl + '/api/Common/Upload',
				filePath: tempFilePaths[0],
				name: 'file',
				header: {
					Authorization: 'BasicAuth ' + token
				},
				formData: {
					'userId': ""
				},
				success: (uploadFileRes) => {
					if (uploadFileRes.statusCode == 200) {
						let res = JSON.parse(uploadFileRes.data)
						let imgUrlStr = res.Result[0];
						callBack(imgUrlStr)
					} else {
						uni.showToast({
							title: '上传失败' + uploadFileRes.errMsg,
							icon: 'none'
						});
					}
				}
			});
		}
	});
}

// 切换主题 webview原生标题，button是否隐藏
function resetTheme(webview, button) {
	// const value = uni.getStorageSync('theme');
	// console.log(webview);
	// let textColor = value == "#1677ff" ? "#ffffff" : "#1f1f1f";
	webview.setStyle({
		"titleNView": {
			"titleText": "",
			"titleSize": "16px",
			"titleAlign": "center",
			"titleColor": "#010101",
			"buttons": [{
				"text": "确定",
				"fontSize": "16px",
				"color": "#1964F8",
				"fontWeight": 500,
				"marginRight": 30,
				"width": button
			}]
		}
	});
	// if (button) {
	// 	webview.setTitleNViewButtonStyle(0, {
	// 		width: button,
	// 	});
	// }
}

// function aesJmEncrypt(text) {
// 	var aseKey =
// 		"\x65\x6f\x73\x69\x6e\x65\x63\x6f\x6d\x65\x6f\x73\x69\x6e\x65\x63\x6f\x6d\x65\x6f\x73\x69\x6e\x65\x63\x6f\x6d\x65\x6f\x73\x69\x6e";
// 	var encrypt = CryptoJS.AES.encrypt(text, CryptoJS.enc.Utf8.parse(aseKey), {
// 		mode: CryptoJS.mode.ECB,
// 		padding: CryptoJS.pad.Pkcs7
// 	}).toString();
// 	return encrypt;
// }

// 设置表格的列
function setTableHeader(data) {
	let Arr = [];
	if (Array.isArray(data)) {
		data.forEach(i => {
			let CC = {
				label: '',
				key: '',
				width: 100
			}
			if (i.IsShow == 1) {
				CC.label = i.Label
				CC.key = i.ID
				CC.width = i.Col * 1 == 1 ? 200 : i.Col * 1,
					CC.textAlign = i.Position
				CC.Point = i.Point * 1 ? i.Point * 1 : ''
				Arr.push(CC)
			}
		})
	}
	// console.log(Arr);
	return Arr
}

// 设置需要 重置小数点
function setPoint(data) {
	let newdata = []
	if (Array.isArray(data)) {
		data.forEach(i => {
			if (i.IsShow == 1 && i.Point && i.Point != 0) {
				let a = {
					id: i.ID,
					value: i.Point
				}
				newdata.push(a)
			}
		})
	}
	return newdata
}

function setPointData(data, arr) {
	let newdata = []
	if (Array.isArray(data)) {
		newdata = data.map(item => {
			for (let key in item) {
				arr.forEach(i => {
					if (i.id == key) {
						let a = item[key] * 1;
						let p = isNaN(parseInt(i.value)) ? 0 : parseInt(i.value);
						let v = a.toFixed(p);
						item[key] = v
					}
				})
			}
			return item
		})
	}
	return newdata
}

// https://blog.csdn.net/fairyhawk/article/details/7274990
//说明：javascript的加法结果会有误差，在两个浮点数相加的时候会比较明显。这个函数返回较为精确的加法结果。
//调用：accAdd(arg1,arg2)
//返回值：arg1加上arg2的精确结果    
function accAdd(arg1, arg2) {
	var r1, r2, m;
	try {
		r1 = (1 * arg1).toString().split(".")[1].length;
	} catch (e) {
		r1 = 0;
	}
	try {
		r2 = (1 * arg2).toString().split(".")[1].length;
	} catch (e) {
		r2 = 0;
	}
	m = Math.pow(10, Math.max(r1, r2));
	return (arg1 * m + arg2 * m) / m;
}

//说明：javascript的减法结果会有误差，在两个浮点数相加的时候会比较明显。这个函数返回较为精确的减法结果。
//调用：accSub(arg1,arg2)
//返回值：arg1减上arg2的精确结果    
function accSub(arg1, arg2) {
	return accAdd(arg1, -arg2);
}
//说明：javascript的乘法结果会有误差，在两个浮点数相乘的时候会比较明显。这个函数返回较为精确的乘法结果。
//调用：accMul(arg1,arg2)
//返回值：arg1乘以arg2的精确结果    
function accMul(arg1, arg2) {
	var m = 0,
		s1 = (1 * arg1).toString(),
		s2 = (1 * arg2).toString();
	try {
		m += s1.split(".")[1].length;
	} catch (e) {}
	try {
		m += s2.split(".")[1].length;
	} catch (e) {}
	var ss = Number(s1.replace(".", "")) * Number(s2.replace(".", "")) / Math.pow(10, m);
	return Math.round(ss * 100) / 100;
}

//说明：javascript的除法结果会有误差，在两个浮点数相除的时候会比较明显。这个函数返回较为精确的除法结果。
//调用：accDiv(arg1,arg2)
//返回值：arg1除以arg2的精确结果    
function accDiv(arg1, arg2) {
	var t1 = 0,
		t2 = 0,
		r1, r2;
	try {
		t1 = (1 * arg1).toString().split(".")[1].length;
	} catch (e) {}
	try {
		t2 = (1 * arg2).toString().split(".")[1].length;
	} catch (e) {}
	// with(Math) {
	// 	r1 = Number((1 * arg1).toString().replace(".", ""));
	// 	r2 = Number((1 * arg2).toString().replace(".", ""));
	// 	var ss = (r1 / r2) * pow(10, t2 - t1);
	// 	return Math.round(ss * 100) / 100;
	// }
}

function updateClose() {
	getApp().globalData.appUpdate.is_update_app = false;
}

function fileterQuery(data) {
	for (let i in data) {
		if (i.indexOf('Index') > -1 || i.indexOf('Range') > -1 || i.indexOf('Val') > -1) {
			delete data[i]
		}
	}
	return data;
}

function isPushAuth(data) {
	let T = data.filter(i => {
		return i.FunctionType == 0;
	})
	if (T.length > 0) return true
	return false
}

/* 文件上传 Paths  ,
 * 
 */
function uploadFileCC(Paths, callBack) {
	let token = getApp().globalData.Token;
	let baseUrl = getApp().globalData.BaseURL
	uni.uploadFile({
		url: baseUrl + '/api/Common/Upload',
		filePath: Paths,
		name: 'file',
		header: {
			Authorization: 'BasicAuth ' + token
		},
		formData: {
			'userId': ""
		},
		success: (uploadFileRes) => {
			if (uploadFileRes.statusCode == 200) {
				let res = JSON.parse(uploadFileRes.data)
				let imgUrlStr = baseUrl + res.Result[0];
				callBack(imgUrlStr)
			} else {
				uni.showToast({
					title: '上传失败' + uploadFileRes.errMsg,
					icon: 'none'
				});
			}
		},
		fail: (err) => {}
	});
}


/**
 * 计算请假时长
 * @param {Object} beginTime    开始时间
 * @param {Object} endTime      结束时间
 * @param {Object} stWorkTime   上班时间
 * @param {Object} enWrokTime   下班时间
 * @param {Object} isFreeTime  是否要去除午休工作时长
 * @param {Object} freeTimeMon  午休开始时间
 * @param {Object} freeTimeAft  午休结束时间
 * @param { Array } fillterDatas 节假日日期
 * @param { String } dateType 请假类型 如果为产假陪产假，不排除节假日与周末
 * 
 */

function getLeave(beginTime, endTime, stWorkTime, enWrokTime, isFreeTime, freeTimeMon, freeTimeAft, dateType) {
	var days;
	var hours;
	var date;
	var workTimeLength = getJlHour(stWorkTime, enWrokTime); // 工作日时长
	var fillterDatas = getApp().globalData.YearKey; // 节假日日期
	var freeTime = getJlHour(freeTimeAft, freeTimeMon); // 午休时长
	// var stWorkHH = 9 , enWrokHH = 18 ,freeTimeMonHH= 12, freeTimeAftHH = 14 ;
	var stWorkHH = datetimeHour(stWorkTime),
		enWrokHH = datetimeHour(enWrokTime),
		freeTimeMonHH = datetimeHour(freeTimeMon),
		freeTimeAftHH = datetimeHour(freeTimeAft);
	// stWorkHH  上班时间点 9  enWrokHH下班时间点  freeTimeMonHH午休开始几点   freeTimeAftHH 午休结束几点
	if (new Date(beginTime).getTime() > new Date(endTime).getTime()) {
		uni.showToast({
			icon: 'none',
			title: '开始时间需小于结束时间'
		})
		return false;
	}

	// beginTime = beginTime.replace(/-/g, '/');
	var beginArr = beginTime.split(" ");
	var beginMonth = parseInt(beginArr[0].split("-")[1]);
	var beginDay = parseInt(beginArr[0].split("-")[2]);
	var beginHours = parseInt(beginArr[1].split(":")[0]);
	var beginMin = parseInt(beginArr[1].split(":")[1]);
	var beginHoursMin = beginHours + beginMin / 60;
	var beginCalcTime = beginArr[1]; // 默认 计算都是从 开始时间起
	if (beginHours <= stWorkHH) { // 开始时间小于上班时间 ，计算从上班时间做开始时间
		beginCalcTime = stWorkTime
	} else if (isFreeTime) { // 如果存在午休
		console.log(' 午休期间', beginHours, freeTimeMonHH, freeTimeAftHH);
		if (beginHours > freeTimeMonHH && beginHours < freeTimeAftHH) { // 开始时间在 午休期间，计算从午休结束开始
			beginCalcTime = freeTimeAft
		}
	}
	if (beginHours >= enWrokHH) { // 开始时间大于上班时间  计算从下班时间 起
		beginCalcTime = enWrokTime
	}
	console.log('计算开始=' + beginCalcTime);
	/* ================================ */

	// endTime = endTime.replace(/-/g, '/');
	var endArr = endTime.split(" ");
	var endMonth = parseInt(endArr[0].split("-")[1]);
	var endDay = parseInt(endArr[0].split("-")[2]);
	var endHours = parseInt(endArr[1].split(":")[0]);
	var endMin = parseInt(endArr[1].split(":")[1]);
	var endHoursMin = endHours + endMin / 60;
	var endCalcTime = endArr[1];

	if (endHours >= enWrokHH) { // 结束时间 大于等于 下班时间 
		endCalcTime = enWrokTime
	} else if (isFreeTime) { // 如果存在午休
		if (endHours > freeTimeMonHH && endHours < freeTimeAftHH) { // 结束时间在午休期间  计算结束就在午休开始时间
			endCalcTime = freeTimeMon
		}
	}

	if (endHours <= stWorkHH) { //  如果结束时间小于等于 上班时间
		endCalcTime = stWorkTime
	}
	console.log('计算结束=' + endCalcTime);
	/* ================================ */
	//获取结束时间-开始时间的天数
	var daysBetweenlist = daysBetween(beginArr[0], endArr[0]);
	let effectiveLeaveDate
	console.log("请假日期数组", daysBetweenlist)
	// if(dateType == 5 || dateType == 7 || dateType == 8 || dateType == 9  ) {
	// 	 effectiveLeaveDate = daysBetweenlist;
	// } else {
	// 	 effectiveLeaveDate = daysBetweenlist.filter(date => !fillterDatas.includes(date)).filter(date => (new Date(date).getDay() != 6 && new Date(date).getDay() != 0))
	// }
	effectiveLeaveDate = daysBetweenlist.filter(date => !fillterDatas.includes(date)).filter(date => (new Date(date)
		.getDay() != 6 && new Date(date).getDay() != 0))
	console.log("有效的请假日期数组【过滤节假日期后的】", effectiveLeaveDate)

	// if(!effectiveLeaveDate.includes(beginTime.split(' ')[0]) || !effectiveLeaveDate.includes(endTime.split(' ')[0])) {
	// 	uni.showToast({
	// 		icon: 'none',
	// 		title: '调休开始、结束时间需在工作日，请您重新选择' 
	// 	})
	// 	return false;
	// }

	if (effectiveLeaveDate.length > 0) {
		var daysBetweenLen = effectiveLeaveDate.length;
		//午休
		if (isFreeTime == true) {

			if (daysBetweenLen == 1) {
				//同一天
				if (daysBetweenlist.length == 2) {
					hours = getJlHour(enWrokTime, beginCalcTime)
					if (beginHours < freeTimeMonHH) {
						hours -= freeTime // 如果开始时间早于午休开始时间，需要减去午休时长
					}
				} else {
					hours = getJlHour(endCalcTime, beginCalcTime)
					if (beginHours < freeTimeMonHH) {
						hours -= freeTime
					}
				}
				console.log('同一天', hours, endCalcTime, beginCalcTime);
			} else if (daysBetweenLen == 2) {
				//跨一天   
				//第一天的时长
				let hours1 = getJlHour(enWrokTime, beginCalcTime)
				let hours2 = getJlHour(endCalcTime, stWorkTime)
				if (beginHours < freeTimeMonHH) {
					hours1 -= freeTime
				}
				if (endHours > freeTimeAftHH) {
					hours2 -= freeTime
				}
				hours = hours1 + hours2
				// console.log('跨一天',  hours ,hours1 , hours2 );
			} else {
				//跨两天以上 
				//第一天的时长  和最后一天 时长 工作日时长
				let hours1 = getJlHour(enWrokTime, beginCalcTime)
				let hours2 = getJlHour(endCalcTime, stWorkTime)
				let hours3 = getJlHour(enWrokTime, stWorkTime) - 2
				if (beginHours < freeTimeMonHH) {
					hours1 -= freeTime
				}
				if (endHours > freeTimeAftHH) {
					hours2 -= freeTime
				}
				hours = hours1 + hours2 + (daysBetweenLen - 2) * hours3
				// console.log('跨N天'+daysBetweenLen,  hours ,hours1 , hours2 , hours3 );
			}
			date = {
				"days": daysBetweenLen,
				"hours": hours
			};
		} else {
			//非午休   
			if (daysBetweenLen == 1) {
				//同一天
				hours = getJlHour(endCalcTime, beginCalcTime)
			} else if (daysBetweenLen == 2) {
				//跨一天   
				let hours1 = getJlHour(enWrokTime, beginCalcTime)
				let hours2 = getJlHour(endCalcTime, stWorkTime)
				hours = hours1 + hours2
			} else {
				//跨两天以上 
				let hours1 = getJlHour(enWrokTime, beginCalcTime)
				let hours2 = getJlHour(endCalcTime, stWorkTime)
				let hours3 = getJlHour(enWrokTime, stWorkTime)
				hours = hours1 + hours2 + (daysBetweenLen - 2) * hours3
			}
			date = {
				"days": (hours / workTimeLength).toFixed(1),
				"hours": hours
			};
		}
	}
	return date;
}

/* 
 * 获取时间的点数 传日期时间  dateTime
 */

function datetimeHour(date) {
	let a = date.split(":")[0];
	return a;
}

/**
 * 根据两个日期，判断相差天数
 * @param bdate 开始日期 如：2016-11-01
 * @param edate 结束日期 如：2016-11-02
 * @returns {number} 返回相差天数
 */
function daysBetween(bdate, edate) {
	let oneDayMillisecond = 86400000 //一天毫秒数
	let bdateMillisecond = new Date(bdate).getTime()
	let edateMillisecond = new Date(edate).getTime()
	let diffMillisecond = edateMillisecond - bdateMillisecond
	let diffDays = Math.floor(Math.abs(diffMillisecond / oneDayMillisecond))
	let date_arr = []

	for (let index = 0; index <= diffDays; index++) {
		let new_date = formatTimestamp(bdateMillisecond + oneDayMillisecond * index, "YYYY-MM-DD")
		date_arr.push(new_date)
	}
	// console.log('生成两个起止日期之间的日期数组',date_arr)
	return date_arr
}

function gDate(datestr) {
	datestr = datestr.replace(/-/g, '/');
	var temp = datestr.split("/");
	var date = new Date(temp[0], temp[1], temp[2]);
	return date;
}

/**
 * 格式化时间戳
 * @param {时间戳，毫秒} timestamp 
 * @param {格式} format 
 */
function formatTimestamp(timestamp, format = 'YYYY-MM-DD HH:mm') {
	return ''
}

/*
*自己注意传递要么都带日期，要么都不带，否则计算出来的不对
    alert(getHour('2017-8-23 12:05:05', '2017-8-25 10:05:05'))
    alert(getHour('12:05:05', '10:05:05'))
    alert(getHour('10:05:05', '12:05:05'))
*/

function getJlHour(end, start) {
	let s1 = start,
		s2 = end;
	// s1 = s1.split(':').length ==2? s1+':00':s1 
	// s2 = s2.split(':').length ==2? s2+':00':s2
	var reDate = /\d{4}-\d{1,2}-\d{1,2} /;
	s1 = new Date((reDate.test(s1) ? s1 : '2018-1-1 ' + s1).replace(/-/g, '/'));
	s2 = new Date((reDate.test(s2) ? s2 : '2018-1-1 ' + s2).replace(/-/g, '/'));
	var ms = s2.getTime() - s1.getTime();
	if (ms < 0) return 0;
	return Math.ceil(ms / 1000 / 60 / 60); //小时
}

/* 
 * 保存数据到本地
 * key  主键
 * data 数据 需要转换为字符串 
 */
function saveStorage(key, data) {
	uni.setStorage({
		key: key,
		data: JSON.stringify(data)
	})
}

function getDateTime(){
	// 获取当前时间
	const currentTime = new Date();
	// 格式化时间为年-月-日 时:分:秒
	const formattedTime = currentTime.getFullYear() + '-' + (currentTime.getMonth() + 1) + '-' + currentTime.getDate() + ' ' + currentTime.getHours() + ':' + currentTime.getMinutes() + ':' + currentTime.getSeconds();
	return  formattedTime
}

// 对查询关键字中的特殊字符进行编码
function encodeSearchKey(key) {
	const encodeArr = [{
		code: '%',
		encode: '%25'
	}, {
		code: '?',
		encode: '%3F'
	}, {
		code: '#',
		encode: '%23'
	}, {
		code: '&',
		encode: '%26'
	}, {
		code: '=',
		encode: '%3D'
	}];
	return key.replace(/[%?#&=]/g, ($, index, str) => {
		for (const k of encodeArr) {
			if (k.code === $) {
				return k.encode;
			}
		}
	});
}

// 过滤空对象
function filterQueryJson(obj) {
	for (var key in obj) {
		if (obj[key] === null || obj[key] === "" || typeof obj[key] === 'object' && object.keys(obj[key])
			.length === 0) {
			delete obj[key]
		}
	}
	return obj
}



function uploadFileAll(path,callBack){
	let baseUrl = getApp().globalData.BaseURL;
	let Token = getApp().globalData.Token;
	uni.uploadFile({
		url: baseUrl + '/eos-api/sys/file/upload',
		filePath: path,
		name: 'file',
		formData: {
			BILLFROM: "1"
		},
		header: {
			Authorization: 'Bearer ' + Token
		},
		success: (uploadFileRes) => {
			console.log(78,uploadFileRes);
			if (uploadFileRes.statusCode == 200 ) {
				let resData =  JSON.parse(uploadFileRes.data) // .RESULT.FILEPATH ;
				let filePath = resData.RESULT.FILEPATH
				console.log(888, resData);
				callBack( baseUrl + filePath)
				
			} else {
				uni.showToast({
					title: '上传失败了' + uploadFileRes.errMsg,
					icon: 'none',
					position: "bottom"
				});
			}
		}
	});
}



export {
	formatTime,
	formatLocation,
	dateUtils,
	getToDay,
	getToMonth,
	GetDateAfter,
	isCardID,
	isMobile,
	hideBirthday,
	checkArray,
	isIntNum,
	isInteger,
	isCarNumber,
	isChines,
	getRules,
	getUrlParamteter,
	getValueByclass,
	initDays,
	initPicker,
	delayHide,
	getFirstDayOfWeek,
	getFirstDayOfMonth,
	getFirstDayOfSeason,
	getFirstDayOfYear,
	setStatus,
	setFormat,
	openGPS,
	strToArray,
	speak,
	runUploadGps,
	openProtocol,
	getXmonthToday,
	resolveDate,
	setDefaultDate,
	judgeSign,
	tips,
	showLoading,
	handleUpdate,
	gotoAppPermissionSetting,
	openAllGPS,
	setPageTitle,
	UT_Audit,
	UT_Void,
	previewImage,
	updateImg,
	resolveItem,
	openShowModal,
	UnitConversion,
	initForm,
	resetTheme,
	// aesJmEncrypt,
	setTableHeader,
	accAdd,
	accSub,
	accMul,
	accDiv,
	updateClose,
	fileterQuery,
	getMonthDay,
	isPushAuth,
	uploadFileCC,
	getLeave,
	saveStorage,
	setStartDay,
	resetColor,
	openShowConfirm,
	setPoint,
	setPointData,
	encodeSearchKey,
	filterQueryJson,
	uploadFileAll,
	timeFormat,
	getDateTime
}
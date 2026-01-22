import Reg from "./reg"
import useUserStore from "@/store/user"
import { GetDateAfter, trimAll } from "./index"

/**
 * 获取 初始化表单
 * @param {Array} config 动态配置
 * @returns {Object} form 初始化表单
 */
export function getForm(config) {
  if (!Array.isArray(config)) return {}
  let form = {}
  config.forEach(item => {
    let { FIELD, CONTROLS } = item
    switch (CONTROLS) {
      case "ExNumber":
        form[FIELD] = item.DEFAULTVAL ? Number(item.DEFAULTVAL) : undefined;
        break;
      case "ExRegion":
        form[FIELD + 'Arr'] = []
        form[FIELD] = ""
        break;
      case "ExDate":
        form[FIELD] = InitDate(item.DEFAULTVAL, 'str', item.SLOTCFG)
        break;
      case "ExDateRange":
        let time = InitDate(item.DEFAULTVAL, 'arr', item.SLOTCFG)
        form[FIELD] = time.join(",");
        // form.EnumData[FIELD] = initDate(item.DEFAULTVAL, 'arr', item.SLOTCFG);
        form[FIELD + 'Arr'] = time
        break;
      case "ExDateTime":
        if (item.DEFAULTVAL) {
          if (item.DEFAULTVAL == '000') {
            form[FIELD] = InitDate('0', 'str', 'datetime');
          } else {
            form[FIELD] = InitDate(item.DEFAULTVAL, 'str') + ' 23:59:59';
          }
        } else {
          form[FIELD] = '';
        }
        break;
      case "ExDateTimeRange":
        let [sD, eD] = InitDate(item.DEFAULTVAL ? item.DEFAULTVAL : 0, 'arr')
        // a.EnumData[FIELD] = [sD + ' 00:00:00', eD + ' 23:59:59'];
        form[FIELD] = `${sD} 00:00:00,${eD} 23:59:59`;
        form[FIELD + 'Arr'] = [sD + ' 00:00:00', eD + ' 23:59:59'];
        break;
      case "ExSelect":
      case "ExSelectSearch":
      case "ExSelectGroup":
        form[FIELD] = setUserinfoData(item.DEFAULTVAL)
        break;
      case "ExSelectMultiple":
      case "ExSelectMutiple":
        form[FIELD] = setUserinfoData(item.DEFAULTVAL)
        form[FIELD + 'Arr'] = []
        break;
      case "ExRadio":
        form[FIELD] = item.DEFAULTVAL;
        break;
      case "ExCheckbox":
        form[FIELD] = item.DEFAULTVAL;
        form[FIELD + 'Arr'] = [];
        break;
      case "ExUpload":
        form[FIELD] = "";
        break;
      case "ExUploadFile":
        form[FIELD] = "";
        form[FIELD + 'Arr'] = [];
        break;
      case "ExSwitch":
        form[FIELD] = item.DEFAULTVAL || "0";
        break;
      case "ExAptitude":
        form[FIELD] = item.DEFAULTVAL || 0;
        break;
      case "ExNumberBox":
        form[FIELD] = item.DEFAULTVAL || 1;
        break;
      default:
        // if (item.VTYPE == "exNum") a.EnumData[FIELD] = item.OTHER ? stringToArray(item.OTHER) : [];
        form[FIELD] = setUserinfoData(item.DEFAULTVAL)
        break;
    }
  })
  // console.log('form.js', form);
  return form
}

/**
 * 获取 检验规则
 * @param {Array} config  动态配置
 * @param {Boolean} hasTrigger  是否触发
 * @returns {Object} 表单校验规则
 */
export function getRules(config, hasTrigger = true) {
  if (!Array.isArray(config)) return {}
  let Rules = {},
    CtrlStr = "&ExSelect,ExSelectSearch,ExDateTime,ExCheckbox,ExCarNum";
  config.forEach(item => {
    let { FIELD } = item
    FIELD = trimAll(FIELD)
    let err = "",
      trigger = "blur";
    if (item.CONTROLS == 'ExCarNum') {
      trigger = "blur"
      err = "请选择"
    } else if (CtrlStr.includes(item.CONTROLS)) {
      trigger = "change"
      err = "请选择"
    } else if (item.CONTROLS == "ExUpload") {
      trigger = "change"
      err = "请上传"
    } else {
      err = "请输入"
    }
    if ((item.ISREQUIRE * 1) == 1) {
      let RulesItem = {
        required: (item.ISREQUIRE * 1) == 1,
        message: err + item.LABEL,
        type: item.CONTROLS == 'ExNumber' ? 'number' : 'string',
        transform: val => String(val),
      }
      if (hasTrigger) RulesItem.trigger = trigger;
      Rules[FIELD] = [RulesItem];
    }
    if (!item.RULES) return
    let Regs = {}
    if (item.rulesReg && item.RULES == "Reg") {
      let ruleData = item.rulesReg.slice(0, 1),
        zdyReg = item.rulesReg.split("@")[1];
      // Regs = ruleData == "0" ? eval(zdyReg) : {};
    } else {
      Regs = Reg[item.RULES];
    }
    if (!Regs) return
    let RulesItemRegs = {
      pattern: Regs,
      message: item.LABEL + "格式不正确",
    };
    if (item.RULES == 'Password') RulesItemRegs.message = '请输入8-16位目包含大小写字母、数字'
    if (hasTrigger) RulesItemRegs.trigger = trigger;
    Rules[FIELD] == undefined ? Rules[FIELD] = [RulesItemRegs] : Rules[FIELD] = [...Rules[FIELD], RulesItemRegs]
  })
  return Rules
}


/**
 * 获取字典数据
 * @param {Array} config 动态配置
 * @returns {Object} EnumData 枚举字典
 */
export function getEnum(config) {
  let EnumData = {}
  config.forEach(item => {
    let { FIELD, CONTROLS } = item
    switch (CONTROLS) {
      case "ExSelect":
      case "ExSelectMultiple":
      case "ExCheckbox":
      case "ExRadio":
        EnumData[FIELD] = stringToArray(item.OTHER);
        break;
      default:
        if (item.VTYPE == 'exNum') EnumData[FIELD] = stringToArray(item.OTHER)
        break;
    }
  })
  return EnumData
}

/**  字符串类型的数组转正式数组 */
function stringToArray(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  data = data.includes("[") ? JSON.parse(data) : [];
  if (Array.isArray(data)) return data;
  return [];
}

/**
 * 赋值 用户信息
 * @param {String} val 默认值
 * @returns 
 */
function setUserinfoData(val = '') {
  if (val == null || val == '' || val.includes('TREE')) return ''
  if (!val.includes("U$")) return val
  let Id = val.substring(2, val.length)
  // const Ids = ["ORGNAME", "PK_ORG", "GROUPNAME", "PK_GROUP", "DEPTNAME", "PK_DEPT", "USERNAME", "BILLNO"]
  // if (!Ids.includes(Id)) return ""
  const UserInfo = useUserStore().userInfo
  if (!UserInfo || !UserInfo.hasOwnProperty(Id)) return ""
  return UserInfo[Id]
}

/**
 * 初始化 时间控件 的值
 * @param {*} val 默认值 
 * @param {*} type 返回类型
 * @param {*} dateType 日期类型
 */
function InitDate(val, type = "str", dateType = "date") {
  if (!val) return type != 'str' ? [] : "";
  if (val == '0' || Number(val)) {
    return GetDateAfter(Number(val), dateType)
  } else {
    let valArr = [val], dateArr = [];
    if (type != 'str') {
      let [Sd, Ed = '0'] = val.split("@")
      valArr = [Sd, Ed]
    }
    for (let i = 0; i < valArr.length; i++) {
      const el = valArr[i];
      if (el == '0' || Number(el)) {
        dateArr.push(GetDateAfter(Number(el), dateType))
      } else {
        dateArr.push(mapCalcDate(el), dateType)
      }
    }
    return type != 'str' ? dateArr : dateArr.join()
  }
}

/**
 * 计算 日期和时间
 * @param {*} str 
 * @param {*} dateType 
 * @returns 
 */
function mapCalcDate(str, dateType) {
  let [y = "0y", m = "0m", d = "0d", h, m2, s] = str.split(","),
    valArr = dateType == 'date' ? [y, m, d] : [y, m, d, h, m2, s],
    date = "";
  for (let i = 0; i < valArr.length; i++) {
    const el = valArr[i];
    if (el == undefined) continue;
    if (Number(el)) {
      date += ((el * 1 < 10) ? '0' + el : el) + '-'
    } else {
      let num = el.slice(0, el.length - 1),
        type = el.slice(-1);
      date += calcDate(Number(num), type) + "-"
    }
  }
  return date.slice(0, date.length - 1);
}

/**
 * 计算 日期 方法
 * @param {*} num 
 * @param {*} type 
 * @returns 
 */
function calcDate(num, type) {
  let date = new Date(), val = "";
  switch (type) {
    case 'y':
      val = date.getFullYear() + num
      break;
    case 'm':
      val = date.getMonth() + 1 + num
      break;
    case 'd':
      val = date.getDate() + num
      break;
  }
  return val < 10 ? '0' + val : val
}

export function getShowCol(arr) {
  if (!arr || !arr.length) return []
  return arr.filter(el => el.ISSHOW > 0)
}

// 获取表单的初始化值
/**
 * 
 * @param { Array } data 
 * @param { Boolean } hasTS  同上选项
 * @returns 
 */
export function getFormValue(data, hasTS = false) {
  if (!Array.isArray(data)) return {};
  let a = { EnumData: {} };
  data.forEach((item) => {
    let { FIELD } = item
    FIELD = trimAll(FIELD)
    if (FIELD == '') return
    switch (item.CONTROLS) {
      case "ExNumber":
        a[FIELD] = item.DEFAULTVAL ? Number(item.DEFAULTVAL) : '';
        break;
      case "ExRegion":
        // a.EnumData[FIELD] = [];
        a[FIELD + 'Arr'] = [];
        a[FIELD] = "";
        break;
      case "ExDate":
        a[FIELD] = initDate(item.DEFAULTVAL, 'str', item.SLOTCFG);
        break;
      case "ExDateRange":
        a[FIELD] = initDate(item.DEFAULTVAL, 'arr', item.SLOTCFG).join(",");
        a.EnumData[FIELD] = initDate(item.DEFAULTVAL, 'arr', item.SLOTCFG);
        a[FIELD + 'Arr'] = initDate(item.DEFAULTVAL, 'arr', item.SLOTCFG);
        break;
      case "ExDateTime":
        if (item.DEFAULTVAL) {
          if (item.DEFAULTVAL == '000') {
            a[FIELD] = initDate('0', 'str', 'datetime');
          } else {
            a[FIELD] = initDate(item.DEFAULTVAL, 'str') + ' 23:59:59';
          }
        } else {
          a[FIELD] = '';
        }
        break;
      case "ExDateTimeRange":
        let [sD, eD] = initDate(item.DEFAULTVAL ? item.DEFAULTVAL : 0, 'arr')
        a.EnumData[FIELD] = [sD + ' 00:00:00', eD + ' 23:59:59'];
        a[FIELD] = `${sD} 00:00:00,${eD} 23:59:59`;
        a[FIELD + 'Arr'] = [sD + ' 00:00:00', eD + ' 23:59:59'];
        break;
      case "ExSelectSearch":
        a.EnumData[FIELD] = [];
        a[FIELD] = hasTS ? 'DATAVALUETOINDEX-1' : setUserinfoData(item.DEFAULTVAL)
        break;
      case "ExSelectContainer":
        a.EnumData[FIELD] = [];
        a.EnumData[FIELD + "isShow"] = false;
        a[FIELD] = '';
        break;
      case "ExSelectGroup":
        a.EnumData[FIELD] = [];
        a[FIELD] = setUserinfoData(item.DEFAULTVAL)
        break;
      case "ExSelect":
        a.EnumData[FIELD] = stringToArray(item.OTHER);
        a[FIELD] = hasTS ? 'DATAVALUETOINDEX-1' : setUserinfoData(item.DEFAULTVAL)
        break;
      case "ExSelectMultiple":
        a.EnumData[FIELD] = stringToArray(item.OTHER);
        a[FIELD] = setUserinfoData(item.DEFAULTVAL)
        a[FIELD + "Arr"] = item.DEFAULTVAL ? item.DEFAULTVAL.split(",") : []
        break;
      case "ExSelectMutiple":
        a[FIELD] = setUserinfoData(item.DEFAULTVAL)
        a[FIELD + "Arr"] = []; // 签收信息 角色司机 1 默认
        break;
      case "ExCheckbox":
        a[FIELD + 'Arr'] = [];
        a[FIELD] = item.DEFAULTVAL;
        a.EnumData[FIELD] = stringToArray(item.OTHER);
        break;
      case "ExRadio":
        a[FIELD] = item.DEFAULTVAL || "";
        a.EnumData[FIELD] = item.OTHER ? stringToArray(item.OTHER) : [];
        break;
      case "ExUpload":
      case "ExUploadFile":
        a[FIELD] = "";
        a[FIELD + 'Arr'] = [];
        break;
      case "ExTabs":
        break;
      default:
        if (item.VTYPE == "exNum") a.EnumData[FIELD] = item.OTHER ? stringToArray(item.OTHER) : [];
        a[FIELD] = setUserinfoData(item.DEFAULTVAL)
        break;
    }
  });
  return a;
}

function initDate(str, type = "str", dateType = "date") {
  if (!str) return type != 'str' ? [] : "";
  if (str == '0' || Number(str)) {
    return GetDateAfter(Number(str), dateType)
  } else {
    let valArr = [str], dateArr = [];
    if (type != 'str') {
      let [Sd, Ed = '0'] = str.split("@")
      valArr = [Sd, Ed]
    }
    for (let i = 0; i < valArr.length; i++) {
      const el = valArr[i];
      if (el == '0' || Number(el)) {
        dateArr.push(GetDateAfter(Number(el), dateType))
      } else {
        dateArr.push(mapCalcDate(el), dateType)
      }
    }
    return type != 'str' ? dateArr : dateArr.join()
  }
}

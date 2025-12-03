/**
 * 字符串验证函数
 * String Validators
 */

import { constructorFn } from './typeGuards'

/**
 * 验证手机格式（中国大陆手机号）
 */
export const isValidMobilePhone = (value: string): boolean => {
  return /^1[23456789]\d{9}$/.test(value)
}

/**
 * @deprecated 请使用 isValidMobilePhone
 */
export const isMobile = isValidMobilePhone

/**
 * 判断对象是否为空
 */
export const isEmpty = (obj: any, keyArr?: string[]): boolean => {
  let isEmpty = false
  if (keyArr?.length) {
    keyArr.forEach(key => {
      const a = constructorFn(obj[key])
      console.log('key', key, a, obj[key])
      if (a === 'String' && (obj[key] == null || obj[key] == undefined || obj[key] == '')) {
        return isEmpty = true
      }
      if (a === 'Object') {
        if (obj[key]?.attr) {
          obj[key].attr[0].forEach((item: any) => {
            if (item.value === '') return isEmpty = true
          })
        }
        if (obj[key]?.spe) {
          if (obj[key].spe.value === '') return isEmpty = true
        }
      }
    })
  } else {
    Object.keys(obj).forEach(function (key) {
      console.log('key', key, obj[key])
      if (obj[key] == null || obj[key] == undefined || obj[key] == '') {
        console.log('obj[key]')
        return isEmpty = true
      }
    })
  }
  return isEmpty
}

/**
 * 字符串验证
 */
export const checkStr = (str: string, type: string): boolean => {
  switch (type) {
    case 'phone':   // 手机号码
      return /^1[3|4|5|6|7|8|9][0-9]{9}$/.test(str)
    case 'tel':     // 座机
      return /^(0\d{2,3}-\d{7,8})(-\d{1,4})?$/.test(str)
    case 'card':    // 身份证
      return /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(str)
    case 'pwd':     // 密码以字母开头，长度在6~18之间，只能包含字母、数字和下划线
      return /^[a-zA-Z]\w{5,17}$/.test(str)
    case 'postal':  // 邮政编码
      return /[1-9]\d{5}(?!\d)/.test(str)
    case 'QQ':      // QQ号
      return /^[1-9][0-9]{4,9}$/.test(str)
    case 'email':   // 邮箱
      return /^[\w-]+(\.[\w-]+)*@[\w-]+(\.[\w-]+)+$/.test(str)
    case 'money':   // 金额(小数点2位)
      return /^\d*(?:\.\d{0,2})?$/.test(str)
    case 'URL':     // 网址
      return /(http|ftp|https):\/\/[\w\-_]+(\.[\w\-_]+)+([\w\-\.,@?^=%&:/~\+#]*[\w\-\@?^=%&/~\+#])?/.test(str)
    case 'IP':      // IP
      return /((?:(?:25[0-5]|2[0-4]\\d|[01]?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d?\\d))/.test(str)
    case 'date':    // 日期时间
      return /^(\d{4})\-(\d{2})\-(\d{2}) (\d{2})(?:\:\d{2}|:(\d{2}):(\d{2}))$/.test(str) || /^(\d{4})\-(\d{2})\-(\d{2})$/.test(str)
    case 'number':  // 数字
      return /^[0-9]$/.test(str)
    case 'english': // 英文
      return /^[a-zA-Z]+$/.test(str)
    case 'chinese': // 中文
      return /^[\u4E00-\u9FA5]+$/.test(str)
    case 'lower':   // 小写
      return /^[a-z]+$/.test(str)
    case 'upper':   // 大写
      return /^[A-Z]+$/.test(str)
    case 'HTML':    // HTML标记
      return /<("[^"]*"|'[^']*'|[^'">])*>/.test(str)
    default:
      return true
  }
}

/**
 * 银行卡号验证
 */
export const isBankNum = (val: string): boolean => {
  return /^([1-9]{1})(\d{15}|\d{16}|\d{18})$/.test(val)
}

/**
 * 是否包含特殊字符
 */
export const isIncludeSpecial = (val: string): boolean => {
  const specialKey = `[\`~!#$^&*()=|{}':;',\\[\\].<>/?~！#￥……&*（）——|{}【】'；：""'。，、？]`
  for (let i = 0; i < val.length; i++) {
    if (specialKey.indexOf(val.substr(i, 1)) != -1) {
      return false
    }
  }
  return true
}

/**
 * 是否为数字正则
 */
export const isDigitRegular = (val: string): boolean => {
  return /^[0-9]*$/.test(val)
}

/**
 * 身份证号规则验证
 */
export const isCertNoRules = (val: string): boolean => {
  return /^[1-9]\d{7}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}$|^[1-9]\d{5}[1-9]\d{3}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}([0-9]|X|x)$/.test(val)
}

/**
 * 身份证号验证（详细）
 */
export const isCardID = (sId: string): boolean => {
  if (!/(^\d{15}$)|(^\d{17}(\d|X|x)$)/.test(sId)) {
    return false
  }
  // 省份编码
  const aCity: Record<string, string> = {
    11: '北京', 12: '天津', 13: '河北', 14: '山西', 15: '内蒙古', 21: '辽宁', 22: '吉林', 23: '黑龙江',
    31: '上海', 32: '江苏', 33: '浙江', 34: '安徽', 35: '福建', 36: '江西', 37: '山东', 41: '河南',
    42: '湖北', 43: '湖南', 44: '广东', 45: '广西', 46: '海南', 50: '重庆', 51: '四川', 52: '贵州',
    53: '云南', 54: '西藏', 61: '陕西', 62: '甘肃', 63: '青海', 64: '宁夏', 65: '新疆', 71: '台湾',
    81: '香港', 82: '澳门', 91: '国外'
  }
  if (!aCity[parseInt(sId.substr(0, 2))]) {
    return false
  }

  // 出生日期验证
  const sBirthday = (sId.substr(6, 4) + '-' + Number(sId.substr(10, 2)) + '-' + Number(sId.substr(12, 2))).replace(/-/g, '/')
  const d = new Date(sBirthday)
  if (sBirthday != (d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate())) {
    return false
  }

  // 身份证号码校验
  let sum = 0
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const codes = '10X98765432'
  for (let i = 0; i < sId.length - 1; i++) {
    sum += parseInt(sId[i]) * weights[i]
  }
  const last = codes[sum % 11]
  return sId[sId.length - 1].toUpperCase() === last
}

/**
 * 密码强度检查
 */
export function checkPwd(str: string): number {
  let Lv = 0
  if (str.length < 6) {
    return Lv
  }
  if (/[0-9]/.test(str)) {
    Lv++
  }
  if (/[a-z]/.test(str)) {
    Lv++
  }
  if (/[A-Z]/.test(str)) {
    Lv++
  }
  if (/[\.|-|_]/.test(str)) {
    Lv++
  }
  return Lv
}

/**
 * 移除HTML标签
 */
export const removeHtmltag = (str: string): string => {
  return str.replace(/<[^>]+>/g, '')
}

/**
 * 获取URL参数
 */
export const getQueryString = (name: string): string | null => {
  const reg = new RegExp('(^|&)' + name + '=([^&]*)(&|$)', 'i')
  const r = location.search.substr(1).match(reg)
  if (r != null) return decodeURIComponent(r[2])
  return null
}

/**
 * 获取中文
 */
export const GetChinese = (strValue: string): string => {
  if (strValue != null && strValue != '') {
    const reg = /[\u4e00-\u9fa5]/g
    return strValue.match(reg)?.join('') || ''
  }
  return ''
}

/**
 * 移除中文
 */
export const RemoveChinese = (strValue: string): string => {
  if (strValue != null && strValue != '') {
    const reg = /[\u4e00-\u9fa5]/g
    return strValue.replace(reg, '')
  }
  return ''
}

/**
 * 字符串大小写转换
 * type: 1首字母大写 2首字母小写 3大小写转换 4全部大写 5全部小写
 */
export function strChangeCase(str: string, type: number): string {
  function ToggleCase(str: string) {
    let itemText = ''
    str.split('').forEach(item => {
      if (/^([a-z]+)/.test(item)) {
        itemText += item.toUpperCase()
      } else if (/^([A-Z]+)/.test(item)) {
        itemText += item.toLowerCase()
      } else {
        itemText += item
      }
    })
    return itemText
  }

  switch (type) {
    case 1:
      return str.replace(/\b\w+\b/g, word => {
        return word.substring(0, 1).toUpperCase() + word.substring(1).toLowerCase()
      })
    case 2:
      return str.replace(/\b\w+\b/g, word => {
        return word.substring(0, 1).toLowerCase() + word.substring(1).toUpperCase()
      })
    case 3:
      return ToggleCase(str)
    case 4:
      return str.toUpperCase()
    case 5:
      return str.toLowerCase()
    default:
      return str
  }
}

/**
 * 字符串插入
 */
export const insertStr = (soure: string, index: number, newStr: string): string => {
  const str = soure.slice(0, index) + newStr + soure.slice(index)
  return str
}

/**
 * 字符串去空格
 * type: 1-所有空格 2-前后空格 3-前空格 4-后空格
 */
export const trim = (str: string, type: number): string => {
  switch (type) {
    case 1:
      return str.replace(/\s+/g, '')
    case 2:
      return str.replace(/(^\s*)|(\s*$)/g, '')
    case 3:
      return str.replace(/(^\s*)/g, '')
    case 4:
      return str.replace(/(\s*$)/g, '')
    default:
      return str
  }
}

/**
 * 处理身份证
 */
export const handleIdCard = (IdCard: string): string => {
  return IdCard.substring(0, 3) + '***' + IdCard.substring(IdCard.length - 4)
}


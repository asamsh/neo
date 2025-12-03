/**
 * 货币处理工具
 * @module utils/helpers/currency
 */

/**
 * 货币符号映射
 */
const CURRENCY_SYMBOLS: Record<string, string> = {
  CNY: '¥',
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  KRW: '₩'
}

/**
 * @description 格式化货币
 * @param {number} amount 金额
 * @param {string} currency 货币代码，默认 'CNY'
 * @param {number} decimals 小数位数，默认2
 * @returns {string} 格式化后的货币字符串
 * @example
 *   formatCurrency(1234.56)            // => '¥1,234.56'
 *   formatCurrency(1234.56, 'USD')     // => '$1,234.56'
 *   formatCurrency(1234.567, 'CNY', 3) // => '¥1,234.567'
 */
export function formatCurrency(
  amount: number,
  currency: string = 'CNY',
  decimals: number = 2
): string {
  if (typeof amount !== 'number' || isNaN(amount)) return '--'
  
  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' '
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
  
  return symbol + formatted
}

/**
 * @description 分转元
 * @param {number} cents 分
 * @param {number} decimals 保留小数位，默认2
 * @returns {number} 元
 * @example
 *   centsToYuan(12345)  // => 123.45
 *   centsToYuan(100)    // => 1.00
 */
export function centsToYuan(cents: number, decimals: number = 2): number {
  if (typeof cents !== 'number' || isNaN(cents)) return 0
  return parseFloat((cents / 100).toFixed(decimals))
}

/**
 * @description 元转分
 * @param {number} yuan 元
 * @returns {number} 分（整数）
 * @example
 *   yuanToCents(123.45)  // => 12345
 *   yuanToCents(1)       // => 100
 */
export function yuanToCents(yuan: number): number {
  if (typeof yuan !== 'number' || isNaN(yuan)) return 0
  return Math.round(yuan * 100)
}

/**
 * @description 计算百分比
 * @param {number} value 当前值
 * @param {number} total 总值
 * @param {number} decimals 保留小数位，默认2
 * @returns {number} 百分比（0-100）
 * @example
 *   calculatePercent(25, 100)     // => 25.00
 *   calculatePercent(1, 3, 2)     // => 33.33
 */
export function calculatePercent(value: number, total: number, decimals: number = 2): number {
  if (total === 0 || isNaN(value) || isNaN(total)) return 0
  return parseFloat(((value / total) * 100).toFixed(decimals))
}

/**
 * @description 计算折扣价
 * @param {number} originalPrice 原价
 * @param {number} discount 折扣（0-1之间或1-100之间）
 * @returns {number} 折扣价
 * @example
 *   calculateDiscount(100, 0.8)    // => 80
 *   calculateDiscount(100, 20)     // => 80 (80折)
 */
export function calculateDiscount(originalPrice: number, discount: number): number {
  if (isNaN(originalPrice) || isNaN(discount)) return 0
  
  // 如果折扣大于1，认为是百分比形式（如80表示8折）
  const actualDiscount = discount > 1 ? discount / 100 : discount
  
  return parseFloat((originalPrice * actualDiscount).toFixed(2))
}

/**
 * @description 计算税额
 * @param {number} amount 金额
 * @param {number} taxRate 税率（0-1之间）
 * @returns {number} 税额
 * @example
 *   calculateTax(100, 0.13)  // => 13.00
 */
export function calculateTax(amount: number, taxRate: number): number {
  if (isNaN(amount) || isNaN(taxRate)) return 0
  return parseFloat((amount * taxRate).toFixed(2))
}

/**
 * @description 格式化汇率
 * @param {number} rate 汇率
 * @param {number} decimals 小数位数，默认4
 * @returns {string} 格式化后的汇率
 * @example
 *   formatExchangeRate(6.8745)  // => '6.8745'
 */
export function formatExchangeRate(rate: number, decimals: number = 4): string {
  if (typeof rate !== 'number' || isNaN(rate)) return '--'
  return rate.toFixed(decimals)
}

/**
 * @description 数字转中文大写金额（财务格式）
 * @param {string | number} num 数字
 * @returns {string} 大写金额
 * @example
 *   formatToChineseAmount(123.45)   // => '壹佰贰拾叁元肆角伍分'
 *   formatToChineseAmount(1000)     // => '壹仟元整'
 *   formatToChineseAmount(10000.50) // => '壹万元伍角'
 */
export function formatToChineseAmount(num: string | number): string {
  if (num === null || num === undefined) return ''
  
  let numStr = typeof num === 'number' ? String(num) : num
  numStr = numStr.replace(/,/g, '').replace(/ /g, '').replace(/￥/g, '')
  
  if (isNaN(Number(numStr))) return ''
  
  const parts = numStr.split('.')
  let result = ''
  
  // 整数部分转换
  for (let i = parts[0].length - 1; i >= 0; i--) {
    if (parts[0].length > 10) return ''
    
    let charResult = ''
    const char = parts[0].charAt(i)
    
    // 数字转中文
    const digitMap: Record<string, string> = {
      '0': '零', '1': '壹', '2': '贰', '3': '叁', '4': '肆',
      '5': '伍', '6': '陆', '7': '柒', '8': '捌', '9': '玖'
    }
    charResult = digitMap[char] || ''
    
    // 添加单位
    const position = parts[0].length - i - 1
    const units = ['元', '拾', '佰', '仟', '万', '拾', '佰', '仟', '亿', '拾']
    
    if (position === 0) {
      charResult += '元'
    } else if (position === 4) {
      charResult += '万'
    } else if (position === 8) {
      charResult += '亿'
    } else if (char !== '0') {
      charResult += units[position] || ''
    }
    
    result = charResult + result
  }
  
  // 小数部分转换
  if (numStr.indexOf('.') !== -1 && parts[1]) {
    const decimal = parts[1].substr(0, 2) // 只保留2位小数
    
    for (let i = 0; i < decimal.length; i++) {
      const char = decimal.charAt(i)
      const digitMap: Record<string, string> = {
        '0': '零', '1': '壹', '2': '贰', '3': '叁', '4': '肆',
        '5': '伍', '6': '陆', '7': '柒', '8': '捌', '9': '玖'
      }
      let charResult = digitMap[char] || ''
      
      if (i === 0) charResult += '角'
      if (i === 1) charResult += '分'
      
      result += charResult
    }
  }
  
  // 清理多余的零
  result = result.replace(/零零/g, '零')
  result = result.replace(/零亿/g, '亿')
  result = result.replace(/亿万/g, '亿')
  result = result.replace(/零万/g, '万')
  result = result.replace(/零元/g, '元')
  result = result.replace(/零角/g, '')
  result = result.replace(/零分/g, '')
  
  // 如果以元结尾，加上"整"
  if (result.endsWith('元')) {
    result += '整'
  }
  
  return result
}

/**
 * @description 数字转中文（普通格式）
 * @param {number} num 数字
 * @returns {string} 中文数字
 * @example
 *   formatToChineseNumber(123)   // => '一百二十三'
 *   formatToChineseNumber(10)    // => '十'
 *   formatToChineseNumber(1001)  // => '一千零一'
 */
export function formatToChineseNumber(num: number): string {
  if (num === null || num === undefined || isNaN(num)) return ''
  
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  const units = ['', '十', '百', '千', '万', '亿', '点']
  
  const numStr = String(num).replace(/^0+/, '')
  const parts = numStr.split('.')
  let result = ''
  
  // 整数部分
  for (let i = parts[0].length - 1; i >= 0; i--) {
    const digit = Number(parts[0].charAt(i))
    const position = parts[0].length - i - 1
    
    if (digit !== 0) {
      result = digits[digit] + units[position % 4] + result
    } else if (result && !result.startsWith('零')) {
      result = '零' + result
    }
    
    // 添加万、亿
    if (position === 4 && !result.startsWith('万')) result = '万' + result
    if (position === 8) result = '亿' + result
  }
  
  // 小数部分
  if (parts.length > 1) {
    result += units[6] // '点'
    for (let i = 0; i < parts[1].length; i++) {
      result += digits[Number(parts[1].charAt(i))]
    }
  }
  
  // 简化"一十"为"十"
  if (result === '一十') result = '十'
  if (result.startsWith('一十') && result.length === 3) {
    result = result.replace('一', '')
  }
  
  return result
}


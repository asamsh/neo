/**
 * 数字格式化工具
 * 合并自: common.ts, format.ts, validate/numberFormatters.ts
 * @module utils/format/number
 */

/**
 * @description 数字格式化：千分位分隔
 * @param {number | string} num 数字
 * @param {number} decimals 保留小数位数
 * @param {string} prefix 前缀（如货币符号）
 * @returns {string} 格式化后的字符串
 * @example
 *   formatNumber(1234567.89)           // => '1,234,567.89'
 *   formatNumber(1234567.89, 2)        // => '1,234,567.89'
 *   formatNumber(1234567.89, 2, '$')   // => '$1,234,567.89'
 */
export function formatNumber(num: number | string, decimals?: number, prefix: string = ''): string {
  const n = typeof num === 'string' ? parseFloat(num) : num
  
  if (isNaN(n) || num === null || num === undefined) return '--'
  
  // 判断是否负数
  const isNegative = n < 0
  const absNum = Math.abs(n)
  
  // 确定小数位数
  let precision: number
  if (decimals !== undefined) {
    precision = decimals
  } else {
    // 保留原始小数位数
    const numStr = absNum.toString()
    precision = numStr.includes('.') ? numStr.split('.')[1].length : 0
  }
  
  // 格式化
  let formatted: string
  if (precision === 0) {
    formatted = Math.floor(absNum).toString().replace(/(\d)(?=(\d{3})+$)/g, '$1,')
  } else {
    formatted = absNum.toFixed(precision).replace(/(\d)(?=(\d{3})+\.)/g, '$1,')
  }
  
  // 添加负号和前缀
  return prefix + (isNegative ? '-' : '') + formatted
}

/**
 * @description 数字转换为中文单位（万、亿）
 * @param {number} num 数字
 * @param {number} decimals 保留小数位数，默认2
 * @returns {string} 带单位的数字字符串
 * @example
 *   formatToChineseUnit(1234)           // => '1234'
 *   formatToChineseUnit(12345)          // => '1.23万'
 *   formatToChineseUnit(123456789)      // => '1.23亿'
 */
export function formatToChineseUnit(num: number, decimals: number = 2): string {
  if (!num || isNaN(num)) return '0'
  
  const absNum = Math.abs(num)
  const numStr = Math.floor(absNum).toString()
  
  // 小于1万，直接显示
  if (numStr.length < 5) {
    return num.toString()
  }
  
  // 1万 - 1亿
  if (numStr.length >= 5 && numStr.length <= 8) {
    const value = (absNum / 10000).toFixed(decimals)
    return (num < 0 ? '-' : '') + value + '万'
  }
  
  // 大于1亿
  if (numStr.length > 8) {
    const value = (absNum / 100000000).toFixed(decimals)
    return (num < 0 ? '-' : '') + value + '亿'
  }
  
  return num.toString()
}

/**
 * @description 数字前面补0到指定位数
 * @param {number} num 数字
 * @param {number} length 总位数
 * @returns {string} 补零后的字符串
 * @example
 *   padZero(5, 3)      // => '005'
 *   padZero(123, 5)    // => '00123'
 */
export function padZero(num: number, length: number): string {
  if (typeof num !== 'number' || typeof length !== 'number') return String(num)
  if (length <= 0) return String(num)
  
  return String(num).padStart(length, '0')
}

/**
 * @description 格式化百分比
 * @param {number} value 值（0-1之间）
 * @param {number} precision 精度，默认2
 * @returns {string} 百分比字符串
 * @example
 *   formatPercent(0.1234)      // => '12.34%'
 *   formatPercent(0.5, 0)      // => '50%'
 */
export function formatPercent(value: number, precision: number = 2): string {
  if (typeof value !== 'number' || isNaN(value)) return '0%'
  return `${(value * 100).toFixed(precision)}%`
}

/**
 * @description 科学计数法转普通字符串
 * @param {string | number} num 科学计数法表示的数字
 * @returns {string | number} 转换后的字符串或原值
 * @example
 *   scientificToString('1.23e+5')   // => '123000'
 *   scientificToString('1.23e-5')   // => '0.0000123'
 */
export function scientificToString(num: string | number): string | number {
  if (!num && num !== 0) return num
  
  const strNum = String(num)
  const hasExponent = /e/i.test(strNum)
  
  if (!hasExponent) return num

  try {
    const isNegativeExponent = /e-/i.test(strNum)
    
    const exponentMatch = strNum.match(/\d+$/)
    if (!exponentMatch) return num
    const exponent = Number(exponentMatch[0])
    
    const basisMatch = strNum.match(/^[\d.]+/)
    if (!basisMatch) return num
    const basis = basisMatch[0].replace(/\./g, '')

    if (isNegativeExponent) {
      return '0.' + basis.padStart(exponent + basis.length - 1, '0')
    } else {
      return basis.padEnd(exponent + 1, '0')
    }
  } catch (error) {
    console.warn('Failed to convert scientific notation:', error)
    return num
  }
}

/**
 * @description 将数字转换为非指数形式（保留完整精度）
 * @param {number} num 数字
 * @returns {string} 非指数形式的字符串
 * @example
 *   toNonExponential(1.23e-7)    // => '0.000000123'
 *   toNonExponential(1.23e+10)   // => '12300000000'
 */
export function toNonExponential(num: number): string {
  if (!num && num !== 0) return '0'
  if (!isFinite(num)) return String(num)
  
  const m = num.toExponential().match(/\d(?:\.(\d*))?e([+-]\d+)/)
  if (!m) return num.toString()
  
  const decimals = (m[1] || '').length
  const exponent = Number(m[2])
  const precision = Math.max(0, decimals - exponent)
  
  return num.toFixed(precision)
}

/**
 * @description 截断小数到指定位数（不四舍五入）
 * @param {number} num 数字
 * @param {number} decimals 保留小数位数
 * @returns {string} 截断后的字符串
 * @example
 *   truncateDecimal(3.14159, 2)   // => '3.14'
 *   truncateDecimal(10.999, 1)    // => '10.9'
 */
export function truncateDecimal(num: number, decimals: number): string {
  if (typeof num !== 'number' || isNaN(num)) return '0'
  if (typeof decimals !== 'number' || decimals < 0) return String(num)
  
  const numStr = String(num)
  
  if (!numStr.includes('.')) return numStr
  
  const regex = new RegExp(`^(.*\\.{0,${decimals}}).*$`)
  return numStr.replace(regex, '$1').replace(/\.$/, '')
}

/**
 * @description 格式化文件大小
 * @param {number} bytes 字节数
 * @param {number} decimals 保留小数位数，默认2
 * @returns {string} 格式化后的大小
 * @example
 *   formatFileSize(1024)           // => '1.00 KB'
 *   formatFileSize(1048576)        // => '1.00 MB'
 *   formatFileSize(1073741824)     // => '1.00 GB'
 */
export function formatFileSize(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes'
  if (!bytes || isNaN(bytes)) return '--'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i]
}


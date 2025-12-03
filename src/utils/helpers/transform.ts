/**
 * 数据转换工具
 * @module utils/helpers/transform
 */

/**
 * @description 安全地解析 JSON
 * @param {string} jsonString JSON字符串
 * @param {T} defaultValue 默认值
 * @returns {T} 解析后的对象或默认值
 * @example
 *   safeJSONParse('{"name":"John"}')  // => { name: 'John' }
 *   safeJSONParse('invalid', {})      // => {}
 */
export function safeJSONParse<T = any>(jsonString: string, defaultValue?: T): T {
  if (!jsonString) return defaultValue as T
  
  try {
    return JSON.parse(jsonString) as T
  } catch (error) {
    console.warn('Failed to parse JSON:', error)
    return defaultValue as T
  }
}

/**
 * @description 安全地转换为 JSON 字符串
 * @param {any} data 数据
 * @param {boolean} pretty 是否格式化，默认 false
 * @returns {string} JSON字符串
 * @example
 *   safeJSONStringify({ name: 'John' })         // => '{"name":"John"}'
 *   safeJSONStringify({ name: 'John' }, true)   // => 格式化的JSON
 */
export function safeJSONStringify(data: any, pretty: boolean = false): string {
  try {
    return pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data)
  } catch (error) {
    console.error('Failed to stringify JSON:', error)
    return ''
  }
}

/**
 * @description 将值转换为数字（安全）
 * @param {any} value 值
 * @param {number} defaultValue 默认值，默认0
 * @returns {number} 数字
 * @example
 *   toNumber('123')     // => 123
 *   toNumber('abc', 0)  // => 0
 */
export function toNumber(value: any, defaultValue: number = 0): number {
  if (value === null || value === undefined || value === '') return defaultValue
  
  const num = Number(value)
  return isNaN(num) ? defaultValue : num
}

/**
 * @description 将值转换为布尔值
 * @param {any} value 值
 * @returns {boolean} 布尔值
 * @example
 *   toBoolean('true')   // => true
 *   toBoolean('1')      // => true
 *   toBoolean('false')  // => false
 *   toBoolean(0)        // => false
 */
export function toBoolean(value: any): boolean {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value !== 0
  if (typeof value === 'string') {
    const lower = value.toLowerCase()
    return lower === 'true' || lower === '1' || lower === 'yes'
  }
  return Boolean(value)
}

/**
 * @description 将对象的键转换为驼峰命名
 * @param {Record<string, any>} obj 对象
 * @returns {Record<string, any>} 转换后的对象
 * @example
 *   keysToCamelCase({ user_name: 'John', user_age: 30 })
 *   // => { userName: 'John', userAge: 30 }
 */
export function keysToCamelCase(obj: Record<string, any>): Record<string, any> {
  if (!obj || typeof obj !== 'object') return obj
  
  const result: Record<string, any> = {}
  
  Object.keys(obj).forEach(key => {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
    result[camelKey] = obj[key]
  })
  
  return result
}

/**
 * @description 将对象的键转换为下划线命名
 * @param {Record<string, any>} obj 对象
 * @returns {Record<string, any>} 转换后的对象
 * @example
 *   keysToSnakeCase({ userName: 'John', userAge: 30 })
 *   // => { user_name: 'John', user_age: 30 }
 */
export function keysToSnakeCase(obj: Record<string, any>): Record<string, any> {
  if (!obj || typeof obj !== 'object') return obj
  
  const result: Record<string, any> = {}
  
  Object.keys(obj).forEach(key => {
    const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase()
    result[snakeKey] = obj[key]
  })
  
  return result
}

/**
 * @description 将字节数组转为十六进制字符串
 * @param {number[]} bytes 字节数组
 * @returns {string} 十六进制字符串
 * @example
 *   bytesToHex([255, 128, 0])  // => 'ff8000'
 */
export function bytesToHex(bytes: number[]): string {
  if (!Array.isArray(bytes)) return ''
  return bytes.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * @description 将十六进制字符串转为字节数组
 * @param {string} hex 十六进制字符串
 * @returns {number[]} 字节数组
 * @example
 *   hexToBytes('ff8000')  // => [255, 128, 0]
 */
export function hexToBytes(hex: string): number[] {
  if (!hex) return []
  
  const cleanHex = hex.replace(/^0x/, '')
  const bytes: number[] = []
  
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes.push(parseInt(cleanHex.substr(i, 2), 16))
  }
  
  return bytes
}

/**
 * @description 将字符串转为 Base64
 * @param {string} str 字符串
 * @returns {string} Base64字符串
 * @example
 *   toBase64('Hello World')  // => 'SGVsbG8gV29ybGQ='
 */
export function toBase64(str: string): string {
  if (!str) return ''
  
  try {
    return btoa(encodeURIComponent(str))
  } catch (error) {
    console.error('Failed to encode to Base64:', error)
    return ''
  }
}

/**
 * @description 将 Base64 转为字符串
 * @param {string} base64 Base64字符串
 * @returns {string} 原始字符串
 * @example
 *   fromBase64('SGVsbG8gV29ybGQ=')  // => 'Hello World'
 */
export function fromBase64(base64: string): string {
  if (!base64) return ''
  
  try {
    return decodeURIComponent(atob(base64))
  } catch (error) {
    console.error('Failed to decode from Base64:', error)
    return ''
  }
}


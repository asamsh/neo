/**
 * ID 生成工具
 * @module utils/helpers/id
 */

/**
 * @description 生成 UUID v4
 * @returns {string} UUID 字符串
 * @example
 *   generateUUID()  // => '550e8400-e29b-41d4-a716-446655440000'
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

/**
 * @description 生成短ID（8位随机字符串）
 * @param {number} length ID长度，默认8
 * @returns {string} 短ID
 * @example
 *   generateShortId()      // => 'a3Kd9fXm'
 *   generateShortId(12)    // => 'a3Kd9fXm2bYu'
 */
export function generateShortId(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return result
}

/**
 * @description 生成数字ID（基于时间戳）
 * @returns {string} 数字ID
 * @example
 *   generateNumericId()  // => '1699012345678'
 */
export function generateNumericId(): string {
  return Date.now().toString() + Math.floor(Math.random() * 1000)
}

/**
 * @description 生成订单号
 * @param {string} prefix 前缀，默认 'ORD'
 * @returns {string} 订单号
 * @example
 *   generateOrderId()         // => 'ORD1699012345678523'
 *   generateOrderId('PAY')    // => 'PAY1699012345678523'
 */
export function generateOrderId(prefix: string = 'ORD'): string {
  const timestamp = Date.now()
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `${prefix}${timestamp}${random}`
}

/**
 * @description 生成随机数（指定范围）
 * @param {number} min 最小值
 * @param {number} max 最大值
 * @returns {number} 随机数
 * @example
 *   randomInt(1, 10)   // => 7
 *   randomInt(0, 100)  // => 42
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}


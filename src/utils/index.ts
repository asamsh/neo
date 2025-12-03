/**
 * Utils 工具库统一导出
 * @module utils
 * 
 * 新的模块化结构，替代旧的 common.ts
 */

// ============== 格式化工具 ==============
export * from './format/number'
export * from './format/blockchain'
export * from './format/string'
export * from './format/date'

// ============== 对象/数组工具 ==============
export * from './object'

// ============== 辅助工具 ==============
export * from './helpers'

// ============== 浏览器相关 ==============
export { cookie, ls, ss, createStorage, createSessionStorage } from './browser'
export * from './browser/event'
export * from './browser/dom'
export * from './browser/download'
export * from './browser/detect'

// ============== HTTP 请求 ==============
export * from './http'

// ============== UI 工具 ==============
export * from './ui'

// ============== 加密工具 ==============
export * from './crypto'

// ============== 验证工具（不全部导出，避免命名冲突）==============
// 按需从 validate 导入，避免命名冲突
export * from './validate/typeGuards'
export { isValidMobilePhone } from './validate/stringValidators'
// arrayUtils 已合并到 object/array.ts，不再从这里导出

// ============== 命名空间导出（推荐使用方式）==============
import * as formatNumber from './format/number'
import * as formatBlockchain from './format/blockchain'
import * as formatString from './format/string'
import * as formatDate from './format/date'

const format = {
  number: formatNumber,
  blockchain: formatBlockchain,
  string: formatString,
  date: formatDate
}
import * as object from './object'
import browser from './browser'
import { helpers } from './helpers'
import { request } from './http'
import { naiveUI } from './ui'
import * as crypto from './crypto'

/**
 * 命名空间导出（便于统一管理）
 * @example
 *   import { utils } from '@/utils'
 *   
 *   // 格式化
 *   utils.format.number.formatNumber(123456)
 *   utils.format.blockchain.shortAddress('0x...')
 *   utils.format.date.formatTimeAgo(timestamp)
 *   
 *   // 对象/数组操作
 *   utils.object.deepClone(obj)
 *   utils.object.isEqual(obj1, obj2)
 *   utils.object.unique([1, 2, 2, 3])
 *   utils.object.chunk([1,2,3,4,5], 2)
 *   
 *   // 辅助工具
 *   utils.helpers.id.generateUUID()
 *   utils.helpers.url.parseQuery(url)
 *   utils.helpers.validator.isValidEmail(email)
 *   utils.helpers.currency.formatToChineseAmount(123.45)
 *   utils.helpers.async.sleep(2)
 *   
 *   // 浏览器
 *   utils.browser.cookie.set('key', 'value')
 *   utils.browser.storage.ls.set('key', data)
 *   utils.browser.dom.copyToClipboard('text')
 *   utils.browser.event.debounce(fn, 300)
 *   utils.browser.detect.isWechat()
 *   
 *   // HTTP
 *   utils.request.get('/api/data')
 *   
 *   // 加密工具
 *   utils.crypto.aesEncrypt.encrypt('text')
 *   utils.crypto.aesEncrypt.decrypt('encryptedHex')
 */
export const utils = {
  format,
  object,
  helpers,
  browser,
  request,
  naiveUI,
  crypto
}

export default utils


/**
 * 浏览器相关工具统一导出
 * @module utils/browser
 */

// Cookie 管理
export { default as cookie, Cookies } from './cookie'

// 存储管理
export * from './storage'

// 事件处理
export * from './event'

// DOM 操作
export * from './dom'

// 文件下载
export * from './download'

// 浏览器检测
export * from './detect'

// 便捷的命名空间导出
import cookie from './cookie'
import { ls, ss, createStorage, createSessionStorage } from './storage'
import * as event from './event'
import * as dom from './dom'
import * as download from './download'
import * as detect from './detect'

export const browser = {
  cookie,
  storage: { ls, ss, createStorage, createSessionStorage },
  event,
  dom,
  download,
  detect
}

export default browser


/**
 * Message 插件统一导出
 * 
 * 提供两种使用方式：
 * 1. Vue 3 方式（推荐）- 使用 provide/inject
 * 2. 兼容方式 - 使用全局属性（已废弃）
 */

// Vue 3 推荐方式
export { useMessage, MessageKey } from './composable'
export { default as MessagePlugin } from './plugin'

// 导出类型
export type { MessageConfig, MessageAPI } from './composable'

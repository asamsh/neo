/**
 * MessageBox 插件统一导出
 * 
 * Vue 3 推荐方式 - 使用 provide/inject
 */

// Vue 3 推荐方式
export { useMessageBox, MessageBoxKey } from './composable'
export { default as MessageBoxPlugin } from './plugin'

// 导出类型
export type { ConfirmOptions, MessageBoxAPI } from './composable'

/**
 * Store 模块统一导出
 * 
 * @deprecated 建议直接从 @/store 导入，而不是从 @/store/modules
 * 例如：import { useAppStore } from '@/store'
 */

export { useAppStore } from './app'
export { useUserStore } from './user'
export { default as useCommonStore } from './common'


import type { App } from 'vue'
import piniaInstance from './pinia-instance'

// 导出独立的 pinia 实例（避免循环依赖）
export default piniaInstance

export function setupStore(app: App) {
  app.use(piniaInstance)
}

// 延迟导出 store 模块（避免循环依赖和初始化顺序问题）
// 使用函数重新导出，而不是直接导出，避免模块加载时立即初始化
export { useAppStore } from './modules/app'
export { useUserStore } from './modules/user'
export { default as useCommonStore } from './modules/common'

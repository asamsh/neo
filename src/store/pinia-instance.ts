/**
 * Pinia 实例 - 独立文件，避免循环依赖
 * 这个文件创建 Pinia 实例，但不导入任何 store 模块
 */

import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

export default pinia


import type { App } from 'vue'

/**
 * 批量导入全局方法
 * 
 * @deprecated 不推荐在新代码中使用全局属性
 * 推荐直接导入使用：
 * 
 * @example
 * // ❌ 旧方式（不推荐）
 * const { proxy } = getCurrentInstance()
 * await proxy.$sleep(1000)
 * const cloned = proxy.$deepClone(obj)
 * 
 * // ✅ 新方式（推荐）
 * import { sleep } from '@/utils/helpers/async'
 * import { deepClone } from '@/utils/object'
 * await sleep(1000)
 * const cloned = deepClone(obj)
 */

// 从新的模块化工具中导入常用函数
import { sleep } from '@/utils/helpers/async'
import { deepClone, deepMerge, isEqual } from '@/utils/object'
import { formatNumber, formatToChineseUnit, padZero } from '@/utils/format/number'
import { shortAddress, formatAddress, toWei, fromWei } from '@/utils/format/blockchain'
import { ellipsisMiddle, ellipsisEnd } from '@/utils/format/string'
import { formatDate, formatTimeAgo, timestampToDate } from '@/utils/format/date'

// 组合为全局方法对象（向后兼容）
const fn = {
  sleep,
  deepClone,
  deepMerge,
  isEqual,
  formatNumber,
  formatToChineseUnit,
  padZero,
  shortAddress,
  formatAddress,
  toWei,
  fromWei,
  ellipsisMiddle,
  ellipsisEnd,
  formatDate,
  formatTimeAgo,
  timestampToDate
}

export function setupUtils(app: App) {
  Object.keys(fn).forEach(key => {
    app.config.globalProperties['$' + key] = fn[key as keyof typeof fn]
  })
}

/**
 * main.ts 单个导入 全局方法（已废弃）
 * 
 * @deprecated
 * import { sleep } from '@/utils/helpers/async'
 * app.config.globalProperties.$sleep = sleep
 */
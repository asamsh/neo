/**
 * 验证工具统一导出
 * Validation Utilities
 * 
 * @module utils/validate
 * @description 仅保留类型判断和字符串验证功能，其他功能已迁移到对应模块
 */

// 类型守卫（类型判断）
export * from './typeGuards'

// 字符串验证
export * from './stringValidators'

/**
 * @deprecated 部分功能已迁移到新模块：
 * 
 * 原位置 → 新位置：
 * - 类型判断: validate/typeGuards ✅ 保留
 * - 字符串验证: validate/stringValidators ✅ 保留
 * - 数字格式化: validate/numberFormatters → format/number, helpers/currency
 * - 浏览器检测: validate/browserDetectors → browser/detect
 * - DOM工具: validate/domUtils → browser/dom
 * - 数组工具: validate/arrayUtils → object/array
 * - 对象工具: validate/objectUtils → object/
 * 
 * 推荐导入方式：
 * import { isArray, isString } from '@/utils/validate/typeGuards'
 * import { formatToChineseAmount } from '@/utils/helpers/currency'
 * import { isWechat, isIOS } from '@/utils/browser/detect'
 * import { unique, chunk } from '@/utils/object/array'
 */


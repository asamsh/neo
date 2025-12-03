/**
 * 格式化工具统一导出
 * @module utils/format
 */

// 数字格式化
export * from './number'

// 区块链格式化
export * from './blockchain'

// 字符串格式化
export * from './string'

// 日期时间格式化
export * from './date'

// 便捷的命名空间导出
import * as number from './number'
import * as blockchain from './blockchain'
import * as string from './string'
import * as date from './date'

export const format = {
  number,
  blockchain,
  string,
  date
}

export default format


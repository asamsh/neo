/**
 * 辅助工具统一导出
 * @module utils/helpers
 */

// ID 生成
export * from './id'

// URL 处理
export * from './url'

// 数据验证
export * from './validator'

// 数据转换
export * from './transform'

// 货币处理
export * from './currency'

// 异步工具
export * from './async'

// 便捷的命名空间导出
import * as id from './id'
import * as url from './url'
import * as validator from './validator'
import * as transform from './transform'
import * as currency from './currency'
import * as asyncUtils from './async'

export const helpers = {
  id,
  url,
  validator,
  transform,
  currency,
  async: asyncUtils
}

export default helpers


# Utils 工具库使用指南

> 📦 完整的前端工具库，包含格式化、对象操作、浏览器API、辅助工具等7大模块

## 📚 目录结构

```
utils/
├── format/          格式化工具（数字、区块链、字符串、时间）
├── object/          对象/数组操作工具
├── helpers/         编程辅助工具（异步、ID、URL、验证、转换、货币）
├── browser/         浏览器API（Cookie、Storage、DOM、事件、下载、检测）
├── http/            HTTP请求封装
├── ui/              UI框架配置
└── validate/        类型验证工具
```

## 🚀 快速开始

### 方式一：直接导入（推荐）✨

```typescript
// 格式化
import { formatNumber, formatPercent } from '@/utils/format/number'
import { shortAddress, toWei, fromWei, isValidAddress, detectAddressType } from '@/utils/format/blockchain'
import { ellipsisMiddle } from '@/utils/format/string'
import { formatTimeAgo } from '@/utils/format/date'

// 对象/数组
import { deepClone, isEqual, omit } from '@/utils/object'
import { unique, chunk, groupBy, arrayToTree } from '@/utils/object/array'

// 辅助工具
import { sleep, retry } from '@/utils/helpers/async'
import { generateUUID, generateOrderId } from '@/utils/helpers/id'
import { parseQuery, buildUrl } from '@/utils/helpers/url'
import { isValidEmail, validatePassword } from '@/utils/helpers/validator'

// 浏览器
import { cookie, ls, ss } from '@/utils/browser'
import { copyToClipboard, scrollToTop } from '@/utils/browser/dom'
import { debounce, throttle } from '@/utils/browser/event'
import { isWechat, isMobileDevice } from '@/utils/browser/detect'
```

### 方式二：命名空间导入

```typescript
import { utils } from '@/utils'

// 使用
utils.format.number.formatNumber(123456)        // => '123,456'
utils.object.deepClone(obj)                     // 深拷贝
utils.helpers.async.sleep(2)                    // 延迟2秒
utils.browser.cookie.set('key', 'value')        // 设置Cookie
```

### 方式三：统一入口导入

```typescript
import { formatNumber, deepClone, sleep, cookie } from '@/utils'
```

---

## 📖 模块详细说明

### 1️⃣ format/ - 格式化工具

#### format/number.ts - 数字格式化

```typescript
import { 
  formatNumber,           // 千分位格式化
  formatPercent,          // 百分比
  formatToChineseUnit,    // 转中文单位（万、亿）
  padZero,                // 补零
  scientificToString,     // 科学计数法转换
  formatFileSize          // 文件大小
} from '@/utils/format/number'

formatNumber(1234567.89, 2)        // => '1,234,567.89'
formatPercent(0.8542)              // => '85.42%'
formatToChineseUnit(12345678)      // => '1234.57万'
padZero(5, 3)                      // => '005'
formatFileSize(1048576)            // => '1.00 MB'
```

#### format/blockchain.ts - 区块链格式化

```typescript
import {
  shortAddress,          // 地址缩短
  formatAddress,         // 标准地址格式
  formatHash,            // 哈希格式化
  formatTxHash,          // 交易哈希
  formatBlockNumber,     // 区块高度格式化
  toWei,                 // Token → Wei
  fromWei,               // Wei → Token（高精度，返回字符串）
  formatTokenAmount,     // 代币数量格式化
  isValidAddress,        // 验证地址（支持多链）
  detectAddressType,     // 自动检测地址类型
  isValidAddressAuto,    // 自动检测并验证地址
  isValidTxHash,         // 验证哈希
  type BlockchainType    // 区块链类型
} from '@/utils/format/blockchain'

// 地址格式化
shortAddress('0x1234567890abcdef')              // => '0x1234...cdef'
formatAddress('0x1234567890abcdef')             // => '0x1234...cdef'
formatBlockNumber(12345678)                      // => '12,345,678'

// Wei 转换（高精度）
toWei(1, 18)                                    // => 1000000000000000000n
fromWei('1000000000000000000', 18)               // => '1'
fromWei('1123000000000000000', 18)              // => '1.123'
fromWei('1111111111111111111', 18)              // => '1.111111111111111111'
formatTokenAmount('1234567890000000000', 18, 2) // => '1.23'

// 多链地址验证
isValidAddress('0x1234...', 'ethereum')         // => true（以太坊）
isValidAddress('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', 'btc')  // => true（BTC）
isValidAddress('TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE', 'tron') // => true（波场）
isValidAddress('7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', 'solana') // => true（Solana）

// 自动检测地址类型
detectAddressType('0x1234...')                  // => 'ethereum'
detectAddressType('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa')  // => 'btc'
isValidAddressAuto('TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE')  // => true（自动检测波场）
```

#### format/string.ts - 字符串格式化

```typescript
import {
  ellipsis,              // 通用省略（start/middle/end）
  ellipsisMiddle,        // 中间省略
  ellipsisEnd,           // 末尾省略
  capitalize,            // 首字母大写
  camelToSnake,          // 驼峰转下划线
  snakeToCamel,          // 下划线转驼峰
  randomString,          // 随机字符串
  stripHtml,             // 移除HTML标签
  escapeHtml             // 转义HTML
} from '@/utils/format/string'

ellipsisMiddle('0x1234567890abcdef', 4)  // => '0x12...cdef'
capitalize('hello')                       // => 'Hello'
camelToSnake('userName')                  // => 'user_name'
randomString(8)                           // => 'a3Kd9fXm'
```

#### format/date.ts - 时间格式化

```typescript
import {
  formatDate,            // 格式化日期
  timestampToDate,       // 时间戳转日期
  formatTimeAgo,         // 相对时间
  getDateDiff,           // 时间差
  formatDuration,        // 持续时间
  isToday,               // 是否今天
  getDateRange           // 获取日期范围
} from '@/utils/format/date'

formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss')
formatTimeAgo(Date.now() - 3600000)        // => '1 小时前'
formatDuration(3665)                       // => '01:01:05'
isToday(Date.now())                        // => true
getDateRange('week')                       // => [周一, 周日]
```

---

### 2️⃣ object/ - 对象/数组工具

#### object/index.ts - 对象操作

```typescript
import {
  deepClone,             // 深拷贝
  deepMerge,             // 深度合并
  isEqual,               // 深度相等判断
  omit,                  // 排除属性
  pick,                  // 提取属性
  invertObject,          // 反转键值
  getValueByPath,        // 路径取值
  setValueByPath,        // 路径设值
  filterObject,          // 过滤对象
  mapObject,             // 映射对象
  flattenObject,         // 扁平化
  unflattenObject,       // 反扁平化
  isEmptyObject,         // 空对象判断
  removeNullish          // 移除空值
} from '@/utils/object'

const cloned = deepClone({ a: { b: 1 } })
const merged = deepMerge(obj1, obj2)
const filtered = filterObject(obj, v => v > 0)
const value = getValueByPath(obj, 'a.b.c', 'default')
```

#### object/array.ts - 数组操作

```typescript
import {
  unique,                // 去重
  uniqueBy,              // 对象数组去重
  chunk,                 // 分块
  flatten,               // 扁平化
  difference,            // 差集
  intersection,          // 交集
  union,                 // 并集
  shuffle,               // 乱序
  sample,                // 随机抽取
  groupBy,               // 分组
  sortBy,                // 排序
  pluck,                 // 提取字段
  toObject,              // 转对象
  arrayToTree,           // 数组转树形
  treeToArray,           // 树形转数组
  partition,             // 分区
  take,                  // 前N个
  skip                   // 跳过N个
} from '@/utils/object/array'

unique([1, 2, 2, 3])                           // => [1, 2, 3]
chunk([1, 2, 3, 4, 5], 2)                      // => [[1,2], [3,4], [5]]
groupBy(users, u => u.type)                    // => { admin: [...], user: [...] }
arrayToTree(flatData)                          // => 树形结构
```

---

### 3️⃣ helpers/ - 辅助工具

#### helpers/async.ts - 异步工具

```typescript
import {
  sleep,                 // 延迟（秒）
  delay,                 // 延迟（毫秒）
  retry,                 // 重试机制
  withTimeout,           // 超时控制
  batchAsync             // 批量异步（限制并发）
} from '@/utils/helpers/async'

await sleep(2)                                 // 延迟2秒
await retry(() => fetchData(), 3, 1000)        // 重试3次
await withTimeout(promise, 5000)               // 5秒超时
await batchAsync(tasks, 5)                     // 最多5个并发
```

#### helpers/id.ts - ID生成

```typescript
import {
  generateUUID,          // UUID v4
  generateShortId,       // 短ID（8位）
  generateNumericId,     // 数字ID
  generateOrderId,       // 订单号
  randomInt              // 随机整数
} from '@/utils/helpers/id'

generateUUID()                     // => '550e8400-e29b-41d4-a716-...'
generateOrderId('PAY')             // => 'PAY1699012345678523'
randomInt(1, 100)                  // => 42
```

#### helpers/url.ts - URL处理

```typescript
import {
  parseQuery,            // 解析查询参数
  stringifyQuery,        // 对象转查询字符串
  buildUrl,              // 拼接URL
  getQueryParam,         // 获取参数
  updateQuery,           // 更新参数
  removeQueryParams,     // 移除参数
  isValidUrl,            // 验证URL
  getDomain,             // 获取域名
  joinPath               // 拼接路径
} from '@/utils/helpers/url'

parseQuery('?name=John&age=30')    // => { name: 'John', age: '30' }
buildUrl('/api', { page: 1 })      // => '/api?page=1'
```

#### helpers/validator.ts - 数据验证

```typescript
import {
  isValidEmail,          // 邮箱验证
  isValidPhone,          // 手机号验证
  validatePassword,      // 密码强度验证
  isValidAmount,         // 金额验证
  isPositiveInteger,     // 正整数验证
  isValidUsername        // 用户名验证
} from '@/utils/helpers/validator'

isValidEmail('test@example.com')            // => true
validatePassword('Abc123!@#')               // => { valid: true, strength: 'strong' }
isValidAmount('123.45', { min: 0, max: 1000 }) // => { valid: true }
```

#### helpers/transform.ts - 数据转换

```typescript
import {
  safeJSONParse,         // 安全JSON解析
  safeJSONStringify,     // 安全JSON序列化
  toNumber,              // 转数字
  toBoolean,             // 转布尔值
  keysToCamelCase,       // 键名转驼峰
  keysToSnakeCase,       // 键名转下划线
  toBase64,              // 转Base64
  fromBase64             // Base64解码
} from '@/utils/helpers/transform'

safeJSONParse('invalid', {})       // => {} (不抛错)
toNumber('123abc', 0)              // => 0
toBoolean('true')                  // => true
```

#### helpers/currency.ts - 货币处理

```typescript
import {
  formatCurrency,        // 格式化货币
  centsToYuan,           // 分转元
  yuanToCents,           // 元转分
  calculatePercent,      // 计算百分比
  calculateDiscount,     // 计算折扣
  formatToChineseAmount, // 数字转大写金额
  formatToChineseNumber  // 数字转中文
} from '@/utils/helpers/currency'

formatCurrency(1234.56, 'CNY')             // => '¥1,234.56'
centsToYuan(12345)                         // => 123.45
formatToChineseAmount(123.45)              // => '壹佰贰拾叁元肆角伍分'
formatToChineseNumber(123)                 // => '一百二十三'
```

---

### 4️⃣ browser/ - 浏览器API

#### browser/cookie.ts - Cookie管理

```typescript
import cookie from '@/utils/browser/cookie'

// 基础操作
cookie.set('token', 'abc123')
cookie.set('user', { name: 'John' })
cookie.get('token')
cookie.remove('token')

// 高级功能
cookie.setWithExpiry('token', 'abc', 7)        // 7天后过期
cookie.setJSON('user', { name: 'John' })
const user = cookie.getJSON('user')
const count = cookie.getNumber('visit_count', 0)
cookie.increment('visit_count')                // 自增

// 前缀管理（已自动配置）
// 实际存储为: batch_transfer_production_token
```

#### browser/storage.ts - 本地存储

```typescript
import { ls, ss, createStorage } from '@/utils/browser/storage'

// localStorage（7天过期）
ls.set('user', { name: 'John' })
ls.get('user')
ls.remove('user')

// sessionStorage（会话）
ss.set('temp', 'data')
ss.get('temp')

// 自定义存储
const storage = createStorage({ expire: 3600 }) // 1小时过期
storage.set('key', 'value')
```

#### browser/event.ts - 事件处理

```typescript
import { 
  addEventListener,      // 事件监听
  debounce,              // 防抖
  throttle,              // 节流
  delegate               // 事件委托
} from '@/utils/browser/event'

// 防抖（输入搜索）
const search = debounce((keyword) => {
  console.log('Searching:', keyword)
}, 500)

// 节流（滚动监听）
const handleScroll = throttle(() => {
  console.log('Scrolling...')
}, 200)

// 事件委托
const cleanup = delegate(container, '.button', 'click', (e, target) => {
  console.log('Button clicked:', target)
})
```

#### browser/dom.ts - DOM操作

```typescript
import {
  hasClass,              // 检查class
  addClass,              // 添加class
  removeClass,           // 移除class
  toggleClass,           // 切换class
  getStyle,              // 获取样式
  setStyle,              // 设置样式
  copyToClipboard,       // 复制到剪贴板
  scrollToTop,           // 滚动到顶部
  isMobile,              // 是否移动设备
  fullscreen,            // 全屏
  getViewportSize        // 视口尺寸
} from '@/utils/browser/dom'

await copyToClipboard('复制内容')
scrollToTop({ behavior: 'smooth' })
const { width, height } = getViewportSize()
```

#### browser/download.ts - 文件下载

```typescript
import {
  openWindow,            // 打开新窗口
  downloadFile,          // 下载文件
  downloadFileObject,    // 下载File对象
  downloadTextAsFile,    // 下载文本
  downloadJSON,          // 下载JSON
  downloadCanvas         // 下载Canvas
} from '@/utils/browser/download'

downloadFile('https://example.com/file.pdf', 'document.pdf')
downloadJSON({ name: 'John' }, 'user.json')
downloadTextAsFile('Hello', 'hello.txt')
```

#### browser/detect.ts - 浏览器检测

```typescript
import {
  isWechat,              // 是否微信
  isMobileDevice,        // 是否移动设备
  isIOS,                 // 是否iOS
  isAndroid,             // 是否Android
  isPC,                  // 是否PC
  isTablet,              // 是否平板
  getBrowserType,        // 浏览器类型
  getOSType,             // 操作系统
  isTouchDevice          // 是否支持触摸
} from '@/utils/browser/detect'

if (isWechat()) {
  // 微信浏览器特殊处理
}

console.log(getBrowserType())  // => 'Chrome'
console.log(getOSType())       // => 'Windows'
```

---

### 5️⃣ http/ - HTTP请求

```typescript
import request from '@/utils/http/request'

// GET 请求
const data = await request.get('/api/users', { page: 1 })

// POST 请求
await request.post('/api/login', { username, password })

// PUT/DELETE
await request.put('/api/users/1', userData)
await request.delete('/api/users/1')
```

---

### 6️⃣ ui/ - UI框架配置

```typescript
import naiveUI from '@/utils/ui/naiveUI'

// 全局消息
naiveUI.message.success('操作成功')
naiveUI.message.error('操作失败')

// 对话框
naiveUI.dialog.warning({
  title: '警告',
  content: '确定要删除吗？',
  positiveText: '确定',
  onPositiveClick: () => {
    // 确认操作
  }
})
```

---

### 7️⃣ validate/ - 类型验证

```typescript
import {
  isArray,               // 是否数组
  isString,              // 是否字符串
  isNumber,              // 是否数字
  isObject,              // 是否对象
  isFunction,            // 是否函数
  isValidMobilePhone     // 手机号验证
} from '@/utils/validate'

if (isArray(data)) {
  // 数组处理
}

if (isValidMobilePhone('13800138000')) {
  // 手机号有效
}
```

---

## 🎯 常用场景示例

### 场景 1: 显示区块链数据

```typescript
import { 
  shortAddress, 
  formatTokenAmount, 
  fromWei,
  isValidAddress,
  detectAddressType 
} from '@/utils/format/blockchain'
import { formatTimeAgo } from '@/utils/format/date'

// 显示钱包地址
const displayAddress = shortAddress(address)  // '0x1234...5678'

// 显示代币余额（高精度）
const balanceWei = '1123000000000000000'
const balance = fromWei(balanceWei, 18)  // '1.123'（高精度字符串）
const formattedBalance = formatTokenAmount(balanceWei, 18, 4)  // '1.1230'

// 多链地址验证
const ethAddress = '0x1234567890abcdef1234567890abcdef12345678'
if (isValidAddress(ethAddress, 'ethereum')) {
  console.log('有效的以太坊地址')
}

// 自动检测地址类型
const address = 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE'
const chainType = detectAddressType(address)  // => 'tron'
if (chainType) {
  console.log(`这是 ${chainType} 链的地址`)
}

// 显示交易时间
const time = formatTimeAgo(txTimestamp)  // '5 分钟前'
```

### 场景 2: 表单验证

```typescript
import { isValidEmail, isValidPhone, validatePassword } from '@/utils/helpers/validator'

// 邮箱验证
if (!isValidEmail(email)) {
  return '请输入有效的邮箱地址'
}

// 手机号验证
if (!isValidPhone(phone)) {
  return '请输入正确的手机号'
}

// 密码强度验证
const result = validatePassword(password, {
  minLength: 8,
  requireUppercase: true,
  requireNumber: true
})
if (!result.valid) {
  return result.message
}
```

### 场景 3: 数据处理

```typescript
import { deepClone, filterObject } from '@/utils/object'
import { unique, groupBy, sortBy } from '@/utils/object/array'
import { removeNullish } from '@/utils/object'

// 深拷贝
const clonedData = deepClone(originalData)

// 过滤对象
const activeUsers = filterObject(users, u => u.active)

// 数组去重
const uniqueIds = unique([1, 2, 2, 3, 3])

// 分组
const usersByRole = groupBy(users, u => u.role)

// 排序
const sorted = sortBy(users, 'age', true)

// 移除空值
const cleaned = removeNullish({ name: 'John', age: null, city: '' })
// => { name: 'John' }
```

### 场景 4: 异步操作

```typescript
import { sleep, retry, withTimeout } from '@/utils/helpers/async'

// 延迟执行
await sleep(2)  // 延迟2秒

// 失败重试
const data = await retry(async () => {
  return await fetchData()
}, 3, 1000)  // 最多重试3次，间隔1秒

// 超时控制
try {
  const result = await withTimeout(
    fetchData(),
    5000,
    '请求超时'
  )
} catch (error) {
  console.error(error.message)  // '请求超时'
}
```

### 场景 5: URL 处理

```typescript
import { parseQuery, buildUrl, updateQuery } from '@/utils/helpers/url'

// 解析URL参数
const params = parseQuery(window.location.href)
const page = params.page

// 构建URL
const apiUrl = buildUrl('/api/users', { 
  page: 1, 
  size: 10,
  sort: 'created_at'
})
// => '/api/users?page=1&size=10&sort=created_at'

// 更新URL参数
const newUrl = updateQuery(currentUrl, { page: 2 })
```

### 场景 6: Cookie 和存储

```typescript
import { cookie, ls } from '@/utils/browser'

// Cookie（自动带前缀 batch_transfer_production_）
cookie.setWithExpiry('auth_token', 'xxx', 7)   // 7天过期
cookie.setJSON('user', { name: 'John' })
const user = cookie.getJSON('user')
cookie.increment('visit_count')                // 访问计数

// LocalStorage（7天自动过期）
ls.set('settings', { theme: 'dark' })
const settings = ls.get('settings')
```

---

## 📋 完整功能列表

### 格式化工具（46个函数）

| 模块 | 函数数 | 主要功能 |
|------|--------|----------|
| number | 13 | 千分位、百分比、中文单位、补零、科学计数法 |
| blockchain | 13 | 地址、哈希、Wei转换（高精度）、代币数量、区块高度、多链地址验证 |
| string | 11 | 省略、大小写、驼峰蛇形、随机、HTML处理 |
| date | 9 | 时间戳、相对时间、持续时间、日期范围 |

### 对象/数组工具（50个函数）

| 模块 | 函数数 | 主要功能 |
|------|--------|----------|
| object | 19 | 深拷贝、合并、相等、路径、过滤、扁平化 |
| array | 31 | 去重、分组、排序、树形、集合、统计、分页 |

### 辅助工具（47个函数）

| 模块 | 函数数 | 主要功能 |
|------|--------|----------|
| async | 5 | 延迟、重试、超时、并发控制 |
| id | 5 | UUID、订单号、短ID、随机数 |
| url | 11 | 解析、拼接、查询参数管理 |
| validator | 8 | 邮箱、手机、密码、金额、用户名验证 |
| transform | 8 | JSON、Base64、类型转换、键名转换 |
| currency | 10 | 分元、汇率、税额、折扣、中文大写 |

### 浏览器工具（52个函数）

| 模块 | 函数数 | 主要功能 |
|------|--------|----------|
| cookie | 16 | 增删改查、类型转换、批量操作、前缀管理 |
| storage | 7 | localStorage、sessionStorage、过期管理 |
| event | 8 | 监听、移除、防抖、节流、委托、一次性 |
| dom | 17 | class、样式、位置、滚动、复制、全屏 |
| download | 6 | 文件、文本、JSON、Canvas下载 |
| detect | 12 | 设备、浏览器、OS、版本检测 |

### 其他（3个）

- **http:** 1个（request封装）
- **ui:** 1个（Naive UI配置）
- **validate:** 21个（类型判断、字符串验证）

**总计：168个工具函数** 🎉

---

## 💡 最佳实践

### ✅ 推荐做法

```typescript
// ✅ 按需导入，支持 Tree Shaking
import { formatNumber, formatPercent } from '@/utils/format/number'

// ✅ 使用 TypeScript 类型
const result: string = formatNumber(123, 2)

// ✅ 利用默认参数
formatNumber(123)  // 使用默认精度

// ✅ 使用命名空间（多个相关函数）
import { utils } from '@/utils'
utils.format.number.formatNumber(123)
```

### ❌ 不推荐做法

```typescript
// ❌ 导入整个模块（影响打包体积）
import * as utils from '@/utils'

// ❌ 使用已废弃的路径
import { numFormat } from '@/utils/common'  // 文件已删除

// ❌ 忽略类型检查
const result: any = formatNumber(123)
```

---

## 🔧 开发建议

### 添加新工具函数

1. **确定功能类别**
   - 格式化 → `format/`
   - 数据操作 → `object/`
   - 辅助工具 → `helpers/`
   - 浏览器API → `browser/`

2. **选择合适的文件**
   - 数字格式化 → `format/number.ts`
   - 区块链相关 → `format/blockchain.ts`
   - 数组操作 → `object/array.ts`
   - 异步工具 → `helpers/async.ts`

3. **遵循规范**
   - ✅ 添加完整的 JSDoc 注释
   - ✅ 提供实用的示例代码
   - ✅ 完善的 TypeScript 类型
   - ✅ 参数校验和错误处理

### 示例模板

```typescript
/**
 * @description 函数功能描述
 * @param {type} param1 参数1说明
 * @param {type} param2 参数2说明
 * @returns {type} 返回值说明
 * @example
 *   functionName(arg1, arg2)  // => result
 *   functionName(arg1)        // => result with default
 */
export function functionName(param1: type, param2: type = defaultValue): returnType {
  // 参数校验
  if (!param1) {
    console.warn('Param1 is required')
    return defaultReturnValue
  }
  
  // 实现逻辑
  try {
    // ...
    return result
  } catch (error) {
    console.error('Failed to execute:', error)
    return defaultReturnValue
  }
}
```

---

## 📚 相关文档

- [UTILS_OPTIMIZATION_COMPLETE.md](../../UTILS_OPTIMIZATION_COMPLETE.md) - 完整的优化报告
- [UTILS_FINAL_STRUCTURE.md](../../UTILS_FINAL_STRUCTURE.md) - 详细的结构分析
- [UTILS_REFACTOR_COMPLETE.md](../../UTILS_REFACTOR_COMPLETE.md) - 重构完成报告

---

## ⚡ 性能提示

### Tree Shaking
所有工具函数都支持 Tree Shaking，未使用的代码会在构建时自动移除。

```typescript
// ✅ 只会打包 formatNumber
import { formatNumber } from '@/utils/format/number'

// ❌ 会打包整个模块
import * as numberUtils from '@/utils/format/number'
```

### 按需加载
推荐直接从子模块导入，而不是从 `@/utils` 统一入口：

```typescript
// ✅ 更好的 Tree Shaking
import { formatNumber } from '@/utils/format/number'

// ⚠️ 可能打包更多代码
import { formatNumber } from '@/utils'
```

---

## 🎓 总结

**Utils 工具库特点：**
- ✅ **模块化**：7大模块，职责清晰
- ✅ **完整**：168个函数，覆盖常用场景
- ✅ **易用**：多种导入方式，文档完善
- ✅ **安全**：TypeScript 类型，参数校验
- ✅ **高效**：Tree Shaking，按需加载
- ✅ **现代化**：ES6+、Promise、async/await
- ✅ **高精度**：区块链数值计算支持高精度字符串
- ✅ **多链支持**：支持以太坊、BTC、Solana、波卡、波场、EOS等主流链

**适用于：**
- 📱 Web 应用开发
- ⛓️ 区块链 DApp
- 🎨 管理后台
- 📊 数据可视化
- 🛒 电商系统

---

**Version:** 2.1.0  
**Last Updated:** 2025-01-XX  
**Status:** ✅ Production Ready

### 🆕 最新更新 (v2.1.0)

- ✨ **fromWei 高精度升级**：现在返回字符串类型，支持任意精度，不会丢失精度
- ✨ **多链地址验证**：新增支持 BTC、Solana、波卡、波场、EOS 地址验证
- ✨ **地址类型自动检测**：新增 `detectAddressType` 和 `isValidAddressAuto` 函数
- 📝 **文档完善**：更新所有相关示例和说明


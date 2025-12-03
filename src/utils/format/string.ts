/**
 * 字符串格式化工具
 * 合并自: common.ts
 * @module utils/format/string
 */

/**
 * @description 字符串省略（通用方法）
 * @param {string} str 原始字符串
 * @param {number} maxLength 最大长度
 * @param {'start' | 'middle' | 'end'} position 省略位置
 * @param {string} ellipsisChar 省略符号，默认'...'
 * @returns {string} 省略后的字符串
 * @example
 *   ellipsis('Hello World', 8, 'end')     // => 'Hello...'
 *   ellipsis('Hello World', 8, 'middle')  // => 'Hell...rld'
 *   ellipsis('Hello World', 8, 'start')   // => '...World'
 */
export function ellipsis(
  str: string,
  maxLength: number,
  position: 'start' | 'middle' | 'end' = 'end',
  ellipsisChar: string = '...'
): string {
  if (!str) return ''
  if (str.length <= maxLength) return str
  
  const ellipsisLength = ellipsisChar.length
  
  switch (position) {
    case 'start':
      return ellipsisChar + str.slice(-(maxLength - ellipsisLength))
      
    case 'middle': {
      const keepLength = Math.floor((maxLength - ellipsisLength) / 2)
      return str.slice(0, keepLength) + ellipsisChar + str.slice(-keepLength)
    }
      
    case 'end':
    default:
      return str.slice(0, maxLength - ellipsisLength) + ellipsisChar
  }
}

/**
 * @description 字符串中间省略（保留首尾）
 * @param {string} str 原始字符串
 * @param {number} keepLength 首尾各保留的字符数，默认8
 * @param {string} ellipsisChar 省略符号，默认'...'
 * @returns {string} 省略后的字符串
 * @example
 *   ellipsisMiddle('0x1234567890abcdef', 4)
 *   // => '0x12...cdef'
 *   
 *   ellipsisMiddle('longaddressstring', 6)
 *   // => 'longad...string'
 */
export function ellipsisMiddle(
  str: string,
  keepLength: number = 8,
  ellipsisChar: string = '...'
): string {
  if (!str) return ''
  if (str.length <= keepLength * 2 + ellipsisChar.length) return str
  
  const start = str.substring(0, keepLength)
  const end = str.substring(str.length - keepLength)
  
  return `${start}${ellipsisChar}${end}`
}

/**
 * @description 字符串末尾省略
 * @param {string} str 原始字符串
 * @param {number} maxLength 最大长度，默认14
 * @param {string} ellipsisChar 省略符号，默认'...'
 * @returns {string} 省略后的字符串
 * @example
 *   ellipsisEnd('This is a long text', 10)
 *   // => 'This is a ...'
 *   
 *   ellipsisEnd('Short', 10)
 *   // => 'Short'
 */
export function ellipsisEnd(
  str: string,
  maxLength: number = 14,
  ellipsisChar: string = '...'
): string {
  if (!str) return ''
  if (str.length <= maxLength) return str
  
  return str.substring(0, maxLength - ellipsisChar.length) + ellipsisChar
}

/**
 * @description 字符串开头省略
 * @param {string} str 原始字符串
 * @param {number} maxLength 最大长度
 * @param {string} ellipsisChar 省略符号，默认'...'
 * @returns {string} 省略后的字符串
 * @example
 *   ellipsisStart('path/to/very/long/file.txt', 15)
 *   // => '...g/file.txt'
 */
export function ellipsisStart(
  str: string,
  maxLength: number,
  ellipsisChar: string = '...'
): string {
  if (!str) return ''
  if (str.length <= maxLength) return str
  
  return ellipsisChar + str.slice(-(maxLength - ellipsisChar.length))
}

/**
 * @description 首字母大写
 * @param {string} str 字符串
 * @returns {string} 首字母大写后的字符串
 * @example
 *   capitalize('hello')   // => 'Hello'
 *   capitalize('HELLO')   // => 'HELLO'
 */
export function capitalize(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * @description 驼峰转下划线
 * @param {string} str 驼峰字符串
 * @returns {string} 下划线字符串
 * @example
 *   camelToSnake('helloWorld')      // => 'hello_world'
 *   camelToSnake('myVariableName')  // => 'my_variable_name'
 */
export function camelToSnake(str: string): string {
  if (!str) return ''
  return str.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '')
}

/**
 * @description 下划线转驼峰
 * @param {string} str 下划线字符串
 * @returns {string} 驼峰字符串
 * @example
 *   snakeToCamel('hello_world')        // => 'helloWorld'
 *   snakeToCamel('my_variable_name')   // => 'myVariableName'
 */
export function snakeToCamel(str: string): string {
  if (!str) return ''
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
}

/**
 * @description 模糊查询（在数组中查找匹配的字符串）
 * @param {string[]} list 字符串数组
 * @param {string} keyword 关键词
 * @param {boolean} caseSensitive 是否区分大小写，默认false
 * @returns {string[]} 匹配的结果数组
 * @example
 *   fuzzyQuery(['apple', 'banana', 'application'], 'app')
 *   // => ['apple', 'application']
 *   
 *   fuzzyQuery(['Hello', 'hello', 'HELLO'], 'hello', true)
 *   // => ['hello']
 */
export function fuzzyQuery(
  list: string[],
  keyword: string,
  caseSensitive: boolean = false
): string[] {
  if (!Array.isArray(list) || !keyword) return []
  
  const searchKeyword = caseSensitive ? keyword : keyword.toLowerCase()
  
  return list.filter(item => {
    if (typeof item !== 'string') return false
    const searchItem = caseSensitive ? item : item.toLowerCase()
    return searchItem.includes(searchKeyword)
  })
}

/**
 * @description 生成随机字符串
 * @param {number} length 长度，默认8
 * @param {string} chars 字符集，默认包含字母和数字
 * @returns {string} 随机字符串
 * @example
 *   randomString(6)              // => 'a3Kd9f'
 *   randomString(4, '0123456789') // => '5829'
 */
export function randomString(
  length: number = 8,
  chars: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
): string {
  let result = ''
  const charsLength = chars.length
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * charsLength))
  }
  
  return result
}

/**
 * @description 移除字符串中的 HTML 标签
 * @param {string} html HTML 字符串
 * @returns {string} 纯文本
 * @example
 *   stripHtml('<p>Hello <b>World</b></p>')  // => 'Hello World'
 */
export function stripHtml(html: string): string {
  if (!html) return ''
  return html.replace(/<[^>]*>/g, '')
}

/**
 * @description 转义 HTML 特殊字符
 * @param {string} str 原始字符串
 * @returns {string} 转义后的字符串
 * @example
 *   escapeHtml('<script>alert("xss")</script>')
 *   // => '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
 */
export function escapeHtml(str: string): string {
  if (!str) return ''
  
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }
  
  return str.replace(/[&<>"']/g, char => htmlEscapes[char])
}


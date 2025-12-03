/**
 * URL 处理工具
 * @module utils/helpers/url
 */

/**
 * @description 解析 URL 参数
 * @param {string} url URL字符串，默认为当前页面URL
 * @returns {Record<string, string>} 参数对象
 * @example
 *   parseQuery('https://example.com?name=John&age=30')
 *   // => { name: 'John', age: '30' }
 */
export function parseQuery(url?: string): Record<string, string> {
  const targetUrl = url || window.location.href
  const queryString = targetUrl.split('?')[1]
  
  if (!queryString) return {}
  
  const params: Record<string, string> = {}
  
  queryString.split('&').forEach(param => {
    const [key, value] = param.split('=')
    if (key) {
      params[decodeURIComponent(key)] = decodeURIComponent(value || '')
    }
  })
  
  return params
}

/**
 * @description 对象转 URL 查询字符串
 * @param {Record<string, any>} params 参数对象
 * @returns {string} 查询字符串
 * @example
 *   stringifyQuery({ name: 'John', age: 30 })
 *   // => 'name=John&age=30'
 */
export function stringifyQuery(params: Record<string, any>): string {
  if (!params || typeof params !== 'object') return ''
  
  return Object.keys(params)
    .filter(key => params[key] !== undefined && params[key] !== null)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&')
}

/**
 * @description 拼接 URL 和查询参数
 * @param {string} baseUrl 基础URL
 * @param {Record<string, any>} params 参数对象
 * @returns {string} 完整URL
 * @example
 *   buildUrl('https://api.example.com/users', { page: 1, size: 10 })
 *   // => 'https://api.example.com/users?page=1&size=10'
 */
export function buildUrl(baseUrl: string, params?: Record<string, any>): string {
  if (!baseUrl) return ''
  if (!params || Object.keys(params).length === 0) return baseUrl
  
  const queryString = stringifyQuery(params)
  const separator = baseUrl.includes('?') ? '&' : '?'
  
  return `${baseUrl}${separator}${queryString}`
}

/**
 * @description 获取 URL 的某个参数值
 * @param {string} key 参数名
 * @param {string} url URL字符串，默认为当前页面URL
 * @returns {string | null} 参数值
 * @example
 *   getQueryParam('name', 'https://example.com?name=John&age=30')
 *   // => 'John'
 */
export function getQueryParam(key: string, url?: string): string | null {
  const params = parseQuery(url)
  return params[key] || null
}

/**
 * @description 更新 URL 的查询参数
 * @param {string} url 原URL
 * @param {Record<string, any>} newParams 新参数
 * @returns {string} 更新后的URL
 * @example
 *   updateQuery('https://example.com?page=1', { page: 2, sort: 'asc' })
 *   // => 'https://example.com?page=2&sort=asc'
 */
export function updateQuery(url: string, newParams: Record<string, any>): string {
  if (!url) return ''
  
  const [baseUrl, queryString] = url.split('?')
  const currentParams = queryString ? parseQuery(url) : {}
  const mergedParams = { ...currentParams, ...newParams }
  
  return buildUrl(baseUrl, mergedParams)
}

/**
 * @description 移除 URL 的指定查询参数
 * @param {string} url 原URL
 * @param {string[]} keys 要移除的参数名
 * @returns {string} 更新后的URL
 * @example
 *   removeQueryParams('https://example.com?name=John&age=30&city=Beijing', ['age', 'city'])
 *   // => 'https://example.com?name=John'
 */
export function removeQueryParams(url: string, keys: string[]): string {
  if (!url || !Array.isArray(keys)) return url
  
  const [baseUrl, queryString] = url.split('?')
  if (!queryString) return url
  
  const params = parseQuery(url)
  keys.forEach(key => delete params[key])
  
  return buildUrl(baseUrl, params)
}

/**
 * @description 判断是否为有效的 URL
 * @param {string} url URL字符串
 * @returns {boolean} 是否有效
 * @example
 *   isValidUrl('https://example.com')  // => true
 *   isValidUrl('invalid')              // => false
 */
export function isValidUrl(url: string): boolean {
  if (!url) return false
  
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

/**
 * @description 获取 URL 的域名
 * @param {string} url URL字符串
 * @returns {string} 域名
 * @example
 *   getDomain('https://api.example.com/users')  // => 'api.example.com'
 */
export function getDomain(url: string): string {
  if (!url) return ''
  
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

/**
 * @description 获取 URL 的路径
 * @param {string} url URL字符串
 * @returns {string} 路径
 * @example
 *   getPath('https://example.com/users/profile')  // => '/users/profile'
 */
export function getPath(url: string): string {
  if (!url) return ''
  
  try {
    return new URL(url).pathname
  } catch {
    return ''
  }
}

/**
 * @description 拼接路径（处理斜杠）
 * @param {string[]} segments 路径片段
 * @returns {string} 拼接后的路径
 * @example
 *   joinPath('api', 'users', '1')       // => 'api/users/1'
 *   joinPath('/api/', '/users/', '/1')  // => '/api/users/1'
 */
export function joinPath(...segments: string[]): string {
  return segments
    .map((segment, index) => {
      if (index === 0) {
        return segment.replace(/\/$/, '')
      }
      return segment.replace(/^\//, '').replace(/\/$/, '')
    })
    .filter(Boolean)
    .join('/')
}


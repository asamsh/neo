/**
 * Cookie 工具类
 * 基于 js-cookie 封装，提供更便捷的 Cookie 操作
 * @module utils/cookie
 */

import Cookies from 'js-cookie'

/**
 * Cookie 配置选项
 */
export interface CookieOptions {
  /** 过期时间，可以是天数或具体日期 */
  expires?: number | Date
  /** Cookie 路径，默认为 '/' */
  path?: string
  /** Cookie 域名 */
  domain?: string
  /** 是否仅通过 HTTPS 传输 */
  secure?: boolean
  /** SameSite 属性，防止 CSRF 攻击 */
  sameSite?: 'strict' | 'lax' | 'none'
}

/**
 * Cookie 管理类
 * 提供完整的 Cookie 增删改查功能
 */
class Cookie {
  /** 默认配置 */
  private defaultOptions: CookieOptions = {
    path: '/'
  }

  /** Cookie key 前缀 */
  private prefix: string = ''

  /**
   * 生成带前缀的完整 key
   * @private
   */
  private getFullKey(key: string): string {
    return this.prefix ? `${this.prefix}${key}` : key
  }

  /**
   * 从完整 key 中移除前缀
   * @private
   */
  private removePrefix(fullKey: string): string {
    if (!this.prefix || !fullKey.startsWith(this.prefix)) {
      return fullKey
    }
    return fullKey.substring(this.prefix.length)
  }

  /**
   * 设置 Cookie key 前缀
   * @param {string} prefix 前缀字符串，建议格式: 'app_' 或 'projectName_'
   * @returns {void}
   * @example
   *   cookie.setPrefix('myapp_')
   *   cookie.set('token', 'xxx') // 实际存储为 'myapp_token'
   */
  setPrefix(prefix: string): void {
    this.prefix = prefix || ''
  }

  /**
   * 获取当前 Cookie key 前缀
   * @returns {string} 当前前缀
   */
  getPrefix(): string {
    return this.prefix
  }

  /**
   * 设置 Cookie
   * @param {string} key Cookie 名称（不含前缀，前缀会自动添加）
   * @param {string | number | object} value Cookie 值（对象会自动转为 JSON）
   * @param {CookieOptions} options 可选配置
   * @returns {void}
   * @example
   *   cookie.set('username', 'John')
   *   cookie.set('user', { name: 'John', age: 30 })
   *   cookie.set('token', 'abc123', { expires: 7 }) // 7天后过期
   */
  set(key: string, value: string | number | object, options?: CookieOptions): void {
    if (!key) {
      console.warn('Cookie key is required')
      return
    }
    
    const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value)
    const mergedOptions = { ...this.defaultOptions, ...options }
    const fullKey = this.getFullKey(key)
    Cookies.set(fullKey, stringValue, mergedOptions)
  }

  /**
   * 设置 JSON 对象 Cookie（语义更明确）
   * @param {string} key Cookie 名称
   * @param {object} value JSON 对象
   * @param {CookieOptions} options 可选配置
   * @returns {void}
   * @example
   *   cookie.setJSON('user', { name: 'John', age: 30 })
   */
  setJSON(key: string, value: object, options?: CookieOptions): void {
    this.set(key, value, options)
  }

  /**
   * 设置带过期天数的 Cookie（便捷方法）
   * @param {string} key Cookie 名称
   * @param {string | number | object} value Cookie 值
   * @param {number} days 过期天数
   * @returns {void}
   * @example
   *   cookie.setWithExpiry('token', 'abc123', 7) // 7天后过期
   */
  setWithExpiry(key: string, value: string | number | object, days: number): void {
    this.set(key, value, { expires: days })
  }

  /**
   * 设置会话 Cookie（浏览器关闭后失效）
   * @param {string} key Cookie 名称
   * @param {string | number | object} value Cookie 值
   * @returns {void}
   * @example
   *   cookie.setSession('temp_data', 'temporary')
   */
  setSession(key: string, value: string | number | object): void {
    this.set(key, value) // 不设置 expires，默认为会话 cookie
  }

  /**
   * 获取 Cookie
   * @param {string} key Cookie 名称
   * @param {string} defaultValue 默认值
   * @returns {string} Cookie 值或默认值
   * @example
   *   const username = cookie.get('username', 'Guest')
   */
  get(key: string, defaultValue: string = ''): string {
    if (!key) return defaultValue
    const fullKey = this.getFullKey(key)
    return Cookies.get(fullKey) || defaultValue
  }

  /**
   * 获取 Cookie 并解析为 JSON
   * @param {string} key Cookie 名称
   * @param {any} defaultValue 解析失败时的默认值
   * @returns {T | null} 解析后的对象或 null
   * @example
   *   const user = cookie.getJSON<{ name: string }>('user')
   *   const settings = cookie.getJSON('settings', { theme: 'light' })
   */
  getJSON<T = any>(key: string, defaultValue?: T): T | null {
    if (!key) return defaultValue || null
    
    const fullKey = this.getFullKey(key)
    const value = Cookies.get(fullKey)
    if (!value) return defaultValue || null
    
    try {
      return JSON.parse(value) as T
    } catch (error) {
      console.warn(`Failed to parse cookie "${key}" as JSON:`, error)
      return defaultValue || null
    }
  }

  /**
   * 获取数字类型的 Cookie
   * @param {string} key Cookie 名称
   * @param {number} defaultValue 默认值
   * @returns {number} 数字值或默认值
   * @example
   *   const count = cookie.getNumber('visit_count', 0)
   */
  getNumber(key: string, defaultValue: number = 0): number {
    const value = this.get(key)
    if (!value) return defaultValue
    
    const num = Number(value)
    return isNaN(num) ? defaultValue : num
  }

  /**
   * 获取布尔类型的 Cookie
   * @param {string} key Cookie 名称
   * @param {boolean} defaultValue 默认值
   * @returns {boolean} 布尔值
   * @example
   *   const isEnabled = cookie.getBoolean('feature_flag', false)
   */
  getBoolean(key: string, defaultValue: boolean = false): boolean {
    const value = this.get(key)
    if (!value) return defaultValue
    
    return value === 'true' || value === '1'
  }

  /**
   * 删除 Cookie
   * @param {string} key Cookie 名称
   * @param {CookieOptions} options 可选配置（路径、域等需与设置时一致）
   * @returns {void}
   * @example
   *   cookie.remove('username')
   *   cookie.remove('token', { path: '/admin' })
   */
  remove(key: string, options?: CookieOptions): void {
    if (!key) {
      console.warn('Cookie key is required')
      return
    }
    
    const fullKey = this.getFullKey(key)
    const mergedOptions = { ...this.defaultOptions, ...options }
    Cookies.remove(fullKey, mergedOptions)
  }

  /**
   * 批量删除 Cookies
   * @param {string[]} keys Cookie 名称数组
   * @param {CookieOptions} options 可选配置
   * @returns {void}
   * @example
   *   cookie.removeMultiple(['token', 'username', 'session_id'])
   */
  removeMultiple(keys: string[], options?: CookieOptions): void {
    if (!Array.isArray(keys)) return
    keys.forEach(key => this.remove(key, options))
  }

  /**
   * 清除所有 Cookies（如果设置了前缀，仅清除带前缀的cookies）
   * ⚠️ 注意：只能清除当前路径和域下的 cookies
   * @returns {void}
   * @example
   *   cookie.clear() // 清除当前前缀下的所有cookies
   */
  clear(): void {
    const allCookies = this.getAll()
    Object.keys(allCookies).forEach(key => this.remove(key))
  }

  /**
   * 根据指定前缀清除 Cookies
   * @param {string} prefix 要清除的前缀
   * @param {CookieOptions} options 可选配置
   * @returns {number} 清除的数量
   * @example
   *   // 清除开发环境的cookies
   *   cookie.clearByPrefix('dev_')
   *   // 清除测试环境的cookies
   *   cookie.clearByPrefix('test_')
   */
  clearByPrefix(prefix: string, options?: CookieOptions): number {
    if (!prefix) return 0
    
    const allCookies = Cookies.get()
    const mergedOptions = { ...this.defaultOptions, ...options }
    let count = 0
    
    Object.keys(allCookies).forEach(fullKey => {
      if (fullKey.startsWith(prefix)) {
        Cookies.remove(fullKey, mergedOptions)
        count++
      }
    })
    
    return count
  }

  /**
   * 检查 Cookie 是否存在
   * @param {string} key Cookie 名称
   * @returns {boolean} 是否存在
   * @example
   *   if (cookie.has('auth_token')) {
   *     // 已登录
   *   }
   */
  has(key: string): boolean {
    if (!key) return false
    const fullKey = this.getFullKey(key)
    return Cookies.get(fullKey) !== undefined
  }

  /**
   * 获取所有 Cookies（如果设置了前缀，仅返回带前缀的cookies，且key已移除前缀）
   * @returns {Record<string, string>} Cookie 的键值对（不含前缀）
   * @example
   *   cookie.setPrefix('app_')
   *   // 浏览器中: app_username=John, app_theme=dark, other_cookie=xxx
   *   const allCookies = cookie.getAll()
   *   console.log(allCookies) // { username: 'John', theme: 'dark' }
   */
  getAll(): Record<string, string> {
    const allCookies = Cookies.get()
    
    // 如果没有前缀，返回所有cookies
    if (!this.prefix) {
      return allCookies
    }
    
    // 过滤出带前缀的cookies，并移除前缀
    const result: Record<string, string> = {}
    Object.keys(allCookies).forEach(fullKey => {
      if (fullKey.startsWith(this.prefix)) {
        const key = this.removePrefix(fullKey)
        result[key] = allCookies[fullKey]
      }
    })
    
    return result
  }

  /**
   * 获取所有 Cookie 的键（不含前缀）
   * @returns {string[]} Cookie 名称数组
   * @example
   *   const keys = cookie.getKeys()
   *   console.log(keys) // ['username', 'theme', 'token']
   */
  getKeys(): string[] {
    return Object.keys(this.getAll())
  }

  /**
   * 获取 Cookies 数量
   * @returns {number} Cookie 数量
   * @example
   *   const count = cookie.count()
   */
  count(): number {
    return this.getKeys().length
  }

  /**
   * 更新 Cookie 值（保持原有配置）
   * @param {string} key Cookie 名称
   * @param {string | number | object} value 新值
   * @returns {boolean} 是否更新成功
   * @example
   *   cookie.update('count', 5)
   */
  update(key: string, value: string | number | object): boolean {
    if (!this.has(key)) {
      console.warn(`Cookie "${key}" does not exist`)
      return false
    }
    
    this.set(key, value)
    return true
  }

  /**
   * 增加数字类型 Cookie 的值
   * @param {string} key Cookie 名称
   * @param {number} increment 增量，默认为 1
   * @param {CookieOptions} options 可选配置
   * @returns {number} 新值
   * @example
   *   cookie.increment('visit_count') // 每次访问 +1
   *   cookie.increment('score', 10) // 增加 10 分
   */
  increment(key: string, increment: number = 1, options?: CookieOptions): number {
    const currentValue = this.getNumber(key, 0)
    const newValue = currentValue + increment
    this.set(key, newValue, options)
    return newValue
  }

  /**
   * 减少数字类型 Cookie 的值
   * @param {string} key Cookie 名称
   * @param {decrement} decrement 减量，默认为 1
   * @param {CookieOptions} options 可选配置
   * @returns {number} 新值
   * @example
   *   cookie.decrement('lives') // 生命值 -1
   */
  decrement(key: string, decrement: number = 1, options?: CookieOptions): number {
    return this.increment(key, -decrement, options)
  }

  /**
   * 设置默认配置
   * @param {CookieOptions} options 默认配置
   * @returns {void}
   * @example
   *   cookie.setDefaults({ path: '/', secure: true })
   */
  setDefaults(options: CookieOptions): void {
    this.defaultOptions = { ...this.defaultOptions, ...options }
  }

  /**
   * 获取默认配置
   * @returns {CookieOptions} 默认配置
   */
  getDefaults(): CookieOptions {
    return { ...this.defaultOptions }
  }
}

// 创建单例实例
const cookieInstance = new Cookie()

// 根据项目名称自动设置前缀
// 可以从环境变量中读取，建议格式: projectName_env_
// 例如: batchTransfer_dev_ 或 batchTransfer_prod_
const projectName = import.meta.env.VITE_PROJECT_NAME || 'app'
const env = import.meta.env.MODE || 'development'
const autoPrefix = `${projectName}_${env}_`

// 自动设置前缀（可以通过 setPrefix 覆盖）
cookieInstance.setPrefix(autoPrefix)

// 导出单例
export default cookieInstance

// 也可以直接导出 js-cookie（兼容旧代码）
export { Cookies }

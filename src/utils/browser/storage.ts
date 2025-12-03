/**
 * 浏览器存储工具（localStorage / sessionStorage）
 * 迁移自: storage/index.ts
 * @module utils/browser/storage
 */

/**
 * 存储数据结构
 */
interface StorageData<T = any> {
  data: T
  expire: number | null
}

/**
 * @description 创建存储实例（支持过期时间）
 * @param {object} options 配置选项
 * @param {number | null} options.expire 默认过期时间（秒），null表示永不过期
 * @returns {object} 存储操作对象
 * @example
 *   const storage = createStorage({ expire: 3600 }) // 1小时过期
 *   storage.set('user', { name: 'John' })
 *   const user = storage.get('user')
 */
export function createStorage(options?: { expire?: number | null }) {
  const DEFAULT_CACHE_TIME = 60 * 60 * 24 * 7 // 7天

  const { expire } = Object.assign({ expire: DEFAULT_CACHE_TIME }, options)

  /**
   * 设置存储
   */
  function set<T = any>(key: string, data: T, customExpire?: number): void {
    if (!key) {
      console.warn('Storage key is required')
      return
    }

    const storageData: StorageData<T> = {
      data,
      expire: (customExpire !== undefined ? customExpire : expire) !== null
        ? new Date().getTime() + (customExpire !== undefined ? customExpire : expire)! * 1000
        : null,
    }

    const json = JSON.stringify(storageData)
    window.localStorage.setItem(key, json)
  }

  /**
   * 获取存储
   */
  function get<T = any>(key: string, defaultValue?: T): T | null {
    if (!key) return defaultValue || null

    const json = window.localStorage.getItem(key)
    if (!json) return defaultValue || null

    try {
      const storageData: StorageData<T> = JSON.parse(json)
      const { data, expire } = storageData

      // 检查是否过期
      if (expire === null || expire >= Date.now()) {
        return data
      }

      // 已过期，删除并返回默认值
      remove(key)
      return defaultValue || null
    } catch (error) {
      console.warn(`Failed to parse storage data for key "${key}":`, error)
      remove(key)
      return defaultValue || null
    }
  }

  /**
   * 删除存储
   */
  function remove(key: string): void {
    if (!key) return
    window.localStorage.removeItem(key)
  }

  /**
   * 清空所有存储
   */
  function clear(): void {
    window.localStorage.clear()
  }

  /**
   * 检查键是否存在
   */
  function has(key: string): boolean {
    if (!key) return false
    return window.localStorage.getItem(key) !== null
  }

  /**
   * 获取所有键
   */
  function keys(): string[] {
    return Object.keys(window.localStorage)
  }

  return { set, get, remove, clear, has, keys }
}

/**
 * @description 创建 SessionStorage 实例
 * @param {object} options 配置选项
 * @returns {object} 存储操作对象
 */
export function createSessionStorage(options?: { expire?: number | null }) {
  const DEFAULT_CACHE_TIME = 60 * 60 * 24 * 7

  const { expire } = Object.assign({ expire: DEFAULT_CACHE_TIME }, options)

  function set<T = any>(key: string, data: T, customExpire?: number): void {
    if (!key) return

    const storageData: StorageData<T> = {
      data,
      expire: (customExpire !== undefined ? customExpire : expire) !== null
        ? new Date().getTime() + (customExpire !== undefined ? customExpire : expire)! * 1000
        : null,
    }

    window.sessionStorage.setItem(key, JSON.stringify(storageData))
  }

  function get<T = any>(key: string, defaultValue?: T): T | null {
    if (!key) return defaultValue || null

    const json = window.sessionStorage.getItem(key)
    if (!json) return defaultValue || null

    try {
      const storageData: StorageData<T> = JSON.parse(json)
      const { data, expire } = storageData

      if (expire === null || expire >= Date.now()) {
        return data
      }

      remove(key)
      return defaultValue || null
    } catch (error) {
      remove(key)
      return defaultValue || null
    }
  }

  function remove(key: string): void {
    if (!key) return
    window.sessionStorage.removeItem(key)
  }

  function clear(): void {
    window.sessionStorage.clear()
  }

  function has(key: string): boolean {
    if (!key) return false
    return window.sessionStorage.getItem(key) !== null
  }

  function keys(): string[] {
    return Object.keys(window.sessionStorage)
  }

  return { set, get, remove, clear, has, keys }
}

// 默认实例
export const ls = createStorage()                    // localStorage（7天过期）
export const ss = createSessionStorage({ expire: null })  // sessionStorage（无过期）

// 导出类型
export type { StorageData }


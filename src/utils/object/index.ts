/**
 * 对象/数组工具集合
 * 合并自: objTools/index.ts, validate/objectUtils.ts
 * @module utils/object
 */

// ============== 数组操作（导出） ==============
export * from './array'

// ============== 对象操作 ==============

/**
 * @description 深拷贝对象
 * @param {T} obj 要拷贝的对象
 * @returns {T} 深拷贝后的新对象
 * @example
 *   const obj = { a: 1, b: { c: 2 } }
 *   const cloned = deepClone(obj)
 *   cloned.b.c = 3
 *   console.log(obj.b.c) // => 2 (原对象不受影响)
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj
  if (obj instanceof Date) return new Date(obj.getTime()) as any
  if (obj instanceof Array) return obj.map(item => deepClone(item)) as any
  if (obj instanceof RegExp) return new RegExp(obj.source, obj.flags) as any
  
  const clonedObj = {} as T
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      clonedObj[key] = deepClone(obj[key])
    }
  }
  
  return clonedObj
}

/**
 * @description 深度合并多个对象
 * @param {Partial<T>[]} objects 要合并的对象数组
 * @returns {T} 合并后的对象
 * @example
 *   const obj1 = { a: 1, b: { c: 2 } }
 *   const obj2 = { b: { d: 3 }, e: 4 }
 *   deepMerge(obj1, obj2) // => { a: 1, b: { c: 2, d: 3 }, e: 4 }
 */
export function deepMerge<T extends Record<string, any>>(...objects: Partial<T>[]): T {
  const result = {} as T
  
  objects.forEach(obj => {
    if (!obj || typeof obj !== 'object') return
    
    Object.keys(obj).forEach(key => {
      const value = obj[key]
      
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        result[key as keyof T] = deepMerge(result[key as keyof T] || {}, value) as any
      } else {
        result[key as keyof T] = value as any
      }
    })
  })
  
  return result
}

/**
 * @description 判断两个对象是否深度相等
 * @param {any} obj1 第一个对象
 * @param {any} obj2 第二个对象
 * @returns {boolean} 是否相等
 * @example
 *   isEqual({ a: 1, b: { c: 2 } }, { a: 1, b: { c: 2 } }) // => true
 *   isEqual({ a: 1 }, { a: 2 }) // => false
 */
export function isEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) return true
  
  if (obj1 === null || obj2 === null || typeof obj1 !== 'object' || typeof obj2 !== 'object') {
    return false
  }
  
  const keys1 = Object.keys(obj1)
  const keys2 = Object.keys(obj2)
  
  if (keys1.length !== keys2.length) return false
  
  return keys1.every(key => isEqual(obj1[key], obj2[key]))
}

/**
 * @description 排除对象指定的属性
 * @param {T} obj 源对象
 * @param {K[]} keys 要排除的键数组
 * @returns {Omit<T, K>} 排除指定属性后的新对象
 * @example
 *   const obj = { name: 'John', age: 30, city: 'Beijing', phone: '123' }
 *   omit(obj, ['age', 'phone']) // => { name: 'John', city: 'Beijing' }
 */
export function omit<T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> {
  if (!obj || typeof obj !== 'object') return {} as Omit<T, K>
  
  const result = { ...obj }
  keys.forEach(key => {
    delete result[key]
  })
  
  return result
}

/**
 * @description 根据key数组提取对象的指定属性
 * @param {T} obj 源对象
 * @param {(keyof T)[]} keys 需要提取的键数组
 * @returns {Partial<T>} 包含指定键的新对象
 * @example
 *   const obj = { name: 'John', age: 30, city: 'Beijing', phone: '123' }
 *   pick(obj, ['name', 'age']) // => { name: 'John', age: 30 }
 */
export function pick<T extends Record<string, any>>(
  obj: T,
  keys: (keyof T)[]
): Partial<T> {
  if (!obj || !Array.isArray(keys)) return {}
  
  const result: Partial<T> = {}
  keys.forEach(key => {
    if (key in obj) {
      result[key] = obj[key]
    }
  })
  
  return result
}

/**
 * @description 反转对象的键值对
 * @param {T} obj 源对象
 * @returns {Record<string, string>} 键值反转后的对象
 * @example
 *   const obj = { a: '1', b: '2', c: '3' }
 *   invertObject(obj) // => { '1': 'a', '2': 'b', '3': 'c' }
 */
export function invertObject<T extends Record<string, string | number>>(
  obj: T
): Record<string, string> {
  if (!obj || typeof obj !== 'object') return {}
  
  const inverted: Record<string, string> = {}
  Object.keys(obj).forEach(key => {
    inverted[String(obj[key])] = key
  })
  
  return inverted
}

/**
 * @description 根据路径获取对象的值
 * @param {any} obj 源对象
 * @param {string} path 属性路径，支持点号和数组索引，如 'a.b.c' 或 'a[0].b'
 * @param {T} defaultValue 默认值
 * @returns {T} 获取到的值或默认值
 * @example
 *   const obj = { a: { b: { c: 123 } } }
 *   getValueByPath(obj, 'a.b.c') // => 123
 *   getValueByPath(obj, 'a.b.d', 'default') // => 'default'
 */
export function getValueByPath<T = any>(
  obj: any,
  path: string,
  defaultValue?: T
): T {
  if (!obj || typeof obj !== 'object' || !path) return defaultValue as T
  
  const keys = path.replace(/\[(\w+)\]/g, '.$1').split('.').filter(Boolean)
  let result = obj
  
  for (const key of keys) {
    if (result === null || result === undefined) return defaultValue as T
    result = result[key]
  }
  
  return result !== undefined ? result : defaultValue as T
}

/**
 * @description 根据路径设置对象的值
 * @param {T} obj 目标对象
 * @param {string} path 属性路径，支持点号，如 'a.b.c'
 * @param {any} value 要设置的值
 * @returns {T} 修改后的对象
 * @example
 *   const obj = { a: { b: {} } }
 *   setValueByPath(obj, 'a.b.c', 123)
 *   console.log(obj.a.b.c) // => 123
 */
export function setValueByPath<T extends Record<string, any>>(
  obj: T,
  path: string,
  value: any
): T {
  if (!obj || typeof obj !== 'object' || !path) return obj
  
  const keys = path.split('.')
  let current: any = obj
  
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i]
    if (!current[key] || typeof current[key] !== 'object') {
      current[key] = {}
    }
    current = current[key]
  }
  
  current[keys[keys.length - 1]] = value
  return obj
}

/**
 * @description 过滤对象，保留满足条件的属性
 * @param {T} obj 源对象
 * @param {Function} predicate 判断函数，接收 (value, key) 返回 boolean
 * @returns {Record<string, any>} 过滤后的新对象
 * @example
 *   const obj = { a: 1, b: 2, c: 3, d: 4 }
 *   filterObject(obj, (value) => value > 2) // => { c: 3, d: 4 }
 */
export function filterObject<T extends Record<string, any>>(
  obj: T,
  predicate: (value: T[keyof T], key: string) => boolean
): Record<string, any> {
  if (!obj || typeof obj !== 'object') return {}
  
  const result: Record<string, any> = {}
  
  Object.keys(obj).forEach((key: string) => {
    if (predicate(obj[key], key)) {
      result[key] = obj[key]
    }
  })
  
  return result
}

/**
 * @description 映射对象的值
 * @param {T} obj 源对象
 * @param {Function} mapper 映射函数，接收 (value, key) 返回新值
 * @returns {Record<keyof T, R>} 映射后的新对象
 * @example
 *   const obj = { a: 1, b: 2, c: 3 }
 *   mapObject(obj, (value) => value * 2) // => { a: 2, b: 4, c: 6 }
 */
export function mapObject<T extends Record<string, any>, R>(
  obj: T,
  mapper: (value: T[keyof T], key: keyof T) => R
): Record<keyof T, R> {
  if (!obj || typeof obj !== 'object') return {} as Record<keyof T, R>
  
  const result = {} as Record<keyof T, R>
  
  (Object.keys(obj) as Array<keyof T>).forEach(key => {
    result[key] = mapper(obj[key], key)
  })
  
  return result
}

/**
 * @description 对象扁平化
 * @param {Record<string, any>} obj 要扁平化的对象
 * @param {string} prefix 键前缀
 * @returns {Record<string, any>} 扁平化后的对象
 * @example
 *   const obj = { a: { b: { c: 1 } }, d: 2 }
 *   flattenObject(obj) // => { 'a.b.c': 1, 'd': 2 }
 */
export function flattenObject(
  obj: Record<string, any>,
  prefix: string = ''
): Record<string, any> {
  if (!obj || typeof obj !== 'object') return {}
  
  const result: Record<string, any> = {}
  
  Object.keys(obj).forEach(key => {
    const value = obj[key]
    const newKey = prefix ? `${prefix}.${key}` : key
    
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, newKey))
    } else {
      result[newKey] = value
    }
  })
  
  return result
}

/**
 * @description 对象反扁平化
 * @param {Record<string, any>} obj 扁平化的对象
 * @returns {Record<string, any>} 嵌套对象
 * @example
 *   const obj = { 'a.b.c': 1, 'd': 2 }
 *   unflattenObject(obj) // => { a: { b: { c: 1 } }, d: 2 }
 */
export function unflattenObject(obj: Record<string, any>): Record<string, any> {
  if (!obj || typeof obj !== 'object') return {}
  
  const result: Record<string, any> = {}
  
  Object.keys(obj).forEach(key => {
    setValueByPath(result, key, obj[key])
  })
  
  return result
}

/**
 * @description 判断对象是否为空
 * @param {any} obj 要检查的对象
 * @returns {boolean} 是否为空对象
 * @example
 *   isEmptyObject({}) // => true
 *   isEmptyObject({ a: 1 }) // => false
 */
export function isEmptyObject(obj: any): boolean {
  if (!obj || typeof obj !== 'object') return true
  return Object.keys(obj).length === 0
}

/**
 * @description 清除对象中的空值属性
 * @param {T} obj 源对象
 * @returns {Partial<T>} 清除空值后的对象
 * @example
 *   const obj = { name: 'John', age: null, city: '', phone: undefined }
 *   removeNullish(obj) // => { name: 'John' }
 */
export function removeNullish<T extends Record<string, any>>(obj: T): Partial<T> {
  if (!obj || typeof obj !== 'object') return {}
  
  Object.keys(obj).forEach(key => {
    const value = obj[key]
    if (value === '' || value === undefined || value === null || value === 'null') {
      delete obj[key]
    }
  })
  
  return obj
}

// ============== 数组对象操作 ==============

/**
 * @description 对象数组排序
 * @param {T[]} objArr 对象数组
 * @param {keyof T} attribute 排序属性
 * @param {boolean} ascending 是否升序，默认 true
 * @returns {T[]} 排序后的数组
 * @example
 *   const arr = [{ age: 30 }, { age: 20 }, { age: 25 }]
 *   sortObjectArray(arr, 'age', true)  // => [{ age: 20 }, { age: 25 }, { age: 30 }]
 */
export function sortObjectArray<T extends Record<string, any>>(
  objArr: T[],
  attribute: keyof T,
  ascending: boolean = true
): T[] {
  if (!Array.isArray(objArr) || objArr.length === 0) return objArr
  
  return objArr.sort((a, b) => {
    const val1 = a[attribute]
    const val2 = b[attribute]
    
    if (val1 < val2) return ascending ? -1 : 1
    if (val1 > val2) return ascending ? 1 : -1
    return 0
  })
}

/**
 * @description 对象数组转枚举
 * @param {T[]} objArr 对象数组
 * @param {keyof T} keyField 作为枚举键的字段
 * @param {keyof T} valueField 作为枚举值的字段
 * @returns {Record<string, any>} 枚举对象
 * @example
 *   const arr = [{ name: '充值', type: 1 }, { name: '兑换', type: 2 }]
 *   arrayToEnum(arr, 'type', 'name') // => { 1: '充值', 2: '兑换' }
 */
export function arrayToEnum<T extends Record<string, any>>(
  objArr: T[],
  keyField: keyof T,
  valueField: keyof T
): Record<string, any> {
  if (!Array.isArray(objArr)) return {}
  
  const enumObj: Record<string, any> = {}
  objArr.forEach(item => {
    if (item[keyField] !== undefined && item[valueField] !== undefined) {
      enumObj[item[keyField]] = item[valueField]
    }
  })
  
  return enumObj
}

/**
 * @description 枚举对象转数组
 * @param {T} enumObj 枚举对象
 * @param {string} keyName 键字段名
 * @param {string} valueName 值字段名
 * @returns {Record<string, any>[]} 对象数组
 * @example
 *   const enumObj = { 0: "全部", 1: "充值", 11: "直推奖励" }
 *   enumToArray(enumObj, 'id', 'name')
 *   // => [{ id: '0', name: '全部' }, { id: '1', name: '充值' }, ...]
 */
export function enumToArray<T extends Record<string, any>>(
  enumObj: T,
  keyName: string,
  valueName: string
): Record<string, any>[] {
  if (!enumObj || typeof enumObj !== 'object') return []
  
  return Object.keys(enumObj).map(key => ({
    [keyName]: key,
    [valueName]: enumObj[key]
  }))
}

/**
 * @description 对象数组去重
 * @param {T[]} arr 对象数组
 * @param {keyof T} uniqueKey 唯一键
 * @returns {T[]} 去重后的数组
 * @example
 *   const arr = [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }, { id: 1, name: 'John2' }]
 *   uniqueByKey(arr, 'id') // => [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }]
 */
export function uniqueByKey<T extends Record<string, any>>(
  arr: T[],
  uniqueKey: keyof T
): T[] {
  if (!Array.isArray(arr) || arr.length === 0) return []
  
  const map = new Map<any, T>()
  arr.forEach(item => {
    const key = item[uniqueKey]
    if (!map.has(key)) {
      map.set(key, item)
    }
  })
  
  return Array.from(map.values())
}

/**
 * @description 提取对象数组中指定字段的值
 * @param {T[]} objArr 对象数组
 * @param {keyof T} key 字段名
 * @returns {any[]} 值数组
 * @example
 *   const arr = [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }]
 *   pluckValues(arr, 'name') // => ['John', 'Jane']
 */
export function pluckValues<T extends Record<string, any>>(
  objArr: T[],
  key: keyof T
): any[] {
  if (!Array.isArray(objArr)) return []
  
  return objArr.map(item => item[key]).filter(val => val !== undefined)
}

// ============== 其他工具 ==============

/**
 * @description HEX 转 RGB
 * @param {string} hex HEX 颜色值
 * @param {number} opacity 不透明度 (0-1)
 * @returns {string | null} RGB/RGBA 颜色值
 * @example
 *   hexToRgb('#FF5733', 0.5)   // => 'rgba(255,87,51,0.5)'
 *   hexToRgb('FF5733')         // => 'rgb(255,87,51)'
 */
export function hexToRgb(hex: string, opacity?: number): string | null {
  const pattern = /^(#?)[a-fA-F0-9]{6}$/
  
  if (!pattern.test(hex)) return ''
  
  const cleanHex = hex.replace(/#/, '')
  const rgbArr: number[] = []
  
  for (let i = 0; i < 3; i++) {
    const hexPart = cleanHex.substring(i * 2, i * 2 + 2)
    const num = parseInt(hexPart, 16)
    rgbArr.push(num)
  }
  
  const rgbStr = rgbArr.join(',')
  
  if (typeof opacity === 'number') {
    return `rgba(${rgbStr},${opacity})`
  }
  
  return `rgb(${rgbStr})`
}


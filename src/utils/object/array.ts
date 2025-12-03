/**
 * 数组操作工具集合
 * @module utils/object/array
 */

/**
 * @description 数组去重
 * @param {T[]} arr 原数组
 * @returns {T[]} 去重后的数组
 * @example
 *   unique([1, 2, 2, 3, 3, 4])  // => [1, 2, 3, 4]
 *   unique(['a', 'b', 'a', 'c'])  // => ['a', 'b', 'c']
 */
export function unique<T>(arr: T[]): T[] {
  if (!Array.isArray(arr)) return []
  return Array.from(new Set(arr))
}

/**
 * @description 数组对象去重（根据指定属性）
 * @param {T[]} arr 对象数组
 * @param {keyof T} key 去重依据的属性
 * @returns {T[]} 去重后的数组
 * @example
 *   const arr = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }, { id: 1, name: 'C' }]
 *   uniqueBy(arr, 'id')  // => [{ id: 1, name: 'A' }, { id: 2, name: 'B' }]
 */
export function uniqueBy<T extends Record<string, any>>(arr: T[], key: keyof T): T[] {
  if (!Array.isArray(arr) || arr.length === 0) return []
  
  const map = new Map<any, T>()
  arr.forEach(item => {
    const keyValue = item[key]
    if (!map.has(keyValue)) {
      map.set(keyValue, item)
    }
  })
  
  return Array.from(map.values())
}

/**
 * @description 数组分块
 * @param {T[]} arr 原数组
 * @param {number} size 每块的大小
 * @returns {T[][]} 分块后的二维数组
 * @example
 *   chunk([1, 2, 3, 4, 5], 2)  // => [[1, 2], [3, 4], [5]]
 */
export function chunk<T>(arr: T[], size: number): T[][] {
  if (!Array.isArray(arr) || size <= 0) return []
  
  const result: T[][] = []
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size))
  }
  
  return result
}

/**
 * @description 数组扁平化
 * @param {any[]} arr 嵌套数组
 * @param {number} depth 扁平化深度，默认1
 * @returns {any[]} 扁平化后的数组
 * @example
 *   flatten([1, [2, [3, 4]]])        // => [1, 2, [3, 4]]
 *   flatten([1, [2, [3, 4]]], 2)     // => [1, 2, 3, 4]
 *   flatten([1, [2, [3, 4]]], Infinity)  // => [1, 2, 3, 4]
 */
export function flatten(arr: any[], depth: number = 1): any[] {
  if (!Array.isArray(arr)) return []
  
  if (depth <= 0) return arr.slice()
  
  return arr.reduce((acc, val) => {
    return acc.concat(Array.isArray(val) ? flatten(val, depth - 1) : val)
  }, [])
}

/**
 * @description 数组差集（A中有但B中没有的元素）
 * @param {T[]} arr1 数组A
 * @param {T[]} arr2 数组B
 * @returns {T[]} 差集数组
 * @example
 *   difference([1, 2, 3], [2, 3, 4])  // => [1]
 */
export function difference<T>(arr1: T[], arr2: T[]): T[] {
  if (!Array.isArray(arr1)) return []
  if (!Array.isArray(arr2)) return arr1
  
  const set2 = new Set(arr2)
  return arr1.filter(item => !set2.has(item))
}

/**
 * @description 数组交集（A和B共有的元素）
 * @param {T[]} arr1 数组A
 * @param {T[]} arr2 数组B
 * @returns {T[]} 交集数组
 * @example
 *   intersection([1, 2, 3], [2, 3, 4])  // => [2, 3]
 */
export function intersection<T>(arr1: T[], arr2: T[]): T[] {
  if (!Array.isArray(arr1) || !Array.isArray(arr2)) return []
  
  const set2 = new Set(arr2)
  return arr1.filter(item => set2.has(item))
}

/**
 * @description 数组并集（A和B的所有不重复元素）
 * @param {T[]} arr1 数组A
 * @param {T[]} arr2 数组B
 * @returns {T[]} 并集数组
 * @example
 *   union([1, 2, 3], [2, 3, 4])  // => [1, 2, 3, 4]
 */
export function union<T>(arr1: T[], arr2: T[]): T[] {
  if (!Array.isArray(arr1) && !Array.isArray(arr2)) return []
  if (!Array.isArray(arr1)) return unique(arr2)
  if (!Array.isArray(arr2)) return unique(arr1)
  
  return unique([...arr1, ...arr2])
}

/**
 * @description 数组排序（不改变原数组）
 * @param {T[]} arr 原数组
 * @param {(a: T, b: T) => number} compareFn 比较函数
 * @returns {T[]} 排序后的新数组
 * @example
 *   sort([3, 1, 2], (a, b) => a - b)  // => [1, 2, 3]
 */
export function sort<T>(arr: T[], compareFn?: (a: T, b: T) => number): T[] {
  if (!Array.isArray(arr)) return []
  return [...arr].sort(compareFn)
}

/**
 * @description 数组乱序（洗牌）
 * @param {T[]} arr 原数组
 * @returns {T[]} 乱序后的新数组
 * @example
 *   shuffle([1, 2, 3, 4, 5])  // => [3, 1, 5, 2, 4]
 */
export function shuffle<T>(arr: T[]): T[] {
  if (!Array.isArray(arr)) return []
  
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]]
  }
  
  return result
}

/**
 * @description 随机抽取数组元素
 * @param {T[]} arr 原数组
 * @param {number} count 抽取数量，默认1
 * @returns {T | T[]} 抽取的元素（单个或数组）
 * @example
 *   sample([1, 2, 3, 4, 5])     // => 3
 *   sample([1, 2, 3, 4, 5], 3)  // => [2, 4, 1]
 */
export function sample<T>(arr: T[], count?: number): T | T[] {
  if (!Array.isArray(arr) || arr.length === 0) {
    return count !== undefined ? [] : undefined as any
  }
  
  if (count === undefined) {
    return arr[Math.floor(Math.random() * arr.length)]
  }
  
  const shuffled = shuffle(arr)
  return shuffled.slice(0, Math.min(count, arr.length))
}

/**
 * @description 数组分组
 * @param {T[]} arr 原数组
 * @param {(item: T) => K} fn 分组函数
 * @returns {Record<K, T[]>} 分组后的对象
 * @example
 *   const arr = [
 *     { type: 'fruit', name: 'apple' },
 *     { type: 'fruit', name: 'banana' },
 *     { type: 'vegetable', name: 'carrot' }
 *   ]
 *   groupBy(arr, item => item.type)
 *   // => { fruit: [{...}, {...}], vegetable: [{...}] }
 */
export function groupBy<T, K extends string | number>(
  arr: T[],
  fn: (item: T) => K
): Record<K, T[]> {
  if (!Array.isArray(arr)) return {} as Record<K, T[]>
  
  return arr.reduce((groups, item) => {
    const key = fn(item)
    if (!groups[key]) {
      groups[key] = []
    }
    groups[key].push(item)
    return groups
  }, {} as Record<K, T[]>)
}

/**
 * @description 数组求和
 * @param {number[]} arr 数字数组
 * @returns {number} 总和
 * @example
 *   sum([1, 2, 3, 4, 5])  // => 15
 */
export function sum(arr: number[]): number {
  if (!Array.isArray(arr)) return 0
  return arr.reduce((total, num) => total + (Number(num) || 0), 0)
}

/**
 * @description 数组求平均值
 * @param {number[]} arr 数字数组
 * @returns {number} 平均值
 * @example
 *   average([1, 2, 3, 4, 5])  // => 3
 */
export function average(arr: number[]): number {
  if (!Array.isArray(arr) || arr.length === 0) return 0
  return sum(arr) / arr.length
}

/**
 * @description 获取数组最大值
 * @param {number[]} arr 数字数组
 * @returns {number} 最大值
 * @example
 *   max([1, 5, 3, 9, 2])  // => 9
 */
export function max(arr: number[]): number {
  if (!Array.isArray(arr) || arr.length === 0) return -Infinity
  return Math.max(...arr)
}

/**
 * @description 获取数组最小值
 * @param {number[]} arr 数字数组
 * @returns {number} 最小值
 * @example
 *   min([1, 5, 3, 9, 2])  // => 1
 */
export function min(arr: number[]): number {
  if (!Array.isArray(arr) || arr.length === 0) return Infinity
  return Math.min(...arr)
}

/**
 * @description 数组范围切片
 * @param {T[]} arr 原数组
 * @param {number} start 开始索引
 * @param {number} end 结束索引（不包含）
 * @returns {T[]} 切片数组
 * @example
 *   range([1, 2, 3, 4, 5], 1, 3)  // => [2, 3]
 */
export function range<T>(arr: T[], start: number, end?: number): T[] {
  if (!Array.isArray(arr)) return []
  return arr.slice(start, end)
}

/**
 * @description 创建数字序列数组
 * @param {number} start 起始值
 * @param {number} end 结束值（不包含）
 * @param {number} step 步长，默认1
 * @returns {number[]} 数字序列
 * @example
 *   sequence(1, 5)       // => [1, 2, 3, 4]
 *   sequence(0, 10, 2)   // => [0, 2, 4, 6, 8]
 *   sequence(5, 1, -1)   // => [5, 4, 3, 2]
 */
export function sequence(start: number, end: number, step: number = 1): number[] {
  if (step === 0) return []
  
  const result: number[] = []
  
  if (step > 0) {
    for (let i = start; i < end; i += step) {
      result.push(i)
    }
  } else {
    for (let i = start; i > end; i += step) {
      result.push(i)
    }
  }
  
  return result
}

/**
 * @description 数组分页
 * @param {T[]} arr 原数组
 * @param {number} page 页码（从1开始）
 * @param {number} pageSize 每页大小
 * @returns {T[]} 当前页的数据
 * @example
 *   const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
 *   paginate(data, 1, 3)  // => [1, 2, 3]
 *   paginate(data, 2, 3)  // => [4, 5, 6]
 */
export function paginate<T>(arr: T[], page: number, pageSize: number): T[] {
  if (!Array.isArray(arr) || page < 1 || pageSize < 1) return []
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  
  return arr.slice(start, end)
}

/**
 * @description 数组分页信息
 * @param {number} total 总数
 * @param {number} page 当前页
 * @param {number} pageSize 每页大小
 * @returns {object} 分页信息
 * @example
 *   getPaginationInfo(100, 2, 10)
 *   // => { total: 100, page: 2, pageSize: 10, totalPages: 10, hasNext: true, hasPrev: true }
 */
export function getPaginationInfo(total: number, page: number, pageSize: number) {
  const totalPages = Math.ceil(total / pageSize)
  
  return {
    total,
    page,
    pageSize,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
    start: (page - 1) * pageSize + 1,
    end: Math.min(page * pageSize, total)
  }
}

/**
 * @description 移除数组中的假值（false、null、0、""、undefined、NaN）
 * @param {any[]} arr 原数组
 * @returns {any[]} 过滤后的数组
 * @example
 *   compact([0, 1, false, 2, '', 3, null, undefined, NaN])
 *   // => [1, 2, 3]
 */
export function compact(arr: any[]): any[] {
  if (!Array.isArray(arr)) return []
  return arr.filter(Boolean)
}

/**
 * @description 移除数组中的指定值
 * @param {T[]} arr 原数组
 * @param {T[]} values 要移除的值
 * @returns {T[]} 过滤后的数组
 * @example
 *   remove([1, 2, 3, 4, 5], [2, 4])  // => [1, 3, 5]
 */
export function remove<T>(arr: T[], ...values: T[]): T[] {
  if (!Array.isArray(arr)) return []
  
  const valueSet = new Set(values)
  return arr.filter(item => !valueSet.has(item))
}

/**
 * @description 数组对象排序
 * @param {T[]} arr 对象数组
 * @param {keyof T} key 排序属性
 * @param {boolean} ascending 是否升序，默认true
 * @returns {T[]} 排序后的新数组
 * @example
 *   const arr = [{ age: 30 }, { age: 20 }, { age: 25 }]
 *   sortBy(arr, 'age')         // => [{ age: 20 }, { age: 25 }, { age: 30 }]
 *   sortBy(arr, 'age', false)  // => [{ age: 30 }, { age: 25 }, { age: 20 }]
 */
export function sortBy<T extends Record<string, any>>(
  arr: T[],
  key: keyof T,
  ascending: boolean = true
): T[] {
  if (!Array.isArray(arr) || arr.length === 0) return []
  
  return [...arr].sort((a, b) => {
    const val1 = a[key]
    const val2 = b[key]
    
    if (val1 < val2) return ascending ? -1 : 1
    if (val1 > val2) return ascending ? 1 : -1
    return 0
  })
}

/**
 * @description 提取数组对象的指定字段
 * @param {T[]} arr 对象数组
 * @param {keyof T} key 字段名
 * @returns {any[]} 字段值数组
 * @example
 *   const users = [{ name: 'John', age: 30 }, { name: 'Jane', age: 25 }]
 *   pluck(users, 'name')  // => ['John', 'Jane']
 */
export function pluck<T extends Record<string, any>>(arr: T[], key: keyof T): any[] {
  if (!Array.isArray(arr)) return []
  return arr.map(item => item[key]).filter(val => val !== undefined)
}

/**
 * @description 数组转对象（以指定字段为key）
 * @param {T[]} arr 对象数组
 * @param {keyof T} key 作为键的字段
 * @returns {Record<string, T>} 对象
 * @example
 *   const users = [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }]
 *   toObject(users, 'id')
 *   // => { 1: { id: 1, name: 'John' }, 2: { id: 2, name: 'Jane' } }
 */
export function toObject<T extends Record<string, any>>(
  arr: T[],
  key: keyof T
): Record<string, T> {
  if (!Array.isArray(arr)) return {}
  
  return arr.reduce((obj, item) => {
    obj[item[key]] = item
    return obj
  }, {} as Record<string, T>)
}

/**
 * @description 数组转Map
 * @param {T[]} arr 对象数组
 * @param {keyof T} key 作为键的字段
 * @returns {Map<any, T>} Map对象
 * @example
 *   const users = [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }]
 *   const userMap = toMap(users, 'id')
 *   userMap.get(1)  // => { id: 1, name: 'John' }
 */
export function toMap<T extends Record<string, any>>(
  arr: T[],
  key: keyof T
): Map<any, T> {
  const map = new Map<any, T>()
  
  if (!Array.isArray(arr)) return map
  
  arr.forEach(item => {
    map.set(item[key], item)
  })
  
  return map
}

/**
 * @description 查找数组中符合条件的第一个元素的索引
 * @param {T[]} arr 原数组
 * @param {(item: T, index: number) => boolean} predicate 判断函数
 * @returns {number} 索引，未找到返回-1
 * @example
 *   const arr = [{ id: 1 }, { id: 2 }, { id: 3 }]
 *   findIndex(arr, item => item.id === 2)  // => 1
 */
export function findIndex<T>(arr: T[], predicate: (item: T, index: number) => boolean): number {
  if (!Array.isArray(arr)) return -1
  return arr.findIndex(predicate)
}

/**
 * @description 移动数组元素
 * @param {T[]} arr 原数组
 * @param {number} from 源索引
 * @param {number} to 目标索引
 * @returns {T[]} 移动后的新数组
 * @example
 *   move([1, 2, 3, 4, 5], 0, 3)  // => [2, 3, 4, 1, 5]
 */
export function move<T>(arr: T[], from: number, to: number): T[] {
  if (!Array.isArray(arr)) return []
  if (from < 0 || from >= arr.length || to < 0 || to >= arr.length) return [...arr]
  
  const result = [...arr]
  const [item] = result.splice(from, 1)
  result.splice(to, 0, item)
  
  return result
}

/**
 * @description 数组插入元素
 * @param {T[]} arr 原数组
 * @param {number} index 插入位置
 * @param {T} items 要插入的元素
 * @returns {T[]} 插入后的新数组
 * @example
 *   insert([1, 2, 5], 2, 3, 4)  // => [1, 2, 3, 4, 5]
 */
export function insert<T>(arr: T[], index: number, ...items: T[]): T[] {
  if (!Array.isArray(arr)) return items
  
  const result = [...arr]
  result.splice(index, 0, ...items)
  
  return result
}

/**
 * @description 数组计数（统计每个元素出现的次数）
 * @param {T[]} arr 原数组
 * @returns {Map<T, number>} 计数Map
 * @example
 *   countBy([1, 2, 2, 3, 3, 3])
 *   // => Map { 1 => 1, 2 => 2, 3 => 3 }
 */
export function countBy<T>(arr: T[]): Map<T, number> {
  const countMap = new Map<T, number>()
  
  if (!Array.isArray(arr)) return countMap
  
  arr.forEach(item => {
    countMap.set(item, (countMap.get(item) || 0) + 1)
  })
  
  return countMap
}

/**
 * @description 判断数组是否包含所有指定元素
 * @param {T[]} arr 原数组
 * @param {T[]} values 要检查的值
 * @returns {boolean} 是否全部包含
 * @example
 *   includesAll([1, 2, 3, 4, 5], [2, 4])     // => true
 *   includesAll([1, 2, 3, 4, 5], [2, 6])     // => false
 */
export function includesAll<T>(arr: T[], values: T[]): boolean {
  if (!Array.isArray(arr) || !Array.isArray(values)) return false
  return values.every(val => arr.includes(val))
}

/**
 * @description 判断数组是否包含任意指定元素
 * @param {T[]} arr 原数组
 * @param {T[]} values 要检查的值
 * @returns {boolean} 是否包含任意一个
 * @example
 *   includesAny([1, 2, 3, 4, 5], [6, 7])     // => false
 *   includesAny([1, 2, 3, 4, 5], [3, 6])     // => true
 */
export function includesAny<T>(arr: T[], values: T[]): boolean {
  if (!Array.isArray(arr) || !Array.isArray(values)) return false
  return values.some(val => arr.includes(val))
}

/**
 * @description 获取数组的第一个元素
 * @param {T[]} arr 原数组
 * @returns {T | undefined} 第一个元素
 * @example
 *   first([1, 2, 3])  // => 1
 *   first([])         // => undefined
 */
export function first<T>(arr: T[]): T | undefined {
  if (!Array.isArray(arr) || arr.length === 0) return undefined
  return arr[0]
}

/**
 * @description 获取数组的最后一个元素
 * @param {T[]} arr 原数组
 * @returns {T | undefined} 最后一个元素
 * @example
 *   last([1, 2, 3])  // => 3
 *   last([])         // => undefined
 */
export function last<T>(arr: T[]): T | undefined {
  if (!Array.isArray(arr) || arr.length === 0) return undefined
  return arr[arr.length - 1]
}

/**
 * @description 获取数组的前N个元素
 * @param {T[]} arr 原数组
 * @param {number} n 数量
 * @returns {T[]} 前N个元素
 * @example
 *   take([1, 2, 3, 4, 5], 3)  // => [1, 2, 3]
 */
export function take<T>(arr: T[], n: number): T[] {
  if (!Array.isArray(arr) || n <= 0) return []
  return arr.slice(0, n)
}

/**
 * @description 获取数组的后N个元素
 * @param {T[]} arr 原数组
 * @param {number} n 数量
 * @returns {T[]} 后N个元素
 * @example
 *   takeLast([1, 2, 3, 4, 5], 3)  // => [3, 4, 5]
 */
export function takeLast<T>(arr: T[], n: number): T[] {
  if (!Array.isArray(arr) || n <= 0) return []
  return arr.slice(-n)
}

/**
 * @description 跳过数组的前N个元素
 * @param {T[]} arr 原数组
 * @param {number} n 跳过数量
 * @returns {T[]} 剩余元素
 * @example
 *   skip([1, 2, 3, 4, 5], 2)  // => [3, 4, 5]
 */
export function skip<T>(arr: T[], n: number): T[] {
  if (!Array.isArray(arr) || n <= 0) return arr
  return arr.slice(n)
}

/**
 * @description 数组合并（去重）
 * @param {T[][]} arrays 多个数组
 * @returns {T[]} 合并后的数组
 * @example
 *   mergeUnique([1, 2], [2, 3], [3, 4])  // => [1, 2, 3, 4]
 */
export function mergeUnique<T>(...arrays: T[][]): T[] {
  return unique(arrays.flat())
}

/**
 * @description 数组转树形结构
 * @param {T[]} arr 扁平数组
 * @param {string} idKey ID字段名，默认'id'
 * @param {string} parentKey 父ID字段名，默认'parentId'
 * @param {string} childrenKey 子节点字段名，默认'children'
 * @returns {T[]} 树形结构数组
 * @example
 *   const flat = [
 *     { id: 1, parentId: null, name: 'A' },
 *     { id: 2, parentId: 1, name: 'B' },
 *     { id: 3, parentId: 1, name: 'C' }
 *   ]
 *   arrayToTree(flat)
 *   // => [{ id: 1, name: 'A', children: [{ id: 2, name: 'B' }, { id: 3, name: 'C' }] }]
 */
export function arrayToTree<T extends Record<string, any>>(
  arr: T[],
  idKey: string = 'id',
  parentKey: string = 'parentId',
  childrenKey: string = 'children'
): T[] {
  if (!Array.isArray(arr)) return []
  
  const map = new Map<any, T>()
  const roots: T[] = []
  
  // 创建映射
  arr.forEach(item => {
    map.set(item[idKey], { ...item, [childrenKey]: [] })
  })
  
  // 构建树
  arr.forEach(item => {
    const node = map.get(item[idKey])!
    const parentId = item[parentKey]
    
    if (parentId === null || parentId === undefined || !map.has(parentId)) {
      roots.push(node)
    } else {
      const parent = map.get(parentId)!
      parent[childrenKey].push(node)
    }
  })
  
  return roots
}

/**
 * @description 树形结构转扁平数组
 * @param {T[]} tree 树形结构
 * @param {string} childrenKey 子节点字段名，默认'children'
 * @returns {T[]} 扁平数组
 * @example
 *   const tree = [{ id: 1, children: [{ id: 2 }, { id: 3 }] }]
 *   treeToArray(tree)  // => [{ id: 1 }, { id: 2 }, { id: 3 }]
 */
export function treeToArray<T extends Record<string, any>>(
  tree: T[],
  childrenKey: string = 'children'
): T[] {
  if (!Array.isArray(tree)) return []
  
  const result: T[] = []
  
  function traverse(nodes: T[]) {
    nodes.forEach(node => {
      const { [childrenKey]: children, ...rest } = node
      result.push(rest as T)
      
      if (Array.isArray(children) && children.length > 0) {
        traverse(children)
      }
    })
  }
  
  traverse(tree)
  return result
}

/**
 * @description 数组对象转枚举
 * @param {T[]} arr 对象数组
 * @param {keyof T} keyField 作为键的字段
 * @param {keyof T} valueField 作为值的字段
 * @returns {Record<string, any>} 枚举对象
 * @example
 *   const arr = [{ code: 'CN', name: '中国' }, { code: 'US', name: '美国' }]
 *   toEnum(arr, 'code', 'name')  // => { CN: '中国', US: '美国' }
 */
export function toEnum<T extends Record<string, any>>(
  arr: T[],
  keyField: keyof T,
  valueField: keyof T
): Record<string, any> {
  if (!Array.isArray(arr)) return {}
  
  const enumObj: Record<string, any> = {}
  arr.forEach(item => {
    if (item[keyField] !== undefined && item[valueField] !== undefined) {
      enumObj[item[keyField]] = item[valueField]
    }
  })
  
  return enumObj
}

/**
 * @description 判断数组是否为空
 * @param {any} arr 要检查的值
 * @returns {boolean} 是否为空数组
 * @example
 *   isEmpty([])      // => true
 *   isEmpty([1, 2])  // => false
 *   isEmpty(null)    // => true
 */
export function isEmpty(arr: any): boolean {
  return !Array.isArray(arr) || arr.length === 0
}

/**
 * @description 安全地获取数组元素
 * @param {T[]} arr 原数组
 * @param {number} index 索引（支持负数）
 * @param {T} defaultValue 默认值
 * @returns {T} 元素或默认值
 * @example
 *   at([1, 2, 3, 4, 5], 2)          // => 3
 *   at([1, 2, 3, 4, 5], -1)         // => 5
 *   at([1, 2, 3], 10, 'default')    // => 'default'
 */
export function at<T>(arr: T[], index: number, defaultValue?: T): T | undefined {
  if (!Array.isArray(arr)) return defaultValue
  
  const actualIndex = index < 0 ? arr.length + index : index
  
  if (actualIndex < 0 || actualIndex >= arr.length) {
    return defaultValue
  }
  
  return arr[actualIndex]
}

/**
 * @description 数组对象按多个字段排序
 * @param {T[]} arr 对象数组
 * @param {Array<{ key: keyof T, order?: 'asc' | 'desc' }>} sortRules 排序规则
 * @returns {T[]} 排序后的数组
 * @example
 *   const data = [
 *     { name: 'John', age: 30, score: 85 },
 *     { name: 'Jane', age: 30, score: 90 },
 *     { name: 'Bob', age: 25, score: 80 }
 *   ]
 *   sortByMultiple(data, [
 *     { key: 'age', order: 'desc' },
 *     { key: 'score', order: 'desc' }
 *   ])
 *   // 先按age降序，age相同再按score降序
 */
export function sortByMultiple<T extends Record<string, any>>(
  arr: T[],
  sortRules: Array<{ key: keyof T; order?: 'asc' | 'desc' }>
): T[] {
  if (!Array.isArray(arr) || !Array.isArray(sortRules)) return arr
  
  return [...arr].sort((a, b) => {
    for (const rule of sortRules) {
      const { key, order = 'asc' } = rule
      const val1 = a[key]
      const val2 = b[key]
      
      if (val1 === val2) continue
      
      const compareResult = val1 < val2 ? -1 : 1
      return order === 'asc' ? compareResult : -compareResult
    }
    return 0
  })
}

/**
 * @description 数组分区（根据条件分为两组）
 * @param {T[]} arr 原数组
 * @param {(item: T) => boolean} predicate 判断函数
 * @returns {[T[], T[]]} [满足条件的数组, 不满足条件的数组]
 * @example
 *   const [even, odd] = partition([1, 2, 3, 4, 5], x => x % 2 === 0)
 *   // even => [2, 4]
 *   // odd => [1, 3, 5]
 */
export function partition<T>(
  arr: T[],
  predicate: (item: T) => boolean
): [T[], T[]] {
  if (!Array.isArray(arr)) return [[], []]
  
  const pass: T[] = []
  const fail: T[] = []
  
  arr.forEach(item => {
    if (predicate(item)) {
      pass.push(item)
    } else {
      fail.push(item)
    }
  })
  
  return [pass, fail]
}


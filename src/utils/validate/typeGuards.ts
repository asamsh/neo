/**
 * 类型守卫函数
 * Type Guard Functions
 */

/**
 * 判断对象类型
 */
export function constructorFn(obj: object): string {
  if (obj.constructor === RegExp) return 'RegExp'
  if (obj.constructor === Object) return 'Object'
  if (obj.constructor === Array) return 'Array'
  if (obj.constructor === Date) return 'Date'
  if (obj.constructor === Function) return 'Function'
  if (obj.constructor === String) return 'String'
  if (obj.constructor === Number) return 'Number'
  if (obj.constructor === Boolean) return 'Boolean'
  if (obj.constructor === Symbol) return 'Symbol'
  if (obj.constructor === null) return 'Null'
  if (obj.constructor === undefined) return 'undefined'
  return 'undefined'
}

export function isNumber<T extends number>(value: T | unknown): value is number {
  return Object.prototype.toString.call(value) === '[object Number]'
}

export function isString<T extends string>(value: T | unknown): value is string {
  return Object.prototype.toString.call(value) === '[object String]'
}

export function isBoolean<T extends boolean>(value: T | unknown): value is boolean {
  return Object.prototype.toString.call(value) === '[object Boolean]'
}

export function isNull<T extends null>(value: T | unknown): value is null {
  return Object.prototype.toString.call(value) === '[object Null]'
}

export function isUndefined<T extends undefined>(value: T | unknown): value is undefined {
  return Object.prototype.toString.call(value) === '[object Undefined]'
}

export function isObject<T extends object>(value: T | unknown): value is object {
  return Object.prototype.toString.call(value) === '[object Object]'
}

export function isArray<T extends any[]>(value: T | unknown): value is T {
  return Object.prototype.toString.call(value) === '[object Array]'
}

export function isFunction<T extends (...args: any[]) => any | void | never>(value: T | unknown): value is T {
  return Object.prototype.toString.call(value) === '[object Function]'
}

export function isDate<T extends Date>(value: T | unknown): value is T {
  return Object.prototype.toString.call(value) === '[object Date]'
}

export function isRegExp<T extends RegExp>(value: T | unknown): value is T {
  return Object.prototype.toString.call(value) === '[object RegExp]'
}

export function isPromise<T extends Promise<any>>(value: T | unknown): value is T {
  return Object.prototype.toString.call(value) === '[object Promise]'
}

export function isSet<T extends Set<any>>(value: T | unknown): value is T {
  return Object.prototype.toString.call(value) === '[object Set]'
}

export function isMap<T extends Map<any, any>>(value: T | unknown): value is T {
  return Object.prototype.toString.call(value) === '[object Map]'
}

export function isFile<T extends File>(value: T | unknown): value is T {
  return Object.prototype.toString.call(value) === '[object File]'
}

export function isError(o: object): boolean {
  return Object.prototype.toString.call(o).slice(8, -1) === 'Error'
}

export function isSymbol(o: unknown): boolean {
  return Object.prototype.toString.call(o).slice(8, -1) === 'Symbol'
}

export function isUrl(s: string): boolean {
  return /^http[s]?:\/\/.*/.test(s)
}


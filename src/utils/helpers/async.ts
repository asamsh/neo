/**
 * 异步编程辅助工具
 * 提供 sleep、retry、timeout、并发控制等常用异步模式
 * @module utils/helpers/async
 */

/**
 * @description 异步延迟函数（Sleep）
 * @param {number} seconds 延迟时间（秒）
 * @returns {Promise<void>}
 * @example
 *   await sleep(2)     // 延迟2秒
 *   await sleep(0.5)   // 延迟0.5秒
 */
export async function sleep(seconds: number): Promise<void> {
  if (typeof seconds !== 'number' || seconds < 0) {
    console.warn('Invalid sleep time')
    return Promise.resolve()
  }
  
  return new Promise(resolve => {
    setTimeout(resolve, seconds * 1000)
  })
}

/**
 * @description 延迟函数（毫秒）
 * @param {number} milliseconds 延迟时间（毫秒）
 * @returns {Promise<void>}
 * @example
 *   await delay(1000)  // 延迟1秒
 */
export async function delay(milliseconds: number): Promise<void> {
  if (typeof milliseconds !== 'number' || milliseconds < 0) {
    return Promise.resolve()
  }
  
  return new Promise(resolve => {
    setTimeout(resolve, milliseconds)
  })
}

/**
 * @description 重试函数
 * @param {Function} fn 要重试的异步函数
 * @param {number} maxRetries 最大重试次数，默认3
 * @param {number} retryDelay 重试延迟（毫秒），默认1000
 * @returns {Promise<T>} 函数返回值
 * @example
 *   const data = await retry(async () => {
 *     return await fetchData()
 *   }, 3, 1000)
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  retryDelay: number = 1000
): Promise<T> {
  let lastError: any
  
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      
      if (i < maxRetries) {
        console.warn(`Retry ${i + 1}/${maxRetries} failed, retrying in ${retryDelay}ms...`)
        await delay(retryDelay)
      }
    }
  }
  
  throw lastError
}

/**
 * @description 超时Promise
 * @param {Promise<T>} promise 原始Promise
 * @param {number} timeout 超时时间（毫秒）
 * @param {string} errorMessage 超时错误信息
 * @returns {Promise<T>} 带超时的Promise
 * @example
 *   const data = await withTimeout(fetchData(), 5000, 'Request timeout')
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeout: number,
  errorMessage: string = 'Operation timeout'
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout>
  
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(errorMessage))
    }, timeout)
  })
  
  try {
    return await Promise.race([promise, timeoutPromise])
  } finally {
    clearTimeout(timeoutId!)
  }
}

/**
 * @description 批量执行异步任务（限制并发数）
 * @param {Function[]} tasks 任务函数数组
 * @param {number} concurrency 最大并发数，默认3
 * @returns {Promise<any[]>} 所有任务的结果
 * @example
 *   const tasks = urls.map(url => () => fetch(url))
 *   const results = await batchAsync(tasks, 5)
 */
export async function batchAsync<T>(
  tasks: (() => Promise<T>)[],
  concurrency: number = 3
): Promise<T[]> {
  const results: T[] = []
  const executing: Promise<any>[] = []
  
  for (const [index, task] of tasks.entries()) {
    const promise = task().then(result => {
      results[index] = result
      return result
    })
    
    results.push(promise as any)
    
    if (concurrency <= tasks.length) {
      const execute: Promise<any> = promise.then(() =>
        executing.splice(executing.indexOf(execute), 1)
      )
      executing.push(execute)
      
      if (executing.length >= concurrency) {
        await Promise.race(executing)
      }
    }
  }
  
  return Promise.all(results)
}


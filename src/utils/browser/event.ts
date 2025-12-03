/**
 * 浏览器事件监听器工具
 * 迁移自: passiveEventListener.ts
 * @module utils/browser/event
 */

/**
 * @description 添加事件监听器（自动处理被动模式）
 * @param {EventTarget} target 目标元素
 * @param {string} event 事件名称
 * @param {EventListener} handler 事件处理函数
 * @param {AddEventListenerOptions} options 监听器选项
 * @returns {void}
 * @example
 *   addEventListener(window, 'scroll', handleScroll)
 *   addEventListener(element, 'touchmove', handleTouch, { passive: false })
 */
export function addEventListener(
  target: EventTarget,
  event: string,
  handler: EventListener,
  options: AddEventListenerOptions = {}
): void {
  if (!target || !event || !handler) {
    console.warn('Target, event, and handler are required')
    return
  }

  // 对于可能影响滚动性能的事件，默认设置为被动模式
  const passiveEvents = ['scroll', 'touchstart', 'touchmove', 'touchend', 'wheel', 'mousewheel']

  if (passiveEvents.includes(event) && options.passive === undefined) {
    options.passive = true
  }

  target.addEventListener(event, handler, options)
}

/**
 * @description 移除事件监听器
 * @param {EventTarget} target 目标元素
 * @param {string} event 事件名称
 * @param {EventListener} handler 事件处理函数
 * @param {EventListenerOptions} options 监听器选项
 * @returns {void}
 * @example
 *   removeEventListener(window, 'scroll', handleScroll)
 */
export function removeEventListener(
  target: EventTarget,
  event: string,
  handler: EventListener,
  options: EventListenerOptions = {}
): void {
  if (!target || !event || !handler) return
  target.removeEventListener(event, handler, options)
}

/**
 * @description 检查浏览器是否支持被动事件监听器
 * @returns {boolean} 是否支持
 * @example
 *   if (supportsPassive()) {
 *     // 可以安全使用 passive 选项
 *   }
 */
export function supportsPassive(): boolean {
  let supported = false
  
  try {
    const opts = Object.defineProperty({}, 'passive', {
      get() {
        supported = true
        return false
      }
    })
    
    const testHandler = () => {}
    window.addEventListener('testPassive', testHandler, opts as AddEventListenerOptions)
    window.removeEventListener('testPassive', testHandler, opts as EventListenerOptions)
  } catch (e) {
    // 浏览器不支持被动事件监听器
  }
  
  return supported
}

/**
 * @description 创建被动事件监听器选项
 * @param {boolean} passive 是否被动，默认 true
 * @param {boolean} capture 是否捕获，默认 false
 * @param {boolean} once 是否只触发一次，默认 false
 * @returns {AddEventListenerOptions} 监听器选项对象
 * @example
 *   const options = createPassiveOptions(true, false, false)
 *   element.addEventListener('scroll', handler, options)
 */
export function createPassiveOptions(
  passive: boolean = true,
  capture: boolean = false,
  once: boolean = false
): AddEventListenerOptions {
  return { passive, capture, once }
}

/**
 * @description 添加一次性事件监听器
 * @param {EventTarget} target 目标元素
 * @param {string} event 事件名称
 * @param {EventListener} handler 事件处理函数
 * @param {AddEventListenerOptions} options 监听器选项
 * @returns {void}
 * @example
 *   addEventListenerOnce(button, 'click', () => {
 *     console.log('Only fires once!')
 *   })
 */
export function addEventListenerOnce(
  target: EventTarget,
  event: string,
  handler: EventListener,
  options: AddEventListenerOptions = {}
): void {
  addEventListener(target, event, handler, { ...options, once: true })
}

/**
 * @description 事件委托（事件代理）
 * @param {Element} parent 父元素
 * @param {string} selector 子元素选择器
 * @param {string} event 事件名称
 * @param {Function} handler 事件处理函数
 * @returns {Function} 清理函数
 * @example
 *   const cleanup = delegate(document.body, '.button', 'click', (e) => {
 *     console.log('Button clicked:', e.target)
 *   })
 *   
 *   // 取消监听
 *   cleanup()
 */
export function delegate(
  parent: Element,
  selector: string,
  event: string,
  handler: (e: Event, target: Element) => void
): () => void {
  const listener = (e: Event) => {
    const target = e.target as Element
    if (target && target.matches && target.matches(selector)) {
      handler(e, target)
    }
  }

  parent.addEventListener(event, listener)

  // 返回清理函数
  return () => {
    parent.removeEventListener(event, listener)
  }
}

/**
 * @description 防抖函数
 * @param {Function} fn 要防抖的函数
 * @param {number} delay 延迟时间（毫秒），默认 300
 * @returns {Function} 防抖后的函数
 * @example
 *   const search = debounce((keyword) => {
 *     console.log('Searching:', keyword)
 *   }, 500)
 *   
 *   input.addEventListener('input', (e) => search(e.target.value))
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number = 300
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null

  return function (this: any, ...args: Parameters<T>) {
    if (timer) clearTimeout(timer)
    
    timer = setTimeout(() => {
      fn.apply(this, args)
    }, delay)
  }
}

/**
 * @description 节流函数
 * @param {Function} fn 要节流的函数
 * @param {number} delay 间隔时间（毫秒），默认 300
 * @returns {Function} 节流后的函数
 * @example
 *   const handleScroll = throttle(() => {
 *     console.log('Scrolling...')
 *   }, 200)
 *   
 *   window.addEventListener('scroll', handleScroll)
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  delay: number = 300
): (...args: Parameters<T>) => void {
  let lastTime = 0

  return function (this: any, ...args: Parameters<T>) {
    const now = Date.now()
    
    if (now - lastTime >= delay) {
      lastTime = now
      fn.apply(this, args)
    }
  }
}


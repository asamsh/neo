/**
 * DOM 操作工具
 * 迁移自: validate/domUtils.ts
 * @module utils/browser/dom
 */

/**
 * @description 检查元素是否包含指定 class
 * @param {HTMLElement} el HTML 元素
 * @param {string} className 类名
 * @returns {boolean} 是否包含
 * @example
 *   hasClass(element, 'active') // => true
 */
export function hasClass(el: HTMLElement, className: string): boolean {
  if (!el || !className) return false
  
  if (el.classList) {
    return el.classList.contains(className)
  }
  
  const reg = new RegExp('(^|\\s)' + className + '(\\s|$)')
  return reg.test(el.className)
}

/**
 * @description 添加 class
 * @param {HTMLElement} el HTML 元素
 * @param {string} className 类名
 * @returns {void}
 * @example
 *   addClass(element, 'active')
 */
export function addClass(el: HTMLElement, className: string): void {
  if (!el || !className) return
  
  if (hasClass(el, className)) return
  
  if (el.classList) {
    el.classList.add(className)
  } else {
    el.className += ' ' + className
  }
}

/**
 * @description 移除 class
 * @param {HTMLElement} el HTML 元素
 * @param {string} className 类名
 * @returns {void}
 * @example
 *   removeClass(element, 'active')
 */
export function removeClass(el: HTMLElement, className: string): void {
  if (!el || !className) return
  
  if (el.classList) {
    el.classList.remove(className)
  } else {
    const reg = new RegExp('(^|\\s)' + className + '(\\s|$)', 'g')
    el.className = el.className.replace(reg, ' ').trim()
  }
}

/**
 * @description 切换 class
 * @param {HTMLElement} el HTML 元素
 * @param {string} className 类名
 * @returns {void}
 * @example
 *   toggleClass(element, 'active')
 */
export function toggleClass(el: HTMLElement, className: string): void {
  if (!el || !className) return
  
  if (el.classList) {
    el.classList.toggle(className)
  } else {
    if (hasClass(el, className)) {
      removeClass(el, className)
    } else {
      addClass(el, className)
    }
  }
}

/**
 * @description 获取元素的样式
 * @param {HTMLElement} el HTML 元素
 * @param {string} styleName 样式名称
 * @returns {string} 样式值
 * @example
 *   getStyle(element, 'color') // => 'rgb(255, 0, 0)'
 */
export function getStyle(el: HTMLElement, styleName: string): string {
  if (!el || !styleName) return ''
  
  return window.getComputedStyle(el)[styleName as any] || ''
}

/**
 * @description 设置元素的样式
 * @param {HTMLElement} el HTML 元素
 * @param {string | Record<string, string>} styleOrName 样式名或样式对象
 * @param {string} value 样式值（如果第二个参数是字符串）
 * @returns {void}
 * @example
 *   setStyle(element, 'color', 'red')
 *   setStyle(element, { color: 'red', fontSize: '16px' })
 */
export function setStyle(
  el: HTMLElement,
  styleOrName: string | Record<string, string>,
  value?: string
): void {
  if (!el) return
  
  if (typeof styleOrName === 'string' && value !== undefined) {
    el.style[styleOrName as any] = value
  } else if (typeof styleOrName === 'object') {
    Object.keys(styleOrName).forEach(key => {
      el.style[key as any] = styleOrName[key]
    })
  }
}

/**
 * @description 获取元素的位置和大小
 * @param {HTMLElement} el HTML 元素
 * @returns {DOMRect} 位置和大小信息
 * @example
 *   const rect = getRect(element)
 *   console.log(rect.top, rect.left, rect.width, rect.height)
 */
export function getRect(el: HTMLElement): DOMRect {
  return el.getBoundingClientRect()
}

/**
 * @description 获取元素相对于文档的偏移量
 * @param {HTMLElement} el HTML 元素
 * @returns {{ top: number, left: number }} 偏移量
 * @example
 *   const offset = getOffset(element)
 *   console.log(offset.top, offset.left)
 */
export function getOffset(el: HTMLElement): { top: number; left: number } {
  let top = 0
  let left = 0
  let element: HTMLElement | null = el
  
  while (element) {
    top += element.offsetTop
    left += element.offsetLeft
    element = element.offsetParent as HTMLElement
  }
  
  return { top, left }
}

/**
 * @description 判断元素是否在视口内
 * @param {HTMLElement} el HTML 元素
 * @returns {boolean} 是否在视口内
 * @example
 *   if (isInViewport(element)) {
 *     // 元素可见
 *   }
 */
export function isInViewport(el: HTMLElement): boolean {
  if (!el) return false
  
  const rect = el.getBoundingClientRect()
  
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  )
}

/**
 * @description 滚动到指定元素
 * @param {HTMLElement | string} target 目标元素或选择器
 * @param {ScrollIntoViewOptions} options 滚动选项
 * @returns {void}
 * @example
 *   scrollToElement('#target')
 *   scrollToElement(element, { behavior: 'smooth', block: 'center' })
 */
export function scrollToElement(
  target: HTMLElement | string,
  options: ScrollIntoViewOptions = { behavior: 'smooth', block: 'start' }
): void {
  let element: HTMLElement | null = null
  
  if (typeof target === 'string') {
    element = document.querySelector(target)
  } else {
    element = target
  }
  
  if (element) {
    element.scrollIntoView(options)
  }
}

/**
 * @description 滚动到页面顶部
 * @param {ScrollToOptions} options 滚动选项
 * @returns {void}
 * @example
 *   scrollToTop()
 *   scrollToTop({ behavior: 'smooth' })
 */
export function scrollToTop(options: ScrollToOptions = { behavior: 'smooth' }): void {
  window.scrollTo({ ...options, top: 0 })
}

/**
 * @description 滚动到页面底部
 * @param {ScrollToOptions} options 滚动选项
 * @returns {void}
 * @example
 *   scrollToBottom({ behavior: 'smooth' })
 */
export function scrollToBottom(options: ScrollToOptions = { behavior: 'smooth' }): void {
  window.scrollTo({ ...options, top: document.documentElement.scrollHeight })
}

/**
 * @description 获取滚动位置
 * @returns {{ x: number, y: number }} 滚动位置
 * @example
 *   const { x, y } = getScrollPosition()
 */
export function getScrollPosition(): { x: number; y: number } {
  return {
    x: window.pageXOffset || document.documentElement.scrollLeft,
    y: window.pageYOffset || document.documentElement.scrollTop
  }
}

/**
 * @description 复制文本到剪贴板
 * @param {string} text 要复制的文本
 * @returns {Promise<boolean>} 是否成功
 * @example
 *   const success = await copyToClipboard('Hello World')
 *   if (success) console.log('Copied!')
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false
  
  try {
    // 优先使用现代 API
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
      return true
    }
    
    // 降级方案
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    
    const success = document.execCommand('copy')
    document.body.removeChild(textarea)
    
    return success
  } catch (error) {
    console.error('Failed to copy to clipboard:', error)
    return false
  }
}

/**
 * @description 获取视口尺寸
 * @returns {{ width: number, height: number }} 视口宽高
 * @example
 *   const { width, height } = getViewportSize()
 */
export function getViewportSize(): { width: number; height: number } {
  return {
    width: window.innerWidth || document.documentElement.clientWidth,
    height: window.innerHeight || document.documentElement.clientHeight
  }
}

/**
 * @description 判断是否为移动设备
 * @returns {boolean} 是否为移动设备
 * @example
 *   if (isMobile()) {
 *     // 移动端逻辑
 *   }
 */
export function isMobile(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

/**
 * @description 全屏显示元素
 * @param {HTMLElement} element 要全屏的元素，默认为 document.documentElement
 * @returns {Promise<void>}
 * @example
 *   await fullscreen()
 *   await fullscreen(videoElement)
 */
export async function fullscreen(element: HTMLElement = document.documentElement): Promise<void> {
  if (!element) return
  
  try {
    if (element.requestFullscreen) {
      await element.requestFullscreen()
    } else if ((element as any).webkitRequestFullscreen) {
      await (element as any).webkitRequestFullscreen()
    } else if ((element as any).mozRequestFullScreen) {
      await (element as any).mozRequestFullScreen()
    } else if ((element as any).msRequestFullscreen) {
      await (element as any).msRequestFullscreen()
    }
  } catch (error) {
    console.error('Failed to enter fullscreen:', error)
  }
}

/**
 * @description 退出全屏
 * @returns {Promise<void>}
 * @example
 *   await exitFullscreen()
 */
export async function exitFullscreen(): Promise<void> {
  try {
    if (document.exitFullscreen) {
      await document.exitFullscreen()
    } else if ((document as any).webkitExitFullscreen) {
      await (document as any).webkitExitFullscreen()
    } else if ((document as any).mozCancelFullScreen) {
      await (document as any).mozCancelFullScreen()
    } else if ((document as any).msExitFullscreen) {
      await (document as any).msExitFullscreen()
    }
  } catch (error) {
    console.error('Failed to exit fullscreen:', error)
  }
}

/**
 * @description 判断是否处于全屏状态
 * @returns {boolean} 是否全屏
 * @example
 *   if (isFullscreen()) {
 *     // 当前全屏
 *   }
 */
export function isFullscreen(): boolean {
  return !!(
    document.fullscreenElement ||
    (document as any).webkitFullscreenElement ||
    (document as any).mozFullScreenElement ||
    (document as any).msFullscreenElement
  )
}


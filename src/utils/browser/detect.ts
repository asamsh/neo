/**
 * 浏览器和设备检测工具
 * 迁移自: validate/browserDetectors.ts
 * @module utils/browser/detect
 */

/**
 * @description 判断是否为微信浏览器
 * @returns {boolean} 是否为微信浏览器
 * @example
 *   if (isWechat()) {
 *     // 微信浏览器特殊处理
 *   }
 */
export function isWechat(): boolean {
  const ua = navigator.userAgent.toLowerCase()
  return /micromessenger/i.test(ua)
}

/**
 * @description 判断是否为移动设备
 * @returns {boolean} 是否为移动设备
 * @example
 *   if (isMobileDevice()) {
 *     // 移动端逻辑
 *   }
 */
export function isMobileDevice(): boolean {
  const ua = navigator.userAgent.toLowerCase()
  return /android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua)
}

/**
 * @description 判断是否为 QQ 浏览器
 * @returns {boolean} 是否为QQ浏览器
 * @example
 *   if (isQQ()) {
 *     // QQ浏览器特殊处理
 *   }
 */
export function isQQ(): boolean {
  const ua = navigator.userAgent.toLowerCase()
  return /mqqbrowser|qzone|qqbrowser|qbwebviewtype/i.test(ua)
}

/**
 * @description 判断是否为爬虫
 * @returns {boolean} 是否为爬虫
 * @example
 *   if (isBot()) {
 *     // 爬虫访问处理
 *   }
 */
export function isBot(): boolean {
  const ua = navigator.userAgent.toLowerCase()
  return /adsbot|googlebot|bingbot|msnbot|yandexbot|baiduspider|robot|careerbot|seznambot|bot|jikespider|symantecspider|scannerlwebcrawler|crawler|360spider|sosospider|sogou/i.test(ua)
}

/**
 * @description 判断是否为 iOS 设备
 * @returns {boolean} 是否为iOS
 * @example
 *   if (isIOS()) {
 *     // iOS特殊处理
 *   }
 */
export function isIOS(): boolean {
  const ua = navigator.userAgent
  return /iPhone|iPad|iPod/i.test(ua) && !/Android/i.test(ua)
}

/**
 * @description 判断是否为 Android 设备
 * @returns {boolean} 是否为Android
 * @example
 *   if (isAndroid()) {
 *     // Android特殊处理
 *   }
 */
export function isAndroid(): boolean {
  const ua = navigator.userAgent
  return /Android/i.test(ua)
}

/**
 * @description 判断是否为 PC 端
 * @returns {boolean} 是否为PC
 * @example
 *   if (isPC()) {
 *     // PC端逻辑
 *   }
 */
export function isPC(): boolean {
  const ua = navigator.userAgent
  const mobileAgents = ['Android', 'iPhone', 'SymbianOS', 'Windows Phone', 'iPad', 'iPod']
  
  return !mobileAgents.some(agent => ua.includes(agent))
}

/**
 * @description 判断是否为平板设备
 * @returns {boolean} 是否为平板
 * @example
 *   if (isTablet()) {
 *     // 平板逻辑
 *   }
 */
export function isTablet(): boolean {
  const ua = navigator.userAgent
  return /iPad|Android(?!.*Mobile)/i.test(ua)
}

/**
 * @description 获取浏览器类型
 * @returns {string} 浏览器类型
 * @example
 *   getBrowserType()  // => 'Chrome' | 'Firefox' | 'Safari' | 'Edge' | 'IE' | 'Unknown'
 */
export function getBrowserType(): string {
  const ua = navigator.userAgent.toLowerCase()
  
  if (/edg/i.test(ua)) return 'Edge'
  if (/chrome/i.test(ua) && !/edg/i.test(ua)) return 'Chrome'
  if (/firefox/i.test(ua)) return 'Firefox'
  if (/safari/i.test(ua) && !/chrome/i.test(ua)) return 'Safari'
  if (/msie|trident/i.test(ua)) return 'IE'
  if (/opera|opr/i.test(ua)) return 'Opera'
  
  return 'Unknown'
}

/**
 * @description 获取操作系统类型
 * @returns {string} 操作系统类型
 * @example
 *   getOSType()  // => 'Windows' | 'macOS' | 'Linux' | 'iOS' | 'Android' | 'Unknown'
 */
export function getOSType(): string {
  const ua = navigator.userAgent
  
  if (/Windows/i.test(ua)) return 'Windows'
  if (/Macintosh|Mac OS X/i.test(ua)) return 'macOS'
  if (/Linux/i.test(ua) && !/Android/i.test(ua)) return 'Linux'
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS'
  if (/Android/i.test(ua)) return 'Android'
  
  return 'Unknown'
}

/**
 * @description 判断是否支持触摸
 * @returns {boolean} 是否支持触摸
 * @example
 *   if (isTouchDevice()) {
 *     // 启用触摸相关功能
 *   }
 */
export function isTouchDevice(): boolean {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0
}

/**
 * @description 获取浏览器版本
 * @returns {string} 浏览器版本
 * @example
 *   getBrowserVersion()  // => '120.0.0.0'
 */
export function getBrowserVersion(): string {
  const ua = navigator.userAgent
  const browserType = getBrowserType()
  
  let version = 'Unknown'
  
  switch (browserType) {
    case 'Chrome': {
      const match = ua.match(/Chrome\/(\d+\.\d+\.\d+\.\d+)/)
      version = match ? match[1] : 'Unknown'
      break
    }
    case 'Firefox': {
      const match = ua.match(/Firefox\/(\d+\.\d+)/)
      version = match ? match[1] : 'Unknown'
      break
    }
    case 'Safari': {
      const match = ua.match(/Version\/(\d+\.\d+)/)
      version = match ? match[1] : 'Unknown'
      break
    }
    case 'Edge': {
      const match = ua.match(/Edg\/(\d+\.\d+\.\d+\.\d+)/)
      version = match ? match[1] : 'Unknown'
      break
    }
  }
  
  return version
}

/**
 * @deprecated 请使用 isWechat
 */
export const isWeiXin = isWechat

/**
 * @deprecated 请使用 isMobileDevice
 */
export const isDeviceMobile = isMobileDevice

/**
 * @deprecated 请使用 isQQ
 */
export const isQQBrowser = isQQ

/**
 * @deprecated 请使用 isIOS
 */
export const isIos = isIOS

/**
 * @deprecated 请使用 isBot
 */
export const isSpider = isBot


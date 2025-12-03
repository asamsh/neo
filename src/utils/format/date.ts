/**
 * 日期时间格式化工具
 * 合并自: common.ts, format.ts
 * @module utils/format/date
 */

/**
 * @description 格式化日期时间
 * @param {number | Date} timestamp 时间戳（毫秒或秒）或 Date 对象
 * @param {string} format 格式模板，默认 'YYYY-MM-DD HH:mm:ss'
 * @returns {string} 格式化后的日期字符串
 * @example
 *   formatDate(1667059990000)
 *   // => '2022-10-30 00:13:10'
 *   
 *   formatDate(1667059990000, 'YYYY-MM-DD')
 *   // => '2022-10-30'
 *   
 *   formatDate(new Date(), 'YYYY年MM月DD日 HH:mm')
 *   // => '2024年01月01日 12:30'
 */
export function formatDate(
  timestamp: number | Date,
  format: string = 'YYYY-MM-DD HH:mm:ss'
): string {
  if (!timestamp) return ''
  
  try {
    // 处理时间戳（自动识别秒或毫秒）
    const date = timestamp instanceof Date
      ? timestamp
      : new Date(timestamp < 10000000000 ? timestamp * 1000 : timestamp)
    
    if (isNaN(date.getTime())) return ''
    
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')
    
    return format
      .replace('YYYY', String(year))
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
      .replace('ss', seconds)
  } catch (error) {
    console.error('Failed to format date:', error)
    return ''
  }
}

/**
 * @description 时间戳（秒）转日期字符串
 * @param {string | number} timestamp 时间戳（秒）
 * @param {boolean} includeTime 是否包含时间，默认 true
 * @returns {string} 格式化的日期字符串
 * @example
 *   timestampToDate(1667059990)        // => '2022-10-30 00:13:10'
 *   timestampToDate(1667059990, false) // => '2022-10-30'
 */
export function timestampToDate(
  timestamp: string | number,
  includeTime: boolean = true
): string {
  if (!timestamp) return ''
  
  const format = includeTime ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD'
  return formatDate(Number(timestamp), format)
}

/**
 * @description 相对时间格式化（几秒前、几分钟前等）
 * @param {number | Date} timestamp 时间戳（毫秒或秒）或 Date 对象
 * @returns {string} 相对时间字符串
 * @example
 *   formatTimeAgo(Date.now() - 30000)    // => '30 秒前'
 *   formatTimeAgo(Date.now() - 3600000)  // => '1 小时前'
 *   formatTimeAgo(Date.now() - 86400000) // => '1 天前'
 */
export function formatTimeAgo(timestamp: number | Date): string {
  const now = Date.now()
  const time = timestamp instanceof Date
    ? timestamp.getTime()
    : (timestamp < 10000000000 ? timestamp * 1000 : timestamp)
  
  const diff = now - time
  
  if (diff < 0) return '刚刚'
  
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)
  
  if (years > 0) return `${years} 年前`
  if (months > 0) return `${months} 个月前`
  if (days > 0) return `${days} 天前`
  if (hours > 0) return `${hours} 小时前`
  if (minutes > 0) return `${minutes} 分钟前`
  if (seconds > 0) return `${seconds} 秒前`
  
  return '刚刚'
}

/**
 * @description 计算时间差（详细格式）
 * @param {string} datetime 日期时间字符串，格式: YYYY-MM-DD HH:mm:ss
 * @returns {string} 时间差字符串
 * @example
 *   getDateDiff('2024-01-01 12:00:00')  // => '2 days ago'
 */
export function getDateDiff(datetime: string): string {
  if (!datetime) return ''
  
  try {
    const dateTimeStamp = Date.parse(datetime.replace(/-/gi, '/'))
    const date = new Date(dateTimeStamp)
    const timeNow = Math.floor(new Date().getTime() / 1000)
    const d = timeNow - dateTimeStamp / 1000
    
    const Y = date.getFullYear()
    let M: number | string = date.getMonth() + 1
    let D: number | string = date.getDate()
    let H: number | string = date.getHours()
    let m: number | string = date.getMinutes()
    
    // 补零
    M = M < 10 ? '0' + M : M
    D = D < 10 ? '0' + D : D
    H = H < 10 ? '0' + H : H
    m = m < 10 ? '0' + m : m
    
    const d_days = Math.floor(d / 86400)
    const d_hours = Math.floor(d / 3600)
    const d_minutes = Math.floor(d / 60)
    const d_seconds = Math.floor(d)
    
    if (d_seconds <= 0) return '刚刚发表'
    if (d_seconds < 60) return `${d_seconds} secs ago`
    if (d_minutes > 0 && d_hours <= 0) return `${d_minutes} mins ago`
    if (d_hours > 0 && d_days <= 0) return `${d_hours} hrs ago`
    if (d_days > 0 && d_days < 10) return `${d_days} days ago`
    if (d_days >= 10 && d_days < 30) return `${M}-${D} ${H}:${m}`
    if (d_days >= 30) return `${Y}-${M}-${D} ${H}:${m}`
    
    return datetime
  } catch (error) {
    console.error('Failed to calculate date diff:', error)
    return datetime
  }
}

/**
 * @description 格式化持续时间（秒数转为可读格式）
 * @param {number} seconds 秒数
 * @param {boolean} detailed 是否显示详细格式，默认 false
 * @returns {string} 格式化后的持续时间
 * @example
 *   formatDuration(65)           // => '01:05'
 *   formatDuration(3665)         // => '01:01:05'
 *   formatDuration(3665, true)   // => '1小时1分钟5秒'
 */
export function formatDuration(seconds: number, detailed: boolean = false): string {
  if (typeof seconds !== 'number' || seconds < 0) return '00:00'
  
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  
  if (detailed) {
    const parts: string[] = []
    if (h > 0) parts.push(`${h}小时`)
    if (m > 0) parts.push(`${m}分钟`)
    if (s > 0 || parts.length === 0) parts.push(`${s}秒`)
    return parts.join('')
  }
  
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/**
 * @description 判断是否为今天
 * @param {number | Date} timestamp 时间戳或 Date 对象
 * @returns {boolean} 是否为今天
 * @example
 *   isToday(Date.now())          // => true
 *   isToday(Date.now() - 86400000) // => false
 */
export function isToday(timestamp: number | Date): boolean {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp)
  const today = new Date()
  
  return date.getFullYear() === today.getFullYear() &&
         date.getMonth() === today.getMonth() &&
         date.getDate() === today.getDate()
}

/**
 * @description 判断是否为本周
 * @param {number | Date} timestamp 时间戳或 Date 对象
 * @returns {boolean} 是否为本周
 * @example
 *   isThisWeek(Date.now())  // => true
 */
export function isThisWeek(timestamp: number | Date): boolean {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp)
  const today = new Date()
  
  const oneDay = 86400000
  const todayDay = today.getDay() || 7 // 周日为0，转换为7
  const weekStart = new Date(today.getTime() - (todayDay - 1) * oneDay)
  weekStart.setHours(0, 0, 0, 0)
  
  return date >= weekStart
}

/**
 * @description 获取日期范围
 * @param {'today' | 'yesterday' | 'week' | 'month' | 'year'} range 范围类型
 * @returns {[Date, Date]} 开始和结束日期
 * @example
 *   getDateRange('today')     // => [today 00:00:00, today 23:59:59]
 *   getDateRange('week')      // => [week start, week end]
 */
export function getDateRange(range: 'today' | 'yesterday' | 'week' | 'month' | 'year'): [Date, Date] {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  
  switch (range) {
    case 'today':
      return [
        new Date(today),
        new Date(today.getTime() + 86400000 - 1)
      ]
      
    case 'yesterday': {
      const yesterday = new Date(today.getTime() - 86400000)
      return [
        yesterday,
        new Date(yesterday.getTime() + 86400000 - 1)
      ]
    }
      
    case 'week': {
      const day = today.getDay() || 7
      const weekStart = new Date(today.getTime() - (day - 1) * 86400000)
      const weekEnd = new Date(weekStart.getTime() + 7 * 86400000 - 1)
      return [weekStart, weekEnd]
    }
      
    case 'month': {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
      return [monthStart, monthEnd]
    }
      
    case 'year': {
      const yearStart = new Date(now.getFullYear(), 0, 1)
      const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999)
      return [yearStart, yearEnd]
    }
      
    default:
      return [today, today]
  }
}


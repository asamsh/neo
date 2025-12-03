/**
 * 卡片相关工具函数 Composable
 */

/**
 * 获取卡片状态的 CSS 类名
 * @param status 卡片状态
 * @returns CSS 类名
 */
const getCardStatusClass = (status: string | null | undefined): string => {
  if (!status) return ''
  const statusMap: Record<string, string> = {
    'ACTIVE': 'active',
    'BLOCKED': 'blocked',
    'TEMPORARY_BLOCKED': 'blocked',
    'CLOSED': 'closed'
  }
  return statusMap[status] || ''
}

/**
 * 获取卡片状态的显示文本
 * @param status 卡片状态
 * @returns 状态文本
 */
const getCardStatusText = (status: string | null | undefined): string => {
  if (!status) return '未知'
  const statusMap: Record<string, string> = {
    'ACTIVE': '已激活',
    'BLOCKED': '已冻结',
    'TEMPORARY_BLOCKED': '已冻结',
    'CLOSED': '已关闭'
  }
  return statusMap[status] || status
}

/**
 * 格式化卡号（显示后4位，其他用 * 代替）
 * @param pan 卡号
 * @returns 格式化后的卡号
 */
const formatCardPan = (pan: string | null | undefined): string => {
  if (!pan) return '**** **** **** ****'
  const panStr = String(pan)
  if (!panStr) return '**** **** **** ****'
  const last4 = panStr.slice(-4)
  return `**** **** **** ${last4}`
}

/**
 * 卡片工具函数 Composable
 * @returns 卡片相关的工具函数
 */
export function useCard() {
  return {
    getCardStatusClass,
    getCardStatusText,
    formatCardPan
  }
}

// 直接导出函数，方便单独使用
export { getCardStatusClass, getCardStatusText, formatCardPan }

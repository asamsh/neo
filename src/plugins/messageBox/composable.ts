/**
 * MessageBox 插件 - Vue 3 Composable
 * 使用 provide/inject 模式
 */

import { inject, InjectionKey } from 'vue'

// 确认框配置
export interface ConfirmOptions {
  title?: string
  content: string
  desc?: string
  confirmText?: string
  cancelText?: string
  onConfirm?: () => void | Promise<void>
  onCancel?: () => void
}

// MessageBox API 接口
export interface MessageBoxAPI {
  confirm(options: ConfirmOptions): Promise<boolean>
  alert(content: string, title?: string): Promise<void>
}

// Injection Key
export const MessageBoxKey: InjectionKey<MessageBoxAPI> = Symbol('messageBox')

/**
 * useMessageBox Composable
 * 
 * @example
 * import { useMessageBox } from '@/plugins/messageBox'
 * 
 * const messageBox = useMessageBox()
 * const confirmed = await messageBox.confirm({
 *   content: '确认删除吗？',
 *   confirmText: '删除',
 *   cancelText: '取消'
 * })
 */
export function useMessageBox(): MessageBoxAPI {
  const messageBox = inject(MessageBoxKey)
  
  if (!messageBox) {
    console.warn('⚠️  MessageBox 插件未安装')
    
    // 降级实现（使用原生 confirm）
    return {
      confirm: async (options) => {
        return window.confirm(options.content)
      },
      alert: async (content, title) => {
        window.alert(title ? `${title}\n${content}` : content)
      }
    }
  }
  
  return messageBox
}


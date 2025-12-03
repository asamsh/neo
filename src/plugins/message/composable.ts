/**
 * Message 插件 - Vue 3 Composable 实现
 * 使用 provide/inject 模式
 */

import { App, inject, InjectionKey } from 'vue'

// 消息配置接口
export interface MessageConfig {
  uid?: string
  color?: string
  background?: string
  icon?: string
  content: string
  borderColor?: string
  duration?: number
}

// 消息 API 接口
export interface MessageAPI {
  success(content: string, duration?: number): void
  error(content: string, duration?: number): void
  warning(content: string, duration?: number): void
  info(content: string, duration?: number): void
  show(config: MessageConfig): void
}

// Injection Key
export const MessageKey: InjectionKey<MessageAPI> = Symbol('message')

/**
 * useMessage Composable
 * 
 * @example
 * import { useMessage } from '@/plugins/message'
 * 
 * const message = useMessage()
 * message.success('操作成功')
 * message.error('操作失败')
 */
export function useMessage(): MessageAPI {
  const message = inject(MessageKey)
  
  if (!message) {
    console.warn('⚠️ Message 插件未安装，请确保已在 main.ts 中注册')
    
    // 返回降级实现（使用 console）
    return {
      success: (content) => console.log('✅', content),
      error: (content) => console.error('❌', content),
      warning: (content) => console.warn('⚠️ ', content),
      info: (content) => console.info('ℹ️ ', content),
      show: (config) => console.log(config.content)
    }
  }
  
  return message
}


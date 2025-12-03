/**
 * MessageBox 插件 - Vue 3 实现
 * 使用 provide/inject 模式
 */

import { App, createVNode, render } from 'vue'
import MessageBoxComponent from './index.vue'
import { MessageBoxKey, MessageBoxAPI, ConfirmOptions } from './composable'

let messageBoxInstance: any = null

/**
 * 创建 MessageBox 实例
 */
function createMessageBoxInstance(app: App) {
  if (messageBoxInstance) {
    return messageBoxInstance
  }

  // 创建容器
  const container = document.createElement('div')
  container.className = 'custom-messagebox-container'
  document.body.appendChild(container)

  // 创建组件实例，传递 app 的 provide
  const vnode = createVNode(MessageBoxComponent, {
    myProvide: () => {} // 不再需要 myProvide，因为已经通过 provide/inject 模式
  })
  
  render(vnode, container)
  messageBoxInstance = vnode.component?.exposed
  
  return messageBoxInstance
}

/**
 * 创建 MessageBox API
 */
function createMessageBoxAPI(app: App): MessageBoxAPI {
  return {
    /**
     * 确认对话框
     */
    async confirm(options: ConfirmOptions): Promise<boolean> {
      const instance = createMessageBoxInstance(app)
      
      return new Promise((resolve) => {
        if (instance && instance.show) {
          instance.show({
            ...options,
            onConfirm: () => {
              options.onConfirm?.()
              resolve(true)
            },
            onCancel: () => {
              options.onCancel?.()
              resolve(false)
            }
          })
        } else {
          // 降级到原生 confirm
          resolve(window.confirm(options.content))
        }
      })
    },

    /**
     * 提示对话框
     */
    async alert(content: string, title?: string): Promise<void> {
      const instance = createMessageBoxInstance(app)
      
      return new Promise((resolve) => {
        if (instance && instance.show) {
          instance.show({
            title: title || '提示',
            content,
            confirmText: '确定',
            onConfirm: () => resolve()
          })
        } else {
          // 降级到原生 alert
          window.alert(title ? `${title}\n${content}` : content)
          resolve()
        }
      })
    }
  }
}

/**
 * MessageBox 插件
 * 
 * @example
 * // main.ts
 * import MessageBoxPlugin from '@/plugins/messageBox/plugin'
 * app.use(MessageBoxPlugin)
 * 
 * // 组件中使用
 * import { useMessageBox } from '@/plugins/messageBox'
 * const messageBox = useMessageBox()
 * 
 * const confirmed = await messageBox.confirm({
 *   content: '确认删除吗？',
 *   confirmText: '删除',
 *   cancelText: '取消'
 * })
 */
export default {
  install(app: App) {
    const messageBoxAPI = createMessageBoxAPI(app)
    
    // 使用 provide 提供 MessageBox API
    app.provide(MessageBoxKey, messageBoxAPI)
    
    console.log('✅ MessageBox 插件已安装 (Vue 3 模式)')
  }
}


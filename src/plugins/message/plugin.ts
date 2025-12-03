/**
 * Message 插件 - Vue 3 实现
 * 使用 provide/inject 模式，符合 Vue 3 最佳实践
 */

import { App, createVNode, render } from 'vue'
import MessageComponent from './index.vue'
import { MessageKey, MessageAPI, MessageConfig } from './composable'

let counts = 0
let messageInstance: any = null

/**
 * 创建 Message 实例
 */
function createMessageInstance() {
  if (messageInstance) {
    return messageInstance
  }

  // 创建容器
  const container = document.createElement('div')
  container.className = 'custom-message-container'
  document.body.appendChild(container)

  // 创建组件实例
  const vnode = createVNode(MessageComponent)
  render(vnode, container)
  
  // 对于 Options API 组件，直接访问组件实例的 proxy（这是响应式的）
  const componentInstance = vnode.component
  if (componentInstance && componentInstance.proxy) {
    const proxy = componentInstance.proxy as any // 使用 any 类型断言，因为 Options API 的 data 属性是动态的
    messageInstance = {
      get msgOueue() {
        return proxy.msgOueue || []
      },
      set msgOueue(value) {
        proxy.msgOueue = value
      },
      onClose(uid?: string | number) {
        if (proxy.onClose) {
          proxy.onClose(uid)
        }
      }
    }
  }
  
  return messageInstance
}

/**
 * HEX 转 RGBA
 */
function hexToRgb(hex: string, opacity: number = 1): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${opacity})`
}

/**
 * 创建 Message API
 */
function createMessageAPI(): MessageAPI {
  const instance = createMessageInstance()

  const show = (config: MessageConfig) => {
    if (!instance) {
      console.warn('Message instance not found')
      return
    }

    counts++
    const uid = counts // 使用数字类型作为 UID

    // 获取 msgOueue 数组（创建新数组以确保响应式更新）
    const msgQueue = [...(instance.msgOueue || [])]
    
    if (msgQueue.length > 5) {
      msgQueue.shift()
    }

    msgQueue.push({ 
      uid: uid, 
      config: {
        uid: String(uid),
        ...config
      }
    })
    
    // 更新 msgOueue（通过 setter，这会触发 Vue 的响应式更新）
    instance.msgOueue = msgQueue

    // 设置自动关闭定时器
    const timer = setTimeout(() => {
      if (instance.onClose) {
        // 传递 UID 以便关闭正确的消息
        instance.onClose(uid)
      }
    }, config.duration || 3000)
    
    // 存储定时器引用（可选，用于清理）
    if (msgQueue[msgQueue.length - 1]) {
      msgQueue[msgQueue.length - 1]._timer = timer
    }
  }

  return {
    success(content: string, duration?: number) {
      show({
        content,
        color: '#67C23A',
        background: hexToRgb('#e1f3d8'),
        icon: 'el-icon-success',
        borderColor: '#67C23A',
        duration
      })
    },

    error(content: string, duration?: number) {
      show({
        content,
        color: '#F56C6C',
        background: hexToRgb('#fde2e2'),
        icon: 'el-icon-error',
        borderColor: '#F56C6C',
        duration
      })
    },

    warning(content: string, duration?: number) {
      show({
        content,
        color: '#E6A23C',
        background: hexToRgb('#ffdaa4'),
        icon: 'el-icon-warning',
        borderColor: '#E6A23C',
        duration
      })
    },

    info(content: string, duration?: number) {
      show({
        content,
        color: '#303133',
        background: hexToRgb('#909399'),
        icon: 'el-icon-info',
        borderColor: '#303133',
        duration
      })
    },

    show
  }
}

/**
 * Message 插件
 * 
 * @example
 * // main.ts
 * import MessagePlugin from '@/plugins/message/plugin'
 * app.use(MessagePlugin)
 * 
 * // 组件中使用
 * import { useMessage } from '@/plugins/message'
 * const message = useMessage()
 * message.success('成功')
 */
export default {
  install(app: App) {
    const messageAPI = createMessageAPI()
    
    // 使用 provide 提供 Message API
    app.provide(MessageKey, messageAPI)
    
    console.log('✅ Message 插件已安装 (Vue 3 模式)')
  }
}


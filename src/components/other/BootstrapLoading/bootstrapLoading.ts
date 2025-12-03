import { createApp, type App } from 'vue'
import BootstrapLoading from '@/components/other/BootstrapLoading/index.vue'

export interface LoadingConfig {
  message?: string
  subtitle?: string
  progress?: number
  showText?: boolean
  showProgress?: boolean
  showDetails?: boolean
  currentStep?: string
  startTime?: number
}

export class BootstrapLoadingManager {
  private app: App | null = null
  private loadingVisible = false
  private loadingConfig: LoadingConfig = {
    message: '正在初始化应用...',
    subtitle: '请耐心等待...',
    progress: 0,
    showText: false,
    showProgress: false,
    showDetails: false,
    currentStep: '准备中',
    startTime: Date.now()
  }

  constructor() {
    this.startTime = Date.now()
  }

  private startTime: number = Date.now()

  // 显示加载界面
  show(config?: Partial<LoadingConfig>) {
    if (this.app) {
      this.hide()
    }

    // 更新配置
    if (config) {
      this.loadingConfig = {
        ...this.loadingConfig,
        ...config,
        startTime: this.startTime
      }
    }

    this.loadingVisible = true

    // 创建独立的Vue应用实例
    this.app = createApp(BootstrapLoading, {
      visible: this.loadingVisible,
      message: this.loadingConfig.message,
      subtitle: this.loadingConfig.subtitle,
      progress: this.loadingConfig.progress,
      showText: this.loadingConfig.showText,
      showProgress: this.loadingConfig.showProgress,
      showDetails: this.loadingConfig.showDetails,
      currentStep: this.loadingConfig.currentStep,
      startTime: this.loadingConfig.startTime
    })

    // 挂载到临时容器
    const container = document.createElement('div')
    container.id = 'bootstrap-loading-container'
    document.body.appendChild(container)
    this.app.mount(container)

    console.log('✅ 加载界面已显示')
  }

  // 隐藏加载界面
  hide() {
    if (this.app) {
      this.app.unmount()
      const container = document.getElementById('bootstrap-loading-container')
      if (container) {
        container.remove()
      }
      this.app = null
    }
    this.loadingVisible = false
    console.log('✅ 加载界面已隐藏')
  }

  // 更新加载消息 - 直接更新DOM，不重新创建应用
  updateMessage(message: string, subtitle?: string) {
    this.loadingConfig.message = message
    if (subtitle) {
      this.loadingConfig.subtitle = subtitle
    }
    
    // 直接更新DOM元素
    this.updateDOM()
  }

  // 更新进度 - 直接更新DOM，不重新创建应用
  updateProgress(progress: number, message?: string) {
    this.loadingConfig.progress = Math.min(100, Math.max(0, progress))
    if (message) {
      this.loadingConfig.message = message
    }
    
    // 直接更新DOM元素
    this.updateDOM()
  }

  // 更新当前步骤 - 直接更新DOM，不重新创建应用
  updateStep(step: string, progress?: number) {
    this.loadingConfig.currentStep = step
    if (progress !== undefined) {
      this.loadingConfig.progress = progress
    }
    
    // 直接更新DOM元素
    this.updateDOM()
  }

  // 切换详细信息显示 - 直接更新DOM，不重新创建应用
  toggleDetails(show?: boolean) {
    this.loadingConfig.showDetails = show !== undefined ? show : !this.loadingConfig.showDetails
    
    // 直接更新DOM元素
    this.updateDOM()
  }

  // 直接更新DOM元素，避免重新创建应用实例
  private updateDOM() {
    if (!this.loadingVisible || !this.app) return

    // 更新文本内容 - 修复类型错误
    const messageEl = document.querySelector('#bootstrap-loading .loading-text')
    if (messageEl) {
      messageEl.textContent = this.loadingConfig.message || '' // 处理 undefined
    }

    const subtitleEl = document.querySelector('#bootstrap-loading .loading-subtitle')
    if (subtitleEl) {
      subtitleEl.textContent = this.loadingConfig.subtitle || '' // 处理 undefined
    }

    // 更新进度条 - 修复类型错误
    const progressBarEl = document.querySelector('#bootstrap-loading .loading-progress-bar') as HTMLElement
    if (progressBarEl) {
      progressBarEl.style.width = `${this.loadingConfig.progress || 0}%` // 处理 undefined
    }

    // 更新详细信息
    const detailsEl = document.querySelector('#bootstrap-loading .loading-details') as HTMLElement
    if (detailsEl) {
      if (this.loadingConfig.showDetails) {
        detailsEl.style.display = 'block'
        // 更新详细信息内容
        const durationEl = detailsEl.querySelector('.detail-value')
        if (durationEl) {
          durationEl.textContent = `${Date.now() - this.startTime}ms`
        }
        
        const stepEl = detailsEl.querySelectorAll('.detail-value')[1]
        if (stepEl) {
          stepEl.textContent = this.loadingConfig.currentStep || '' // 处理 undefined
        }
      } else {
        detailsEl.style.display = 'none'
      }
    }
  }

  // 获取当前配置
  getConfig(): LoadingConfig {
    return { ...this.loadingConfig }
  }

  // 获取启动耗时
  getDuration(): number {
    return Date.now() - this.startTime
  }

  // 重置配置
  reset() {
    this.loadingConfig = {
      message: '正在初始化应用...',
      subtitle: '请耐心等待...',
      progress: 0,
      showText: false,
      showProgress: false,
      showDetails: false,
      currentStep: '准备中',
      startTime: this.startTime
    }
  }
}

// 创建全局实例
export const bootstrapLoading = new BootstrapLoadingManager()

// 便捷方法
export const showBootstrapLoading = (config?: Partial<LoadingConfig>) => {
  bootstrapLoading.show(config)
}

export const hideBootstrapLoading = () => {
  bootstrapLoading.hide()
}

export const updateBootstrapLoading = (config: Partial<LoadingConfig>) => {
  if (config.message) bootstrapLoading.updateMessage(config.message, config.subtitle)
  if (config.progress !== undefined) bootstrapLoading.updateProgress(config.progress, config.message)
  if (config.currentStep) bootstrapLoading.updateStep(config.currentStep, config.progress)
  if (config.showDetails !== undefined) bootstrapLoading.toggleDetails(config.showDetails)
}
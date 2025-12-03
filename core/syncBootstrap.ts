/**
 * 应用启动器 - 统一启动流程
 * 
 * 功能特性：
 * - ✅ 加载动画（bootstrapLoading）- 可配置开关
 * - ✅ Ethereum 钱包检测
 * - ✅ 错误监听和超时检测
 * - ✅ 性能监控和分析
 * - ✅ 被动事件监听器配置
 * - ✅ 合约配置动态加载
 * 
 * @author BatchTransfer Team
 * @version 2.0.0
 */
import { bootstrapLoading, type LoadingConfig } from '@/components/other/BootstrapLoading/bootstrapLoading'
import { setupPassiveEventListeners } from './utils'

/**
 * 启动配置选项
 */
export interface BootstrapOptions {
  /** 是否显示加载动画（整体开关） */
  showLoading?: boolean
  /** 是否显示文字提示（主标题 + 副标题） */
  showText?: boolean
  /** 是否显示进度条（0-100%） */
  showProgress?: boolean
  /** 是否显示详细信息（启动耗时、当前步骤） */
  showDetails?: boolean
  /** 是否启用 VConsole（仅开发环境生效） */
  enableVConsole?: boolean
  /** 是否显示启动步骤耗时分析（性能调试用） */
  showPerformanceAnalysis?: boolean
}

export class SyncBootstrap {
  private startTime: number = 0
  private options: BootstrapOptions
  private stepTimes: Map<string, number> = new Map()  // 记录每个步骤的耗时

  constructor(options?: BootstrapOptions) {
    this.startTime = Date.now()
    
    // 判断 enableVConsole 是否由用户显式配置
    const userSetVConsole = options?.enableVConsole !== undefined
    
    // 默认配置（极简模式）
    this.options = {
      showLoading: true,                    // 默认显示加载动画
      showText: false,                      // 默认不显示文字提示
      showProgress: false,                  // 默认不显示进度条
      showDetails: false,                   // 默认不显示详细信息
      enableVConsole: import.meta.env.DEV,  // 开发环境默认启用，生产环境默认关闭
      showPerformanceAnalysis: false,       // 默认不显示性能分析（需要时手动开启）
      ...options
    }
    
    // 如果用户没有显式配置 enableVConsole，且是生产环境，则强制关闭
    if (!userSetVConsole && import.meta.env.PROD) {
      this.options.enableVConsole = false
    }
    
    console.log('🚀 同步模式启动 - 时间:', new Date().toLocaleString())
    console.log('📋 启动配置:', {
      环境模式: import.meta.env.DEV ? '开发环境 🛠️' : '生产环境 🚀',
      显示加载动画: this.options.showLoading ? '✅' : '❌',
      显示文字提示: this.options.showText ? '✅' : '❌',
      显示进度条: this.options.showProgress ? '✅' : '❌',
      显示详细信息: this.options.showDetails ? '✅' : '❌',
      启用VConsole: this.options.enableVConsole 
        ? (userSetVConsole ? '✅ (用户配置)' : '✅ (自动)') 
        : '❌',
      性能分析: this.options.showPerformanceAnalysis ? '✅' : '❌'
    })
  }

  // 更新加载步骤（仅在启用时）
  private updateLoadingStep(step: string, progress?: number) {
    // 记录步骤耗时
    const now = Date.now()
    const stepTime = now - this.startTime
    this.stepTimes.set(step, stepTime)
    
    if (this.options.showLoading) {
      bootstrapLoading.updateStep(step, progress)
    }
  }

  // 更新加载消息（仅在启用时）
  private updateLoadingMessage(message: string, subtitle?: string) {
    if (this.options.showLoading) {
      bootstrapLoading.updateMessage(message, subtitle)
    }
  }

  // 隐藏加载界面（仅在启用时）
  private hideLoading() {
    if (this.options.showLoading) {
      bootstrapLoading.hide()
    }
  }

  // 初始化VConsole
  private async initVConsole() {
    // 1. 检查用户配置
    if (!this.options.enableVConsole) {
      console.log('⚠️ VConsole 已在配置中禁用')
      return
    }
    
    // 2. 生产环境需要额外检查环境变量
    if (import.meta.env.PROD) {
      // 生产环境默认禁用，除非显式启用
      const enableInProd = import.meta.env.VITE_ENABLE_VCONSOLE === 'true'
      if (!enableInProd) {
        console.log('🚫 生产环境，VConsole 已禁用（如需启用，请设置 VITE_ENABLE_VCONSOLE=true）')
        return
      }
      console.log('⚠️ 生产环境下启用了 VConsole（调试模式）')
    }

    try {
      console.log('🔧 正在初始化 VConsole...')
      
      // 方法1: 直接导入（修复 vite 配置后应该可以工作）
      const VConsoleModule: any = await import('vconsole')
      const VConsole = VConsoleModule.default || VConsoleModule
      
      if (VConsole && typeof VConsole === 'function') {
        const vConsole = new VConsole({
          theme: 'dark',
          defaultPlugins: ['system', 'network', 'element', 'storage'],
          maxLogNumber: 1000
        })
        
      console.log('✅ VConsole 初始化完成')
        console.log('💡 提示: 点击右下角绿色按钮打开 VConsole')
        
        // 存储到 window，方便全局访问
        ;(window as any).vConsole = vConsole
        return
      }
      
      console.warn('⚠️ VConsole 导入失败，尝试备用方案...')
      console.log('📦 模块信息:', { 
        hasDefault: !!VConsoleModule.default,
        type: typeof VConsoleModule,
        keys: Object.keys(VConsoleModule).slice(0, 5)
      })
      
    } catch (error: any) {
      console.error('❌ VConsole 初始化失败:', error.message)
      console.log('💡 可能原因: Vite 配置中 vconsole 被排除，已修复配置，请重启开发服务器')
    }
  }

  // 等待 ethereum 就绪
  private async waitForEthereum() {
    return new Promise((resolve, reject) => {
      const maxWaitTime = 5000
      const startTime = Date.now()
      
      const checkEthereum = () => {
        if (window.ethereum) {
          console.log('✅ Ethereum provider 已就绪')
          resolve(true)
          return
        }
        
        if (Date.now() - startTime > maxWaitTime) {
          console.warn('⚠️ Ethereum provider 等待超时，继续启动应用')
          resolve(false)
          return
        }
        
        setTimeout(checkEthereum, 100)
      }
      
      checkEthereum()
    })
  }
  
  // 设置错误监听
  private setupErrorListeners() {
    let isAppMounted = false
    let appMounted = false

    window.addEventListener('error', (event) => {
      if (!isAppMounted) {
        console.error('❌ 应用启动错误:', event.error)
      } else {
        console.error('⚠️ 页面运行时错误:', event.error)
      }
    })

    window.addEventListener('unhandledrejection', (event) => {
      if (!isAppMounted) {
        console.error('❌ 应用启动Promise错误:', event.reason)
      } else {
        console.error('⚠️ 页面运行时Promise错误:', event.reason)
      }
    })

    setTimeout(() => {
      if (!appMounted) {
        console.error('⏰ 应用启动超时')
        this.showTimeoutError()
      }
    }, 10000)

    return { 
      isAppMounted: () => isAppMounted, 
      appMounted: () => appMounted, 
      setMounted: () => { isAppMounted = true; appMounted = true; } 
    }
  }

  // 显示超时错误页面
  private showTimeoutError() {
    this.hideLoading()
    const timeoutDuration = Date.now() - this.startTime
    document.getElementById('app')!.innerHTML = `
      <div style="padding: 20px; color: white; background: #141414; height: 100vh; display: flex; align-items: center; justify-content: center; flex-direction: column;">
        <h1 style="color: #E79A3D;">应用启动超时</h1>
        <p style="text-align: center;">应用在10秒内没有正常启动，请检查网络连接或刷新页面</p>
        <div style="background: #2a2a2a; padding: 15px; border-radius: 8px; margin: 20px 0; font-size: 12px; text-align: left; max-width: 500px;">
          <div><strong>启动耗时:</strong> ${timeoutDuration}ms</div>
          <div><strong>超时时间:</strong> 10秒</div>
        </div>
        <button onclick="location.reload()" style="padding: 10px 20px; background: #E79A3D; color: white; border: none; border-radius: 4px; cursor: pointer;">重新加载</button>
      </div>
    `
  }

  // 显示启动失败错误页面
  private showStartupError(error: any) {
    this.hideLoading()
    const totalTime = Date.now() - this.startTime
    document.getElementById('app')!.innerHTML = `
      <div style="padding: 20px; color: white; background: #141414; height: 100vh; display: flex; align-items: center; justify-content: center; flex-direction: column;">
        <h1 style="color: #E79A3D;">应用启动失败</h1>
        <p style="text-align: center;">${error.message}</p>
        <div style="background: #2a2a2a; padding: 15px; border-radius: 8px; margin: 20px 0; font-size: 12px; text-align: left; max-width: 500px;">
          <div><strong>启动耗时:</strong> ${totalTime}ms</div>
          <div><strong>错误类型:</strong> ${error.name}</div>
          <div><strong>时间:</strong> ${new Date().toLocaleString()}</div>
          <div><strong>堆栈:</strong> ${error.stack}</div>
        </div>
        <button onclick="location.reload()" style="padding: 10px 20px; background: #E79A3D; color: white; border: none; border-radius: 4px; cursor: pointer;">重新加载</button>
      </div>
    `
  }

  // 性能分析
  private logPerformanceAnalysis() {
    const totalTime = Date.now() - this.startTime
    const rating = totalTime < 1000 ? '优秀 🌟' : totalTime < 3000 ? '良好 ✅' : totalTime < 5000 ? '一般 ⚠️' : '较慢 ❌'
    
    console.log(`🎉 应用启动完成！总耗时: ${totalTime}ms`)
    console.log('📊 性能分析:', {
      总启动时间: `${totalTime}ms`,
      启动时间评级: rating,
      时间戳: new Date().toLocaleString(),
      内存使用: (performance as any).memory ? `${((performance as any).memory.usedJSHeapSize / 1048576).toFixed(2)} MB` : '不可用'
    })
    
    // 显示详细的步骤耗时分析（仅在配置启用时）
    if (this.options.showPerformanceAnalysis && this.stepTimes.size > 0) {
      console.log('📈 启动步骤耗时分析（Top 10）:')
      
      // 计算每个步骤的相对耗时
      const steps = Array.from(this.stepTimes.entries())
      const stepDetails = []
      
      for (let i = 0; i < steps.length; i++) {
        const [step, absoluteTime] = steps[i]
        const prevTime = i > 0 ? steps[i - 1][1] : 0
        const relativeTime = absoluteTime - prevTime
        
        stepDetails.push({
          排名: i + 1,
          步骤: step,
          单步耗时: `${relativeTime}ms`,
          累计耗时: `${absoluteTime}ms`,
          占比: `${((relativeTime / totalTime) * 100).toFixed(1)}%`
        })
      }
      
      // 按单步耗时排序，显示前10名
      const topSteps = stepDetails
        .sort((a, b) => parseInt(b.单步耗时) - parseInt(a.单步耗时))
        .slice(0, 10)
      
      console.table(topSteps)
      console.log('💡 提示: 要隐藏此分析，设置 showPerformanceAnalysis: false')
    }
    
    // 性能优化建议
    if (totalTime > 2000) {
      console.warn('⚠️ 启动时间较长，优化建议：')
      if (this.options.enableVConsole) {
        console.warn('  1. 禁用 VConsole: new SyncBootstrap({ enableVConsole: false })')
      }
      console.warn('  2. contract.json 已启用缓存（30分钟），刷新页面应该会更快')
      console.warn('  3. 启用性能分析查看详情: showPerformanceAnalysis: true')
    }
    
    // 性能标记
    if (performance && performance.mark) {
      performance.mark('app-bootstrap-complete')
    }
  }

  // 同步启动应用
  async bootstrap() {
    try {
      // 根据配置决定是否显示加载界面
      if (this.options.showLoading) {
      bootstrapLoading.show({
        message: '正在初始化应用...',
          subtitle: '正在准备启动环境',
        progress: 0,
          showText: this.options.showText,          // 使用配置的 showText
          showProgress: this.options.showProgress,  // 使用配置的 showProgress
          showDetails: this.options.showDetails,    // 使用配置的 showDetails
        currentStep: '准备中'
      })
      }

      // 步骤1: 初始化VConsole（仅开发环境）
      this.updateLoadingStep('🔧 初始化调试工具', 5)
      await this.initVConsole()

      // 步骤2: 等待 Ethereum 就绪
      this.updateLoadingStep('🔍 检测钱包环境', 10)
      this.updateLoadingMessage('检测 Web3 钱包', '等待 Ethereum Provider 就绪...')
      console.log('🔍 等待 Ethereum provider 就绪...')
      await this.waitForEthereum()

      // 步骤3: 设置错误监听
      this.updateLoadingStep('🛡️ 配置错误监听', 15)
      this.updateLoadingMessage('配置安全保障', '设置全局错误监听和超时检测')
      const { setMounted } = this.setupErrorListeners()

      // 步骤4: 导入 Vue 核心
      this.updateLoadingStep('📦 加载 Vue 框架', 25)
      this.updateLoadingMessage('加载核心框架', '正在导入 Vue 3 核心库...')
      console.log('📦 开始导入所有模块...')
      const { createApp } = await import('vue')
      
      // 步骤5: 导入应用组件
      this.updateLoadingStep('🎨 加载应用组件', 35)
      this.updateLoadingMessage('加载应用组件', '正在导入 App.vue...')
      const App = await import('@/App.vue')
      
      // 步骤6: 导入路由
      this.updateLoadingStep('🚦 加载路由配置', 45)
      this.updateLoadingMessage('配置路由系统', '正在导入 Vue Router...')
      const router = await import('@/router')
      
      // 步骤7: 导入状态管理
      this.updateLoadingStep('💾 加载状态管理', 55)
      this.updateLoadingMessage('初始化状态管理', '正在导入 Pinia Store...')
      const pinia = await import('@/store')
      
      // 步骤8: 导入国际化
      this.updateLoadingStep('🌍 加载国际化', 65)
      this.updateLoadingMessage('配置多语言支持', '正在导入 i18n...')
      const i18n = await import('@/i18n')
      
      // 步骤9: 导入工具模块
      this.updateLoadingStep('🛠️ 加载工具模块', 72)
      this.updateLoadingMessage('加载辅助工具', '正在导入 Loading、Utils、Vant...')
      const { setupLoading } = await import('@/module/loading')
      const { setupUtils } = await import('@/module/utils')
      const { Popup } = await import('vant')

      // 步骤10: 导入样式和图标
      this.updateLoadingStep('🎨 加载样式资源', 80)
      this.updateLoadingMessage('加载样式文件', '正在导入图标字体和样式...')
      await import('@/assets/iconfont/iconfont.css')

      console.log('✅ 所有模块导入完成')

      // 步骤11: 创建Vue应用
      this.updateLoadingStep('🚀 创建应用实例', 85)
      this.updateLoadingMessage('创建应用实例', '正在初始化 Vue 应用...')
      console.log('🎯 开始创建Vue应用...')
      const app = createApp(App.default)

      // 步骤12: 配置被动事件监听器
      this.updateLoadingStep('⚡ 优化性能配置', 88)
      this.updateLoadingMessage('优化性能', '配置被动事件监听器...')
      setupPassiveEventListeners()

      // 步骤13: 注册插件
      this.updateLoadingStep('🔌 注册核心插件', 90)
      this.updateLoadingMessage('注册插件', '正在注册 Router、Pinia、i18n...')
      console.log('🔌 开始注册插件...')
      app.use(Popup)
      app.use(router.default)
      app.use(pinia.default)
      
      // 步骤14: 加载运行时合约配置
      
      app.use(i18n.default)
      
      // 注册 Message 插件
      const MessagePlugin = (await import('@/plugins/message/plugin')).default
      app.use(MessagePlugin)
      
      // 注册 MessageBox 插件
      const MessageBoxPlugin = (await import('@/plugins/messageBox/plugin')).default
      app.use(MessageBoxPlugin)

      // 步骤15: 注册工具
      this.updateLoadingStep('🔧 注册辅助工具', 96)
      this.updateLoadingMessage('注册工具', '正在注册 Utils 和 Loading...')
      console.log('🛠️ 开始注册工具...')
      setupUtils(app)
      setupLoading(app)

      // 步骤16: 挂载应用（最终步骤）
      this.updateLoadingStep('✨ 启动应用', 99)
      this.updateLoadingMessage('启动应用', '正在挂载到 DOM...')
      console.log('🎯 开始挂载应用...')
      app.mount('#app')
      
      // 完成
      this.updateLoadingStep('🎉 启动完成', 100)

      // 标记应用已挂载
      setMounted()

      // 隐藏加载界面
      this.hideLoading()

      // 性能分析
      this.logPerformanceAnalysis()

    } catch (error: any) {
      const totalTime = Date.now() - this.startTime
      console.error('❌ 应用启动失败:', error)
      console.error(`⏱️ 失败时总耗时: ${totalTime}ms`)
      
      this.showStartupError(error)
    }
  }
}
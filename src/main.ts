/**
 * 应用入口文件
 * 直接使用 SyncBootstrap 启动应用
 * 
 * @version 2.0.0
 * @description 简化启动流程，移除不必要的管理层
 */

import { SyncBootstrap } from '@core/syncBootstrap'

console.log('🚀 应用启动 - 时间:', new Date().toLocaleString())


// ============================================
// 启动配置（可选，智能默认）
// ============================================
// 默认配置（不传参数时）：
//   showLoading:             true  ✅ 显示旋转加载动画
//   showText:                false ❌ 不显示文字提示
//   showProgress:            false ❌ 不显示进度条
//   showDetails:             false ❌ 不显示详细信息
//   enableVConsole:          自动  🔄 开发环境✅ / 生产环境❌（默认）
//   showPerformanceAnalysis: false ❌ 不显示性能分析表格
//
// 快速配置：
//   new SyncBootstrap()                               // 默认（极简 + 智能 VConsole）
//   new SyncBootstrap({ showText: true })             // + 显示文字
//   new SyncBootstrap({ showProgress: true })         // + 显示进度条
//   new SyncBootstrap({ showDetails: true })          // + 显示详细信息
//   new SyncBootstrap({ enableVConsole: false })      // 强制禁用 VConsole
//   new SyncBootstrap({ enableVConsole: true })       // 强制启用 VConsole（包括生产环境）
//   new SyncBootstrap({ showPerformanceAnalysis: true }) // 显示性能分析表格
//   new SyncBootstrap({ showLoading: false })         // 静默启动
//
// 完整开发模式：
//   new SyncBootstrap({
//     showLoading: true,
//     showText: true,
//     showProgress: true,
//     showDetails: true,
//     enableVConsole: true  // 可选，开发环境默认已启用
//   })
//
// ============================================

// 创建并启动应用
// 
// 性能优化提示：
// 如果启动时间 > 3000ms，建议：
// 1. 禁用 VConsole（可节省 1-2 秒）
//    const bootstrap = new SyncBootstrap({ enableVConsole: false })
//
// 2. 或使用默认配置，刷新后会显示性能分析表格
//
const bootstrap = new SyncBootstrap({
  enableVConsole: false,            // ✅ 启用 VConsole（用于调试）
  // showPerformanceAnalysis: true   // 不显示性能分析表格（默认）
})
bootstrap.bootstrap()

export { }

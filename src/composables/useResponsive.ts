/**
 * 响应式布局 Composable
 * 替代原来的 hook_compute.ts
 */

import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useAppStore } from '@/store/modules/app'

export function useResponsive() {
  const appStore = useAppStore()
  const width = ref(window.innerWidth)
  
  // 断点定义
  const breakpoints = {
    xs: 0,    // 手机
    sm: 640,  // 小型设备
    md: 768,  // 平板
    lg: 1024, // 小型桌面
    xl: 1280, // 桌面
    '2xl': 1536 // 大屏
  }
  
  // 是否为 PC
  const isPc = computed(() => width.value >= breakpoints.lg)
  
  // 是否为移动端
  const isMobile = computed(() => width.value < breakpoints.md)
  
  // 是否为平板
  const isTablet = computed(() => 
    width.value >= breakpoints.md && width.value < breakpoints.lg
  )
  
  // 主内容区宽度
  const mainWidth = computed(() => {
    if (width.value < breakpoints.md) return '100%'
    if (width.value < breakpoints.xl) return '800px'
    return '1000px'
  })
  
  // 容器内边距
  const containerPadding = computed(() => {
    if (width.value < breakpoints.md) return '12px'
    if (width.value < breakpoints.lg) return '20px'
    return '40px'
  })
  
  // 处理窗口大小变化
  const handleResize = () => {
    width.value = window.innerWidth
    appStore.setScreenWidth(window.innerWidth)
  }
  
  onMounted(() => {
    handleResize()
    window.addEventListener('resize', handleResize)
  })
  
  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
  })
  
  return {
    width,
    isPc,
    isMobile,
    isTablet,
    mainWidth,
    containerPadding,
    breakpoints
  }
}


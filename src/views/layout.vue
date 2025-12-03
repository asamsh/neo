<template>
    <div class="layout" :class="cssFilter">
        <!-- PC端：侧边栏导航 -->
        <Sidebar v-if="showSidebar" ref="sidebarRef" @collapse-change="sidebarCollapsed = $event" />
        
        <!-- PC端：顶部导航栏 -->
        <TopNavBar v-if="showSidebar" :sidebar-collapsed="sidebarCollapsed" />
        
        <!-- 主内容区域 -->
        <div 
            class="main-content" 
            :class="{ 
                'with-sidebar': showSidebar, 
                'with-sidebar-collapsed': showSidebar && sidebarCollapsed,
                'with-tabbar': isMobile && showTabBar,
                'mobile': isMobile,
                'pc': isPc
            }"
        >
            <router-view></router-view>
        </div>
        
        <!-- 移动端：底部 Tab 导航 -->
        <BottomTabBar v-if="isMobile && showTabBar" />
    </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import cookie from '@/utils/browser/cookie'
import { useAppStore } from '@/store/modules/app'
import { useResponsive } from '@/composables'
import Sidebar from '@/components/layout/Sidebar.vue'
import TopNavBar from '@/components/layout/TopNavBar.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'

const AppStore = useAppStore()
const route = useRoute()
const { screenWidth, cssFilter } = storeToRefs(AppStore)
const { setWaiting, setScreenWidth } = AppStore
const { isMobile, isPc } = useResponsive()

const sidebarRef = ref<InstanceType<typeof Sidebar> | null>(null)
const sidebarCollapsed = ref(false)

// 侧边栏折叠状态通过事件更新，不需要 watch

// 不需要显示底部 Tab 的页面
// 1. 登录、注册等页面
// 2. 二级页面（从主页面进入的子页面），如账户信息、账户余额、交易记录、KYC状态等
// 注意：主页面（如卡片列表、个人中心）需要显示底部操作栏
const hideTabBarPaths = ['/user/login', '/user/register']
const showTabBar = computed(() => {
    // 登录/注册页面不显示
    if (hideTabBarPaths.includes(route.path)) {
        return false
    }
    // 需要登录但未登录的页面不显示
    if (route.meta?.isLogin === false) {
        return false
    }
    // 主页面（首页、卡片列表、个人中心）需要显示底部操作栏
    const mainPages = ['/index', '/cards', '/user/profile']
    if (mainPages.includes(route.path)) {
        return true
    }
    // 其他二级页面不显示底部操作栏
    // 包括：账户信息、账户余额、交易记录、KYC状态、卡片详情、订购虚拟卡等
    return false
})

// 需要显示侧边栏和顶部导航栏的页面（已登录页面）
const showSidebar = computed(() => {
    return isPc.value && route.meta?.isLogin !== false
})

onMounted(async () => {
    if (route.query.address) cookie.set('Invcode', route.query.address)
    else cookie.set('Invcode', '')
    setWaiting(false)
    handleResize()
    window.addEventListener('resize', handleResize)
})

const handleResize = () => {
    screenWidth.value = window.innerWidth
    setScreenWidth(window.innerWidth)
}
</script>

<style lang="scss" scoped>
.layout {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: transparent;
    position: relative;
    overflow: hidden;

    &::before,
    &::after {
        content: '';
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 0;
    }

    &::before {
        background: radial-gradient(90% 80% at 20% 15%, rgba(34, 211, 238, 0.18), transparent 55%),
                    radial-gradient(70% 70% at 75% 10%, rgba(14, 165, 233, 0.18), transparent 50%),
                    radial-gradient(80% 80% at 70% 70%, rgba(249, 115, 22, 0.12), transparent 45%);
        filter: blur(28px);
        opacity: 0.8;
    }

    &::after {
        background-image: linear-gradient(120deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
                          linear-gradient(210deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
        background-size: 120px 120px;
        mask-image: radial-gradient(circle at 50% 40%, rgba(0,0,0,0.35), transparent 60%);
        opacity: 0.35;
    }

    .main-content {
        flex: 1;
        transition: margin-left 0.3s;
        box-sizing: border-box;
        min-height: calc(100vh - 105px);
        position: relative;
        z-index: 1;

        // PC端：为侧边栏和顶部导航栏预留空间
        &.with-sidebar {
            margin-top: 72px;
            padding: 32px 36px 48px;
            transition: margin-left 0.3s;
            margin-left: 240px; // 默认展开状态
            min-height: calc(100vh - 48px);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-start;
            
            // 侧边栏折叠时的样式（嵌套选择器，优先级更高）
            &.with-sidebar-collapsed {
                margin-left: 72px;
            }

            // PC端统一内容容器样式 - 确保内容居中
            > * {
                width: 100%;
                max-width: 1280px;
                margin-left: auto;
                margin-right: auto;
                box-sizing: border-box;
            }
        }

        // 移动端样式（无侧边栏的页面）
        &.mobile:not(.with-sidebar) {
            padding-top: 56px;
            padding-left: 12px;
            padding-right: 12px;
            width: 100%;
            box-sizing: border-box;
            min-height: calc(100vh - 105px);
        }

        // 移动端：为底部 Tab 导航预留空间
        &.with-tabbar {
            min-height: calc(100vh - 48px - 57px);
            padding-bottom: 68px;
        }
    }

    ::v-deep(.content) {
        flex: 1;
        padding-left: 12px;
        padding-right: 12px;
        box-sizing: border-box;
        -ms-overflow-style: none; //IE 10+ 隐藏滚动条
        overflow: -moz-scrollbars-none; //Firefox 隐藏滚动条
    }
}
</style>

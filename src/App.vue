<template>
    <transition name="modal">
        <Waiting v-show="isWaiting"></Waiting>
    </transition>
    <transition name="modal">
        <Loading v-show="isLoading"></Loading>
    </transition>
    <RouterView v-if="isRouterAlive" />
</template>

<script setup lang="ts">
import piniaInstance from '@/store/pinia-instance';
import { useAppStore } from '@/store/index';

const AppStore = useAppStore(piniaInstance);
const { isLoading, isWaiting } = storeToRefs(AppStore);
const { setLoading, set_errorPopUpShow } = AppStore;
const isRouterAlive = ref(true);
const router = useRouter();

// 全局刷新函数
const reload = async (showLoading: boolean = false) => {
    try {
        console.log('开始全局刷新');
        if (showLoading) setLoading(true);
        // 刷新路由
        isRouterAlive.value = false;
        // 等待DOM更新后重新创建
        await nextTick();
        isRouterAlive.value = true;
        
        console.log('全局刷新完成');
    } catch (error) {
        console.error('全局刷新失败:', error);
    } finally {
        if (showLoading) setLoading(false);
    }
};

provide('reload', reload);

// 页面可见性变化处理
const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
        setTimeout(async () => {
            try {
            } catch (error) {
                console.error('页面可见性变化时重新初始化失败:', error);
            }
        }, 100);
    } else {
    }
};

onMounted(async () => {
    try {
        console.log('App.vue onMounted 开始执行');
        set_errorPopUpShow(false);
        setLoading(false);
        
        // 等待一个 tick，确保路由稳定
        await nextTick();
        
        const currentRoute = router.currentRoute.value;
        console.log('App.vue 当前路由:', currentRoute.name || currentRoute.path);
        // 移除 router.push('/')，避免刷新时跳转到首页
        // router.push('/');
        // 添加页面可见性监听
        document.addEventListener('visibilitychange', handleVisibilityChange);
    } catch (error) {
    }
});

// 组件卸载时清理事件监听器
onUnmounted(() => {
    try {
        console.log('App.vue onUnmounted 开始清理');
        document.removeEventListener('visibilitychange', handleVisibilityChange);
    } catch (error) {
        console.error('清理事件监听器失败:', error);
    }
});
</script>

<!-- CSS 文件使用单独的 style 标签引入 -->
<style>
@import '@/assets/styles/index.css';
@import '@/assets/styles/animation.css';
@import '@/assets/styles/font.css';
</style>

<!-- SCSS 文件使用另一个 style 标签 -->
<style lang="scss">
// @use 必须在最前面（SCSS 规则要求）
// 全局引入工具类样式（非 scoped，避免在每个组件中重复打包）
@use '@/assets/styles/utilities.scss' as *;

// 全局引入基础样式
@use '@/assets/styles/base.scss' as *;

#app {
    width: 100%;
    min-height: 100vh;
    background: radial-gradient(140% 120% at 50% 0%, rgba(34, 211, 238, 0.08), rgba(14, 165, 233, 0)) ,
                radial-gradient(120% 140% at 80% 20%, rgba(249, 115, 22, 0.08), rgba(15, 23, 42, 0.6)),
                linear-gradient(180deg, rgba(4, 7, 16, 0.9), rgba(4, 7, 16, 0.95));
    color: var(--font-color1);
}

// 注意：已移除未使用的 .wraps 样式（代码中未找到使用）
</style>

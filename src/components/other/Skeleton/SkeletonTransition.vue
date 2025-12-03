<template>
  <div class="skeleton-transition-container">
    <!-- 骨架屏 -->
    <transition name="skeleton-fade" appear>
      <Skeleton v-if="loading" :groups="groups" :animated="animated" :theme="theme"
        :customColor="customColor" :staggered="staggered" />
    </transition>

    <!-- 真实内容 -->
    <transition name="content-fade" appear>
      <div v-if="!loading" class="real-content">
        <slot name="content"></slot>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import Skeleton from './index.vue'
import type { SkeletonGroup } from './index.vue'

export interface SkeletonTransitionProps {
  loading: boolean
  groups: SkeletonGroup[]
  animated?: boolean
  theme?: 'gray' | 'blue' | 'green' | 'purple' | 'custom'
  customColor?: {
    base: string
    highlight: string
  }
  transitionDuration?: number
  staggered?: boolean
}

const props = withDefaults(defineProps<SkeletonTransitionProps>(), {
  animated: true,
  theme: 'gray',
  customColor: () => ({ base: '#e2e8f0', highlight: '#cbd5e1' }),
  transitionDuration: 300,
  staggered: false
})
</script>

<style lang="scss" scoped>
.skeleton-transition-container {
  position: relative;
  width: 100%;
  min-height: 50px;
}

// 骨架屏淡入淡出动画
.skeleton-fade-enter-active,
.skeleton-fade-leave-active {
  transition: opacity 0.3s ease-in-out;
}

.skeleton-fade-enter-from,
.skeleton-fade-leave-to {
  opacity: 0;
}

.skeleton-fade-enter-to,
.skeleton-fade-leave-from {
  opacity: 1;
}

// 内容淡入淡出动画
.content-fade-enter-active,
.content-fade-leave-active {
  transition: opacity 0.3s ease-in-out;
}

.content-fade-enter-from,
.content-fade-leave-to {
  opacity: 0;
}

.content-fade-enter-to,
.content-fade-leave-from {
  opacity: 1;
}

.real-content {
  width: 100%;
}
</style>


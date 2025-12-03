<template>
  <transition name="skeleton-fade" appear>
    <div v-if="visible" class="skeleton-unified" :class="{ 
      'skeleton-unified--animated': animated,
      'skeleton-unified--staggered': staggered 
    }">
      <div v-for="(group, groupIndex) in skeletonGroups" :key="groupIndex" class="skeleton-group"
        :class="group.layout" :style="getGroupStyle(group)">
        <div v-for="(item, itemIndex) in group.items" :key="itemIndex" class="skeleton-item" :class="item.type"
          :style="{ ...getItemStyle(item, group), '--item-index': itemIndex }">
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

export interface SkeletonItem {
  type: 'rect' | 'circle' | 'text'
  width?: string | number
  height?: string | number
  borderRadius?: string | number
  margin?: string
}

export interface SkeletonGroup {
  layout: 'vertical' | 'horizontal'
  items: SkeletonItem[]
  gap?: string | number
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline'
  justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly'
  wrap?: boolean
}

export interface SkeletonProps {
  groups: SkeletonGroup[]
  animated?: boolean
  theme?: 'gray' | 'blue' | 'green' | 'purple' | 'custom'
  customColor?: {
    base: string
    highlight: string
  }
  show?: boolean
  transitionDuration?: number
  staggered?: boolean  // 是否启用交错动画效果
}

const props = withDefaults(defineProps<SkeletonProps>(), {
  groups: () => [],
  animated: true,
  theme: 'gray',
  customColor: () => ({ base: '#e2e8f0', highlight: '#cbd5e1' }),
  show: true,
  transitionDuration: 300,
  staggered: false  // 默认同步动画
})

// 内部状态控制显示
const visible = ref(props.show)

// 监听 show 属性变化
watch(() => props.show, (newValue) => {
  visible.value = newValue
}, { immediate: true })

// 颜色主题配置
const colorThemes = {
  gray: { base: '#e2e8f0', highlight: '#cbd5e1' },
  blue: { base: '#dbeafe', highlight: '#bfdbfe' },
  green: { base: '#dcfce7', highlight: '#bbf7d0' },
  purple: { base: '#f3e8ff', highlight: '#e9d5ff' }
}

// 计算当前颜色
const currentColors = computed(() => {
  if (props.theme === 'custom') {
    return props.customColor
  }
  return colorThemes[props.theme] || colorThemes.gray
})

// 计算骨架屏组
const skeletonGroups = computed(() => {
  return props.groups.map(group => ({
    ...group,
    gap: group.gap || (group.layout === 'horizontal' ? '12px' : '0')
  }))
})

// 获取项目样式
const getItemStyle = (item: SkeletonItem, group: SkeletonGroup) => {
  const style: any = {}

  if (item.width) {
    style.width = typeof item.width === 'number' ? `${item.width}px` : item.width
  }

  if (item.height) {
    style.height = typeof item.height === 'number' ? `${item.height}px` : item.height
  }

  if (item.borderRadius) {
    style.borderRadius = typeof item.borderRadius === 'number' ? `${item.borderRadius}px` : item.borderRadius
  }

  if (item.margin) {
    style.margin = item.margin
  }

  // 添加动态背景色
  const colors = currentColors.value
  style.background = `linear-gradient(90deg, ${colors.base} 25%, ${colors.highlight} 50%, ${colors.base} 75%)`
  style.backgroundSize = '200% 100%'

  // 确保元素可见
  style.display = 'block'
  style.minHeight = '10px'

  // 水平布局时设置flex-shrink
  if (group.layout === 'horizontal') {
    style.flexShrink = '0'
  }

  return style
}

// 获取组样式
const getGroupStyle = (group: SkeletonGroup) => {
  const style: any = {
    gap: typeof group.gap === 'number' ? `${group.gap}px` : group.gap || '0'
  }

  if (group.layout === 'horizontal') {
    style.flexDirection = 'row'
    style.alignItems = group.align || 'center'
    style.justifyContent = group.justify || 'flex-start'
    style.flexWrap = group.wrap ? 'wrap' : 'nowrap'
  } else {
    style.flexDirection = 'column'
    style.alignItems = group.align || 'stretch'
    style.justifyContent = group.justify || 'flex-start'
  }

  return style
}
</script>

<style lang="scss" scoped>
// 淡入淡出动画
.skeleton-fade-enter-active,
.skeleton-fade-leave-active {
  transition: opacity 0.5s ease-in-out;
}

.skeleton-fade-enter-from,
.skeleton-fade-leave-to {
  opacity: 0;
}

.skeleton-fade-enter-to,
.skeleton-fade-leave-from {
  opacity: 1;
}

.skeleton-unified {
  display: flex;
  flex-direction: column;
  width: 100%;

  .skeleton-group {
    display: flex;

    &.vertical {
      flex-direction: column;
    }

    &.horizontal {
      flex-direction: row;
      align-items: center;
      flex-wrap: wrap;
    }

    .skeleton-item {
      animation: skeleton-loading 1.5s infinite;
      display: block;
      min-height: 10px;
      width: 100%;
      flex-shrink: 0;

      &.rect {
        border-radius: 4px;
      }

      &.circle {
        border-radius: 50%;
      }

      &.text {
        border-radius: 2px;
      }
    }
  }

  &--animated {
    .skeleton-item {
      animation: skeleton-loading 1.5s infinite;
    }
  }

  // 交错动画效果
  &--staggered {
    .skeleton-item {
      animation-delay: calc(var(--item-index) * 0.1s);
    }
  }
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}
</style>


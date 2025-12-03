<template>
  <div class="pagination-wrapper" :class="{ 'mobile': isMobile }">
    <!-- 总记录数信息 -->
    <div v-if="showTotal" class="pagination-info">
      共 {{ total || 0 }} 条记录
    </div>

    <!-- 分页控制 -->
    <div class="pagination-controls">
      <Mbutton 
        :value="prevText" 
        :disabled="!canGoPrev || prevLoading || nextLoading" 
        :loading="prevLoading"
        type="hollow" 
        size="small" 
        @submit="handlePrev" 
      />
      <span class="page-info">第 {{ current }} 页</span>
      <Mbutton 
        :value="nextText" 
        :disabled="!canGoNext || nextLoading || prevLoading" 
        :loading="nextLoading"
        type="hollow" 
        size="small" 
        @submit="handleNext" 
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useResponsive } from '@/composables'
import Mbutton from '@/components/common/Mbutton.vue'

interface Props {
  /** 当前页码（从1开始） */
  current: number
  /** 总记录数 */
  total?: number
  /** 每页显示数量 */
  pageSize?: number
  /** 是否还有更多数据（用于无限滚动模式） */
  hasMore?: boolean
  /** 是否显示总记录数 */
  showTotal?: boolean
  /** 上一页按钮文本 */
  prevText?: string
  /** 下一页按钮文本 */
  nextText?: string
  /** 分页模式：'normal' 传统分页，'infinite' 无限滚动模式 */
  mode?: 'normal' | 'infinite'
  /** 是否正在加载 */
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  current: 1,
  total: 0,
  pageSize: 10,
  hasMore: true,
  showTotal: true,
  prevText: '上一页',
  nextText: '下一页',
  mode: 'infinite',
  loading: false
})

const emit = defineEmits<{
  /** 页码改变事件 */
  'change': [page: number]
  /** 上一页事件 */
  'prev': []
  /** 下一页事件 */
  'next': []
}>()

const { isMobile } = useResponsive()

// 跟踪哪个按钮正在加载
const prevLoading = ref(false)
const nextLoading = ref(false)

// 监听外部 loading 变化，当外部 loading 为 false 时，清除内部 loading 状态
watch(() => props.loading, (newVal, oldVal) => {
  // 当 loading 从 true 变为 false 时，清除所有按钮的 loading 状态
  if (oldVal && !newVal) {
    prevLoading.value = false
    nextLoading.value = false
  }
})

// 监听当前页变化，延迟清除 loading 状态（确保数据加载完成）
watch(() => props.current, () => {
  // 延迟清除，确保外部 loading 状态已经更新
  setTimeout(() => {
    if (!props.loading) {
      prevLoading.value = false
      nextLoading.value = false
    }
  }, 100)
})

// 计算总页数（仅在 normal 模式下使用）
const totalPages = computed(() => {
  if (props.mode === 'normal' && props.total > 0 && props.pageSize > 0) {
    return Math.ceil(props.total / props.pageSize)
  }
  return 0
})

// 是否可以上一页
const canGoPrev = computed(() => {
  if (props.mode === 'normal') {
    return props.current > 1 && totalPages.value > 0
  }
  return props.current > 1
})

// 是否可以下一页
const canGoNext = computed(() => {
  if (props.mode === 'infinite') {
    return props.hasMore
  } else {
    // normal 模式：当前页必须小于总页数，且总页数必须大于0
    if (totalPages.value === 0) {
      return false // 如果没有数据，禁用下一页
    }
    return props.current < totalPages.value
  }
})

// 上一页
const handlePrev = () => {
  if (!canGoPrev.value || prevLoading.value || nextLoading.value) return
  prevLoading.value = true
  const newPage = props.current - 1
  emit('change', newPage)
  emit('prev')
}

// 下一页
const handleNext = () => {
  if (!canGoNext.value || nextLoading.value || prevLoading.value) return
  nextLoading.value = true
  const newPage = props.current + 1
  emit('change', newPage)
  emit('next')
}
</script>

<style scoped lang="scss">
.pagination-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  flex-shrink: 0;

  &.mobile {
    flex-direction: column;
    gap: 12px;
  }

  .pagination-info {
    font-size: 13px;
    color: #666;
  }

  .pagination-controls {
    display: flex;
    align-items: center;
    gap: 8px;

    .page-info {
      font-size: 13px;
      color: #333;
      padding: 0 8px;
    }

    // 为分页按钮设置默认宽度
    :deep(.mbutton) {
      min-width: 80px;
      width: auto;
    }

    // 增强禁用按钮的样式
    :deep(.mbutton.mbutton__disabled) {
      opacity: 0.8 !important;
      cursor: not-allowed !important;
      filter: grayscale(100%) !important;
      user-select: none !important;
      cursor: not-allowed !important;

      // 鼠标悬停时显示禁止样式
      &:hover {
        transform: none !important;
        box-shadow: none !important;
        cursor: not-allowed !important;
      }

      &:active {
        transform: none !important;
        cursor: not-allowed !important;
      }

      // 确保按钮内的所有元素也都显示禁止光标
      * {
        cursor: not-allowed !important;
      }
    }
  }
}

// 移动端适配
@media (max-width: 768px) {
  .pagination-wrapper {
    padding-top: 16px;

    .pagination-info {
      font-size: 12px;
      width: 100%;
      text-align: center;
    }

    .pagination-controls {
      width: 100%;
      justify-content: center;

      .page-info {
        font-size: 12px;
      }
    }
  }
}
</style>

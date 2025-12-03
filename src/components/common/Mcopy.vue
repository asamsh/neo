<template>
  <div class="copy-component" :class="{
    'copied': copied,
    'disabled': disabled
  }" @click="handleCopy">
    <Micon v-if="showIcon" :type="iconType" :color="iconColor" :size="iconSize" />
    <span v-if="showText" class="copy-text">
      {{ copied ? computedCopiedText : computedCopyText }}
    </span>
    <slot v-if="!showText && $slots.default"></slot>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import naiveUI from '@/utils/ui/naiveUI'
import { t } from '@/i18n'
import { writeText } from 'clipboard-polyfill'

// 定义更精确的类型
type IconSize = number | [number, number]

interface Props {
  value: string
  showIcon?: boolean
  showText?: boolean
  iconType?: string
  iconColor?: string
  iconSize?: IconSize
  copyText?: string
  copiedText?: string
  successMessage?: string
  errorMessage?: string
  disabled?: boolean
}

// 使用更安全的默认值定义方式
const props = withDefaults(defineProps<Props>(), {
  showIcon: true,
  showText: true,
  iconType: 'iconfuzhi1',
  iconColor: '#909090',
  copyText: '',
  copiedText: '',
  successMessage: '',
  errorMessage: '',
  disabled: false
})

// 为 iconSize 提供计算默认值
const iconSize = computed(() => {
  return props.iconSize ?? [16, 16]
})

const emit = defineEmits<{
  copy: [value: string]
  success: [value: string]
  error: [error: Error]
}>()

const copied = ref(false)

// 响应式计算属性 - 确保翻译文本会随语言切换更新
const computedCopyText = computed(() => {
  return props.copyText || t('lang.复制')
})

const computedCopiedText = computed(() => {
  return props.copiedText || t('lang.已复制')
})

const computedSuccessMessage = computed(() => {
  return props.successMessage || t('lang.复制成功')
})

const computedErrorMessage = computed(() => {
  return props.errorMessage || t('lang.复制失败')
})

// 使用 clipboard-polyfill
const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await writeText(text)
    return true
  } catch (error) {
    console.error('复制失败:', error)
    return false
  }
}

const handleCopy = async () => {
  if (props.disabled) return

  // 检查复制内容是否为空
  if (!props.value || props.value.trim() === '') {
    naiveUI.message.warning(t('lang.无内容可复制'))
    return
  }

  try {
    const success = await copyToClipboard(props.value)
    if (success) {
      copied.value = true
      setTimeout(() => {
        copied.value = false
      }, 2000)
      naiveUI.message.success(computedSuccessMessage.value)
      emit('copy', props.value)
      emit('success', props.value)
    } else {
      throw new Error('复制失败')
    }
  } catch (error) {
    const err = error as Error
    naiveUI.message.error(computedErrorMessage.value)
    emit('error', err)
  }
}
</script>

<style lang="scss" scoped>
.copy-component {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.3s ease;
  padding: 4px 0px;
  border-radius: 4px;
  min-width: 36px;
  justify-content: center;

  span {
    color: rgba($color: #333, $alpha: 0.7);
  }
}

.copy-component:hover:not(.disabled) {
  background-color: #f5f5f5;

  span {
    color: #333 !important;
  }
}

.copy-component.copied {
  color: #52c41a;
}

.copy-component.disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.copy-text {
  user-select: none;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .copy-component {
    padding: 2px 4px;
    gap: 2px;
  }

  .copy-text {
    font-size: 12px;
  }
}
</style>
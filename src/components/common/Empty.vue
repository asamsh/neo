<template>
  <div class="empty" v-if="dataArr?.length < 1">
    <img v-if="showImg" src="@/assets/img/default/empty.png" />
    <span>{{ displayText }}</span>
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

interface Props {
  dataArr?: any[]
  description?: string
  showImg?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  dataArr: () => [],
  description: '',
  showImg: true
})

const { t } = useI18n()

// 使用 computed 确保国际化文本响应式
const displayText = computed(() => {
  return props.description || t('lang.暂无数据')
})
</script>
<style scoped lang="scss">
.empty {
  box-sizing: border-box;
  text-align: center;
  background: none;

  img {
    width: 120px;
    padding-bottom: 15px;
  }

  span {
    position: relative;
    display: block;
    top: 0;
    color: #B5B5B5;
    font-size: 12px;
  }
}
</style>

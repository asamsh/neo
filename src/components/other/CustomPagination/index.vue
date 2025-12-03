<template>
  <div class="custom-pagination">
    <button :disabled="currentPage === 1" @click="changePage(currentPage - 1)">
      <Micon type="iconfanhui" color="#fff" :size="16" />
    </button>
    <!-- <span v-for="page in displayedPages" :key="page">
            <button :class="{ active: page === currentPage }" @click="changePage(page)">
                {{ page }}
            </button>
        </span> -->
    <button :disabled="currentPage === totalPages" @click="changePage(currentPage + 1)">
      <Micon type="iconjinru" color="#fff" :size="16" />
    </button>
    <span class="page-info">{{ currentPage }} / {{ totalPages }} {{ t('lang.页') }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useAppStore } from '@/store/modules/app';
import { storeToRefs } from 'pinia';
import { t } from '@/i18n';

// Props 定义
interface Props {
  totalItems: number;
  itemsPerPage?: number;
  maxDisplayedPages?: number;
}

const props = withDefaults(defineProps<Props>(), {
  itemsPerPage: 10,
  maxDisplayedPages: 5,
});

// Emits 定义
const emit = defineEmits<{
  'page-change': [page: number];
}>();

// 响应式数据
const currentPage = ref(1);

// Store 获取语言设置
const AppStore = useAppStore();
const { language: lang } = storeToRefs(AppStore);

// 计算属性
const totalPages = computed(() => {
  return Math.ceil(props.totalItems / props.itemsPerPage);
});

const displayedPages = computed(() => {
  const half = Math.floor(props.maxDisplayedPages / 2);
  let start = currentPage.value - half;
  let end = currentPage.value + half;

  if (start < 1) {
    start = 1;
    end = Math.min(props.maxDisplayedPages, totalPages.value);
  }

  if (end > totalPages.value) {
    end = totalPages.value;
    start = Math.max(1, totalPages.value - props.maxDisplayedPages + 1);
  }

  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
});

// 方法
const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
    emit('page-change', page);
  }
};

// 监听 totalItems 变化，重置当前页
watch(() => props.totalItems, () => {
  if (currentPage.value > totalPages.value) {
    currentPage.value = 1;
  }
});

// 暴露方法给父组件（如果需要）
defineExpose({
  currentPage,
  totalPages,
  changePage,
});
</script>

<style scoped>
.custom-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

button {
  margin: 0 5px;
  border-radius: 4px;
  padding: 4px 6px;
  border: 1px solid #ddd;
  background-color: transparent;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

button:hover:not(:disabled) {
  border-color: #E79A3D;
  color: #E79A3D;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button.active {
  background-color: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.page-info {
  margin-left: 10px;
  font-size: 14px;
  color: #666;
  white-space: nowrap;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .custom-pagination {
    gap: 4px;
  }

  button {
    padding: 3px 4px;
    margin: 0 1px;
  }

  .page-info {
    font-size: 12px;
    margin-left: 5px;
  }
}
</style>

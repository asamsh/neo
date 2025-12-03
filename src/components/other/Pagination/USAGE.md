# Pagination 组件使用示例

## 在 CardTransactionModal 中使用（替换示例）

### 原始代码

```vue
<!-- 分页 -->
<div class="pagination-section">
  <div class="pagination-info">
    共 {{ totalCount || transactions.length }} 条记录
  </div>
  <div class="pagination-controls">
    <Mbutton
      :value="'上一页'"
      :disabled="currentPage <= 1"
      type="hollow"
      size="small"
      @submit="handlePrevPage"
    />
    <span class="page-info">第 {{ currentPage }} 页</span>
    <Mbutton
      :value="'下一页'"
      :disabled="!hasMore"
      type="hollow"
      size="small"
      @submit="handleNextPage"
    />
  </div>
</div>
```

### 使用 Pagination 组件后

```vue
<script setup lang="ts">
import Pagination from '@/components/other/Pagination/index.vue'
// ... 其他导入

// ... 其他代码

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadTransactions()
}

const handlePrevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    loadTransactions()
  }
}

const handleNextPage = () => {
  if (hasMore.value) {
    currentPage.value++
    loadTransactions()
  }
}
</script>

<template>
  <!-- ... 其他内容 -->
  
  <!-- 分页 -->
  <Pagination
    :current="currentPage"
    :total="totalCount || transactions.length"
    :hasMore="hasMore"
    @change="handlePageChange"
    @prev="handlePrevPage"
    @next="handleNextPage"
  />
</template>

<style scoped lang="scss">
// 可以移除原来的 .pagination-section 样式
// 因为 Pagination 组件已经包含了这些样式
</style>
```

## 完整迁移步骤

1. **导入组件**
   ```vue
   import Pagination from '@/components/other/Pagination/index.vue'
   ```

2. **替换模板代码**
   - 将原来的分页 HTML 替换为 `<Pagination>` 组件
   - 传入必要的 props

3. **调整事件处理**
   - 可以保留原有的 `handlePrevPage` 和 `handleNextPage` 方法
   - 或者简化使用 `@change` 事件统一处理

4. **移除样式**
   - 移除 `.pagination-section` 相关样式（如果不再需要）

## 简化版本（推荐）

如果你想让代码更简洁，可以只使用 `@change` 事件：

```vue
<Pagination
  :current="currentPage"
  :total="totalCount || transactions.length"
  :hasMore="hasMore"
  @change="handlePageChange"
/>
```

然后在 `handlePageChange` 中统一处理：

```typescript
const handlePageChange = (page: number) => {
  currentPage.value = page
  loadTransactions()
}
```

这样就可以移除 `handlePrevPage` 和 `handleNextPage` 方法了。



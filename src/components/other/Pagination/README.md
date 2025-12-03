# Pagination 分页组件

一个通用的分页组件，支持传统分页模式和无限滚动模式，适用于 PC 和移动端。

## 功能特性

- ✅ 支持传统分页模式（基于总记录数和每页数量）
- ✅ 支持无限滚动模式（基于是否有更多数据）
- ✅ 响应式设计，自动适配 PC 和移动端
- ✅ 可自定义按钮文本
- ✅ 可控制是否显示总记录数
- ✅ 支持禁用状态
- ✅ 提供多种事件回调

## 基础用法

### 无限滚动模式（推荐）

适用于数据动态加载的场景，根据 `hasMore` 判断是否还有更多数据。

```vue
<template>
  <Pagination
    :current="currentPage"
    :total="totalCount"
    :hasMore="hasMore"
    @change="handlePageChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Pagination from '@/components/other/Pagination/index.vue'

const currentPage = ref(1)
const totalCount = ref(100)
const hasMore = ref(true)

const handlePageChange = (page: number) => {
  currentPage.value = page
  // 加载数据
  loadData()
}
</script>
```

### 传统分页模式

适用于已知总记录数和每页数量的场景。

```vue
<template>
  <Pagination
    :current="currentPage"
    :total="totalCount"
    :pageSize="pageSize"
    mode="normal"
    @change="handlePageChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Pagination from '@/components/other/Pagination/index.vue'

const currentPage = ref(1)
const totalCount = ref(100)
const pageSize = ref(10)

const handlePageChange = (page: number) => {
  currentPage.value = page
  // 加载数据
  loadData()
}
</script>
```

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 必填 |
|------|------|------|--------|------|
| `current` | 当前页码（从1开始） | `number` | `1` | ✅ |
| `total` | 总记录数 | `number` | `0` | ❌ |
| `pageSize` | 每页显示数量（仅在 normal 模式下使用） | `number` | `10` | ❌ |
| `hasMore` | 是否还有更多数据（仅在 infinite 模式下使用） | `boolean` | `true` | ❌ |
| `showTotal` | 是否显示总记录数 | `boolean` | `true` | ❌ |
| `prevText` | 上一页按钮文本 | `string` | `'上一页'` | ❌ |
| `nextText` | 下一页按钮文本 | `string` | `'下一页'` | ❌ |
| `mode` | 分页模式：`'normal'` 传统分页，`'infinite'` 无限滚动模式 | `'normal' \| 'infinite'` | `'infinite'` | ❌ |

### Events

| 事件名 | 说明 | 参数 |
|--------|------|------|
| `change` | 页码改变时触发 | `(page: number)` |
| `prev` | 点击上一页时触发 | - |
| `next` | 点击下一页时触发 | - |

## 使用示例

### 示例1：基础分页

```vue
<template>
  <Pagination
    :current="page"
    :total="total"
    :hasMore="hasMore"
    @change="onPageChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Pagination from '@/components/other/Pagination/index.vue'

const page = ref(1)
const total = ref(0)
const hasMore = ref(true)

const onPageChange = (newPage: number) => {
  page.value = newPage
  loadData()
}
</script>
```

### 示例2：隐藏总记录数

```vue
<template>
  <Pagination
    :current="page"
    :total="total"
    :hasMore="hasMore"
    :showTotal="false"
    @change="onPageChange"
  />
</template>
```

### 示例3：自定义按钮文本

```vue
<template>
  <Pagination
    :current="page"
    :total="total"
    :hasMore="hasMore"
    prevText="Previous"
    nextText="Next"
    @change="onPageChange"
  />
</template>
```

### 示例4：传统分页模式

```vue
<template>
  <Pagination
    :current="page"
    :total="total"
    :pageSize="pageSize"
    mode="normal"
    @change="onPageChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Pagination from '@/components/other/Pagination/index.vue'

const page = ref(1)
const total = ref(100)
const pageSize = ref(10)

const onPageChange = (newPage: number) => {
  page.value = newPage
  loadData()
}
</script>
```

### 示例5：在弹框中使用（参考 CardTransactionModal）

```vue
<template>
  <div class="modal-content">
    <!-- 数据列表 -->
    <div class="data-list">
      <!-- ... -->
    </div>

    <!-- 分页组件 -->
    <Pagination
      :current="currentPage"
      :total="totalCount"
      :hasMore="hasMore"
      @change="handlePageChange"
      @prev="handlePrevPage"
      @next="handleNextPage"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Pagination from '@/components/other/Pagination/index.vue'

const currentPage = ref(1)
const totalCount = ref(0)
const hasMore = ref(true)

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadData()
}

const handlePrevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    loadData()
  }
}

const handleNextPage = () => {
  if (hasMore.value) {
    currentPage.value++
    loadData()
  }
}

const loadData = async () => {
  // 加载数据的逻辑
}
</script>
```

## 两种模式的区别

### Infinite 模式（无限滚动模式）

- **使用场景**：数据动态加载，不确定总页数
- **判断逻辑**：根据 `hasMore` 判断是否可以下一页
- **优点**：适用于大数据量、动态加载的场景
- **缺点**：无法直接跳转到指定页

### Normal 模式（传统分页模式）

- **使用场景**：已知总记录数和每页数量
- **判断逻辑**：根据总记录数和每页数量计算总页数，判断是否可以下一页
- **优点**：可以精确控制分页，支持跳转功能（需要扩展）
- **缺点**：需要知道总记录数

## 样式定制

组件使用 scoped 样式，如果需要自定义样式，可以通过以下方式：

1. **通过 CSS 变量**（如果组件支持）
2. **通过全局样式覆盖**（不推荐）
3. **通过父容器类名**（推荐）

```vue
<template>
  <div class="custom-pagination-wrapper">
    <Pagination
      :current="page"
      :total="total"
      :hasMore="hasMore"
    />
  </div>
</template>

<style>
.custom-pagination-wrapper .pagination-wrapper {
  border-top: none; /* 移除顶部边框 */
}
</style>
```

## 注意事项

1. **页码从1开始**：`current` 属性从 1 开始，不是从 0 开始
2. **无限滚动模式**：在 `infinite` 模式下，`hasMore` 属性必须正确设置，否则可能无法正确禁用下一页按钮
3. **传统分页模式**：在 `normal` 模式下，必须提供正确的 `total` 和 `pageSize`
4. **响应式**：组件会自动适配移动端和 PC 端，无需额外配置

## 迁移指南

如果你之前使用了 `CardTransactionModal` 中的分页逻辑，可以这样迁移：

### 之前

```vue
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

### 之后

```vue
<Pagination
  :current="currentPage"
  :total="totalCount || transactions.length"
  :hasMore="hasMore"
  @change="handlePageChange"
  @prev="handlePrevPage"
  @next="handleNextPage"
/>
```

## 更新日志

### v1.0.0 (2024-01-XX)

- ✨ 初始版本
- ✨ 支持无限滚动模式和传统分页模式
- ✨ 支持响应式设计
- ✨ 支持自定义按钮文本
- ✨ 支持显示/隐藏总记录数



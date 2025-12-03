# 骨架屏组件 (Skeleton Components)

## 📖 概述

骨架屏组件库提供了一套完整的加载占位组件，用于提升用户体验。通过模拟真实内容的布局结构，在数据加载期间为用户提供视觉反馈。

## 🚀 特性

- ✅ **统一组件设计** - 一个组件支持多种布局方式
- ✅ **灵活布局控制** - 支持垂直/水平布局，多种对齐方式
- ✅ **动画效果** - 内置流光动画，可控制开关
- ✅ **主题色彩** - 内置多种颜色主题，支持自定义
- ✅ **响应式设计** - 适配不同屏幕尺寸
- ✅ **TypeScript 支持** - 完整的类型定义
- ✅ **过渡动画** - 骨架屏与真实内容平滑切换

## 📦 组件结构

```
src/components/other/Skeleton/
├── index.vue                # 统一骨架屏组件
├── index.ts                 # 组件统一导出
├── SkeletonTransition.vue   # 过渡效果组件
└── README.md                # 说明文档
```

## 🎯 核心组件

### Skeleton

统一的骨架屏组件，通过配置化的方式支持各种布局需求。

#### 基本用法

**方式一：从 index.ts 导入（推荐）**

```vue
<template>
  <Skeleton :groups="skeletonGroups" :animated="true" theme="blue" />
</template>

<script setup lang="ts">
import { Skeleton } from '@/components/other/Skeleton'
import type { SkeletonGroup } from '@/components/other/Skeleton'

const skeletonGroups: SkeletonGroup[] = [
  {
    layout: 'vertical',
    items: [
      { type: 'text', width: '100%', height: 16 },
      { type: 'text', width: '80%', height: 16 },
    ],
  },
]
</script>
```

**方式二：直接导入组件**

```vue
<template>
  <Skeleton :groups="skeletonGroups" :animated="true" theme="blue" />
</template>

<script setup lang="ts">
import Skeleton from '@/components/other/Skeleton/index.vue'
import type { SkeletonGroup } from '@/components/other/Skeleton/index.vue'

const skeletonGroups: SkeletonGroup[] = [
  {
    layout: 'vertical',
    items: [
      { type: 'text', width: '100%', height: 16 },
      { type: 'text', width: '80%', height: 16 },
    ],
  },
]
</script>
```

### SkeletonTransition

带过渡效果的骨架屏组件，自动处理骨架屏和真实内容的切换。

**方式一：从 index.ts 导入（推荐）**

```vue
<template>
  <SkeletonTransition :loading="loading" :groups="skeletonGroups">
    <template #content>
      <!-- 真实内容 -->
      <div>{{ data }}</div>
    </template>
  </SkeletonTransition>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SkeletonTransition } from '@/components/other/Skeleton'
import type { SkeletonGroup } from '@/components/other/Skeleton'

const loading = ref(true)
const data = ref('')

const skeletonGroups: SkeletonGroup[] = [
  // 配置骨架屏
]

// 加载数据
setTimeout(() => {
  data.value = 'Loaded data'
  loading.value = false
}, 2000)
</script>
```

**方式二：直接导入组件**

```vue
<template>
  <SkeletonTransition :loading="loading" :groups="skeletonGroups">
    <template #content>
      <!-- 真实内容 -->
      <div>{{ data }}</div>
    </template>
  </SkeletonTransition>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import SkeletonTransition from '@/components/other/Skeleton/SkeletonTransition.vue'
import type { SkeletonGroup } from '@/components/other/Skeleton/index.vue'

const loading = ref(true)
const data = ref('')

const skeletonGroups: SkeletonGroup[] = [
  // 配置骨架屏
]

// 加载数据
setTimeout(() => {
  data.value = 'Loaded data'
  loading.value = false
}, 2000)
</script>
```

## 📥 导入方式

### 推荐：从 index.ts 导入

```typescript
// 导入组件
import { Skeleton, SkeletonTransition } from '@/components/other/Skeleton'

// 导入类型
import type { 
  SkeletonGroup, 
  SkeletonItem, 
  SkeletonProps,
  SkeletonTransitionProps 
} from '@/components/other/Skeleton'
```

### 传统：直接导入组件文件

```typescript
// 导入组件
import Skeleton from '@/components/other/Skeleton/index.vue'
import SkeletonTransition from '@/components/other/Skeleton/SkeletonTransition.vue'

// 导入类型
import type { SkeletonGroup, SkeletonItem } from '@/components/other/Skeleton/index.vue'
import type { SkeletonTransitionProps } from '@/components/other/Skeleton/SkeletonTransition.vue'
```

## 📋 API 文档

### Skeleton Props

| 参数        | 类型                                                | 默认值                                    | 说明                                 |
| ----------- | --------------------------------------------------- | ----------------------------------------- | ------------------------------------ |
| groups      | SkeletonGroup[]                                     | []                                        | 骨架屏组配置数组                     |
| animated    | boolean                                             | true                                      | 是否显示动画效果                     |
| theme       | 'gray' \| 'blue' \| 'green' \| 'purple' \| 'custom' | 'gray'                                    | 颜色主题                             |
| customColor | { base: string, highlight: string }                 | { base: '#e2e8f0', highlight: '#cbd5e1' } | 自定义颜色（theme 为 custom 时生效） |
| show        | boolean                                             | true                                      | 是否显示骨架屏                       |
| staggered   | boolean                                             | false                                     | 是否启用交错动画（波浪效果）         |

### SkeletonTransition Props

| 参数      | 类型            | 默认值  | 说明                         |
| --------- | --------------- | ------- | ---------------------------- |
| loading   | boolean         | -       | 是否处于加载状态             |
| groups    | SkeletonGroup[] | []      | 骨架屏组配置数组             |
| animated  | boolean         | true    | 是否显示动画效果             |
| theme     | string          | 'gray'  | 颜色主题                     |
| staggered | boolean         | false   | 是否启用交错动画（波浪效果） |

### SkeletonGroup 接口

```typescript
interface SkeletonGroup {
  layout: 'vertical' | 'horizontal'  // 布局方向
  items: SkeletonItem[]               // 骨架元素数组
  gap?: string | number               // 元素间距（px）
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline'  // 交叉轴对齐
  justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly'  // 主轴对齐
  wrap?: boolean                      // 是否换行
}
```

### SkeletonItem 接口

```typescript
interface SkeletonItem {
  type: 'rect' | 'circle' | 'text'  // 元素类型
  width?: string | number            // 宽度（number 自动转为 px）
  height?: string | number           // 高度（number 自动转为 px）
  borderRadius?: string | number     // 圆角（number 自动转为 px）
  margin?: string                    // 外边距
}
```

## 🎨 主题色彩

### 内置主题

| 主题   | 颜色              | 说明         |
| ------ | ----------------- | ------------ |
| gray   | #e2e8f0 / #cbd5e1 | 默认灰色主题 |
| blue   | #dbeafe / #bfdbfe | 蓝色主题     |
| green  | #dcfce7 / #bbf7d0 | 绿色主题     |
| purple | #f3e8ff / #e9d5ff | 紫色主题     |

### 自定义主题

```vue
<Skeleton
  :groups="groups"
  theme="custom"
  :customColor="{ base: '#ff0000', highlight: '#ff6666' }"
/>
```

## 📐 布局示例

### 1. 基础文本骨架屏

适用于文章段落、描述文本等场景。

```typescript
const textGroups: SkeletonGroup[] = [
  {
    layout: 'vertical',
    gap: 8,
    items: [
      { type: 'text', width: '100%', height: 16 },
      { type: 'text', width: '80%', height: 16 },
      { type: 'text', width: '60%', height: 16 },
    ],
  },
]
```

### 2. 用户卡片骨架屏

适用于用户信息展示。

```typescript
const userCardGroups: SkeletonGroup[] = [
  {
    layout: 'horizontal',
    gap: 16,
    align: 'center',
    items: [
      { type: 'circle', width: 60, height: 60 },
      { type: 'text', width: 150, height: 20 },
    ],
  },
]
```

### 3. 卡片列表骨架屏

适用于商品卡片、文章卡片等。

```typescript
const cardGroups: SkeletonGroup[] = [
  // 图片区域
  {
    layout: 'vertical',
    items: [
      {
        type: 'rect',
        width: '100%',
        height: 200,
        borderRadius: 8,
        margin: '0 0 16px 0',
      },
    ],
  },
  // 标题和描述
  {
    layout: 'vertical',
    gap: 8,
    items: [
      { type: 'text', width: '100%', height: 20 },
      { type: 'text', width: '70%', height: 16 },
    ],
  },
  // 底部操作栏
  {
    layout: 'horizontal',
    gap: 16,
    align: 'center',
    justify: 'space-between',
    items: [
      { type: 'text', width: 80, height: 16 },
      { type: 'rect', width: 80, height: 32, borderRadius: 16 },
    ],
  },
]
```

### 4. 账户余额骨架屏

适用于账户余额页面。

```typescript
const balanceGroups: SkeletonGroup[] = [
  // 余额卡片
  {
    layout: 'vertical',
    gap: 12,
    items: [
      { type: 'text', width: 100, height: 14, margin: '0 auto' },
      { type: 'text', width: 200, height: 48, margin: '0 auto' },
      { type: 'text', width: 80, height: 16, margin: '0 auto' },
    ],
  },
  // 详情信息
  {
    layout: 'horizontal',
    gap: 16,
    justify: 'space-around',
    items: [
      { type: 'rect', width: 150, height: 80, borderRadius: 8 },
      { type: 'rect', width: 150, height: 80, borderRadius: 8 },
    ],
  },
  // 操作按钮
  {
    layout: 'horizontal',
    gap: 12,
    items: [
      { type: 'rect', width: '100%', height: 48, borderRadius: 8 },
      { type: 'rect', width: '100%', height: 48, borderRadius: 8 },
      { type: 'rect', width: '100%', height: 48, borderRadius: 8 },
    ],
  },
]
```

### 5. 交易记录骨架屏

适用于交易列表、订单列表等。

```typescript
const transactionGroups: SkeletonGroup[] = [
  {
    layout: 'horizontal',
    gap: 16,
    align: 'flex-start',
    items: [
      { type: 'rect', width: 40, height: 40, borderRadius: 4 },
      {
        type: 'text',
        width: 200,
        height: 16,
        margin: '0 0 8px 0',
      },
    ],
  },
]
```

## 💡 实际应用示例

### 在 Cards 页面使用

```vue
<template>
  <div class="cards-page">
    <SkeletonTransition :loading="loading" :groups="cardSkeletonGroups">
      <template #content>
        <div v-for="card in cards" :key="card.id" class="card-item">
          <!-- 真实卡片内容 -->
        </div>
      </template>
    </SkeletonTransition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SkeletonTransition } from '@/components/other/Skeleton'
import type { SkeletonGroup } from '@/components/other/Skeleton'

const loading = ref(true)
const cards = ref([])

const cardSkeletonGroups: SkeletonGroup[] = [
  {
    layout: 'vertical',
    gap: 16,
    items: [
      { type: 'rect', width: '100%', height: 180, borderRadius: 12 },
      { type: 'text', width: '100%', height: 20 },
      { type: 'text', width: '60%', height: 16 },
    ],
  },
]

// 加载数据
const loadCards = async () => {
  loading.value = true
  try {
    // 调用 API
    cards.value = await fetchCards()
  } finally {
    loading.value = false
  }
}
</script>
```

### 在 Account Balance 页面使用

```vue
<template>
  <div class="account-balance">
    <Skeleton 
      v-if="loading" 
      :groups="balanceSkeletonGroups" 
      theme="blue"
    />
    
    <div v-else class="balance-content">
      <!-- 真实余额内容 -->
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Skeleton } from '@/components/other/Skeleton'
import type { SkeletonGroup } from '@/components/other/Skeleton'

const loading = ref(true)

const balanceSkeletonGroups: SkeletonGroup[] = [
  {
    layout: 'vertical',
    gap: 12,
    items: [
      { type: 'text', width: 100, height: 14, margin: '20px auto' },
      { type: 'text', width: 200, height: 48, margin: '0 auto 8px' },
      { type: 'text', width: 80, height: 16, margin: '0 auto 20px' },
    ],
  },
]

onMounted(async () => {
  await loadBalance()
  loading.value = false
})
</script>
```

## 🎛️ 对齐方式详解

### align (交叉轴对齐)

- `flex-start` - 顶部对齐
- `center` - 垂直居中（推荐用于头像+文本）
- `flex-end` - 底部对齐
- `stretch` - 拉伸填充（默认）
- `baseline` - 基线对齐

### justify (主轴对齐)

- `flex-start` - 左对齐（默认）
- `center` - 水平居中
- `flex-end` - 右对齐
- `space-between` - 两端对齐
- `space-around` - 环绕分布
- `space-evenly` - 均匀分布

## 💡 最佳实践

### 1. 尺寸单位

推荐使用数字（自动转为 px），也支持字符串单位：

```typescript
// 推荐：使用数字
{ type: 'text', width: 200, height: 16 }

// 也支持：使用字符串
{ type: 'text', width: '100%', height: '16px' }
{ type: 'text', width: '10rem', height: '1em' }
```

### 2. 间距控制

使用 `gap` 属性控制组内元素间距，使用 `margin` 控制单个元素间距：

```typescript
{
  layout: 'horizontal',
  gap: 16,  // 组内元素间距 16px
  items: [
    { type: 'text', margin: '0 0 8px 0' }  // 单个元素下边距 8px
  ]
}
```

### 3. 动画控制

在数据加载完成后及时关闭动画：

```vue
<Skeleton :groups="groups" :animated="isLoading" />
```

### 4. 交错动画效果

默认情况下，所有骨架元素同步动画。如需波浪效果，启用交错动画：

```vue
<!-- 同步动画（默认） -->
<Skeleton :groups="groups" />

<!-- 交错动画（波浪效果） -->
<Skeleton :groups="groups" :staggered="true" />
```

### 5. 响应式设计

使用百分比宽度实现响应式：

```typescript
{
  layout: 'vertical',
  items: [
    { type: 'text', width: '100%', height: 16 },  // 宽度100%，自适应
    { type: 'text', width: '80%', height: 16 },
  ]
}
```

### 6. 性能优化

- 使用 `v-if` 而不是 `v-show` 控制显示
- 避免过多的骨架元素
- 数据加载完成后立即隐藏骨架屏

```vue
<Skeleton v-if="loading" :groups="groups" />
<div v-else>{{ content }}</div>
```

## 🔧 自定义扩展

### 添加新的元素类型

如需添加新的元素类型，可以在 `index.vue` 中扩展：

```typescript
// 在 SkeletonItem 接口中添加新类型
type: 'rect' | 'circle' | 'text' | 'avatar' | 'button'

// 在样式中添加对应的 CSS 类
&.avatar {
  border-radius: 50%;
  border: 2px solid #f0f0f0;
}

&.button {
  border-radius: 20px;
  height: 40px;
}
```

### 添加新的主题

在 `colorThemes` 对象中添加新主题：

```typescript
const colorThemes = {
  // ... 现有主题
  orange: { base: '#fed7aa', highlight: '#fdba74' },
  pink: { base: '#fce7f3', highlight: '#fbcfe8' },
}
```

## 🐛 常见问题

### Q: 骨架屏不显示？

A: 检查以下几点：
1. `groups` 配置是否正确
2. `items` 数组不为空
3. 元素的 `width` 和 `height` 是否设置
4. 父容器是否有足够的空间

### Q: 动画效果不明显？

A: 尝试以下方法：
1. 切换不同的主题颜色
2. 使用自定义颜色，增大对比度
3. 确保 `animated` 属性为 `true`

### Q: 布局不对齐？

A: 检查以下设置：
1. `align` 和 `justify` 属性是否符合预期
2. 确认 `layout` 是 `'vertical'` 还是 `'horizontal'`
3. 检查元素的 `width` 设置

### Q: 过渡动画不流畅？

A: 可以调整 `transitionDuration` 属性：

```vue
<SkeletonTransition :loading="loading" :transitionDuration="500" />
```

## 📊 与 Loading 组件对比

| 特性       | Skeleton        | Loading         |
| ---------- | --------------- | --------------- |
| 用途       | 结构化占位      | 简单加载提示    |
| 视觉体验   | ⭐⭐⭐⭐⭐        | ⭐⭐⭐           |
| 配置复杂度 | 中等            | 简单            |
| 适用场景   | 内容加载        | 数据提交/等待   |
| 布局保持   | ✅              | ❌              |

## 📄 更新日志

### v1.0.0

- ✅ 初始版本发布
- ✅ 支持统一骨架屏组件
- ✅ 支持过渡效果组件
- ✅ 支持多种布局方式
- ✅ 支持动画效果
- ✅ 支持主题色彩
- ✅ 完整的 TypeScript 支持
- ✅ 适配 Web 环境（px 单位）

---

## 📞 技术支持

如有问题或建议，请提交 Issue 或联系开发团队。

**Happy Coding! 🎉**


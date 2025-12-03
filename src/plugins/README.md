# 📦 Plugins 插件目录

Vue 3 风格的插件系统，使用 **provide/inject** 模式。

---

## 📁 目录结构

```
plugins/
├── message/          # 消息提示插件
│   ├── composable.ts # Composable API
│   ├── plugin.ts     # Vue 3 插件
│   ├── index.ts      # 统一导出
│   └── index.vue     # UI 组件
│
├── messageBox/       # 消息框插件
│   ├── composable.ts # Composable API
│   ├── plugin.ts     # Vue 3 插件
│   ├── index.ts      # 统一导出
│   └── index.vue     # UI 组件
│
└── README.md         # 本文档
```

---

## 🎯 Vue 3 插件架构

### 设计模式

每个插件遵循 **三层架构**：

```
1. composable.ts  → 定义 API 接口和类型
2. plugin.ts      → 实现插件逻辑（provide）
3. index.ts       → 统一导出
```

**优势**：
- ✅ 符合 Vue 3 最佳实践
- ✅ 使用 provide/inject 而非全局属性
- ✅ 完整的 TypeScript 支持
- ✅ 支持 tree-shaking
- ✅ 易于测试

---

## 📖 插件使用指南

### 1. **Message 插件** 💬

#### 安装（main.ts）
```typescript
import { MessagePlugin } from '@/plugins/message'

app.use(MessagePlugin)
```

#### 使用
```vue
<script setup lang="ts">
import { useMessage } from '@/plugins/message'

const message = useMessage()

// 成功消息
message.success('操作成功')

// 错误消息
message.error('操作失败')

// 警告消息
message.warning('警告信息')

// 信息消息
message.info('提示信息')

// 自定义消息
message.show({
  content: '自定义消息',
  color: '#18a058',
  background: 'rgba(24, 160, 88, 0.1)',
  icon: 'el-icon-success',
  duration: 3000
})
</script>
```

#### API
```typescript
interface MessageAPI {
  success(content: string, duration?: number): void
  error(content: string, duration?: number): void
  warning(content: string, duration?: number): void
  info(content: string, duration?: number): void
  show(config: MessageConfig): void
}
```

---

### 2. **MessageBox 插件** 📦

#### 安装（main.ts）
```typescript
import { MessageBoxPlugin } from '@/plugins/messageBox'

app.use(MessageBoxPlugin)
```

#### 使用
```vue
<script setup lang="ts">
import { useMessageBox } from '@/plugins/messageBox'

const messageBox = useMessageBox()

// 确认对话框
const handleDelete = async () => {
  const confirmed = await messageBox.confirm({
    title: '删除确认',
    content: '确定要删除吗？',
    desc: '删除后无法恢复',
    confirmText: '删除',
    cancelText: '取消'
  })
  
  if (confirmed) {
    // 执行删除
    console.log('用户确认删除')
  } else {
    console.log('用户取消')
  }
}

// 提示对话框
await messageBox.alert('操作完成', '提示')
</script>
```

#### API
```typescript
interface MessageBoxAPI {
  confirm(options: ConfirmOptions): Promise<boolean>
  alert(content: string, title?: string): Promise<void>
}

interface ConfirmOptions {
  title?: string
  content: string
  desc?: string
  confirmText?: string
  cancelText?: string
  onConfirm?: () => void | Promise<void>
  onCancel?: () => void
}
```

---

## 🔐 授权管理

> **注意**：授权管理功能已从插件迁移到 Composables

### 使用 useApproval

授权管理现在通过 `@/composables/useApproval` 提供，提供更好的类型支持和灵活性。

```vue
<template>
  <button @click="handleTransfer" :loading="approving">
    {{ approving ? '授权中...' : '转账' }}
  </button>
</template>

<script setup lang="ts">
import { useApproval } from '@/composables'
import { useMessage } from '@/utils/naiveDiscreteApi'

const message = useMessage()
const { checkAndApprove, approving } = useApproval()

const handleTransfer = async () => {
  // 检查并授权
  const approved = await checkAndApprove({
    tokenAddress: '0x55d398326f99059fF775485246999027B3197955',
    contractAddress: '0x...', // 合约地址
    tokenName: 'USDT',
    type: 'TOKEN'
  })
  
  if (approved) {
    message.success('授权成功，可以继续操作')
    // 执行后续操作
  }
}
</script>
```

### API

```typescript
interface UseApprovalReturn {
  approving: Ref<boolean>               // 是否正在授权
  currentItem: Ref<AllowanceItem | null> // 当前授权项
  approveToken: (tokenAddress: string, spenderAddress: string, amount?: string) => Promise<boolean>
  approveNFT: (nftAddress: string, operatorAddress: string) => Promise<boolean>
  checkMultiApproval: (items: AllowanceItem[]) => Promise<MultiAllowanceResult>
  checkAndApprove: (item: AllowanceItem) => Promise<boolean>
  checkAndApproveMulti: (items: AllowanceItem[]) => Promise<boolean>
}
```

---

## 🔄 从旧版插件迁移

### 对比：旧版 vs Vue 3 版

#### Message 插件

```typescript
// ❌ 旧版（globalProperties）
import { getCurrentInstance } from 'vue'
const { proxy } = getCurrentInstance()
proxy?.$message.success('成功')

// ✅ Vue 3 版（provide/inject）
import { useMessage } from '@/plugins/message'
const message = useMessage()
message.success('成功')

// ⭐ 最佳选择（Naive UI）
import { useMessage } from '@/utils/naiveDiscreteApi'
const message = useMessage()
message.success('成功')
```

#### MessageBox 插件

```typescript
// ❌ 旧版（globalProperties）
const { proxy } = getCurrentInstance()
const result = await proxy?.$confirm({ ... })

// ✅ Vue 3 版（provide/inject）
import { useMessageBox } from '@/plugins/messageBox'
const messageBox = useMessageBox()
const result = await messageBox.confirm({ ... })

// ⭐ 最佳选择（Naive UI）
import { useDialog } from '@/utils/naiveDiscreteApi'
const dialog = useDialog()
dialog.warning({ title: '确认', content: '...' })
```

---

## 🎯 推荐的使用方式

### 优先级排序

1. **⭐⭐⭐ Naive UI 原生组件**（最推荐）
   ```typescript
   import { useMessage, useDialog, useNotification } from '@/utils/naiveDiscreteApi'
   ```
   - ✅ 官方维护
   - ✅ 功能完整
   - ✅ 类型完整

2. **⭐⭐ 自定义 Composables**（推荐）
   ```typescript
   import { useApproval } from '@/composables'
   ```
   - ✅ 业务逻辑封装
   - ✅ 响应式状态
   - ✅ 灵活可扩展

3. **⭐ Vue 3 风格插件**（可选）
   ```typescript
   import { useMessage, useMessageBox } from '@/plugins/...'
   ```
   - ✅ 自定义 UI
   - ✅ 特殊需求

4. **❌ 全局属性**（不推荐）
   ```typescript
   proxy?.$message.success('...')  // 已废弃
   ```

---

## 📝 插件开发指南

### 创建新插件的标准结构

```typescript
// 1. composable.ts - 定义接口
export interface MyPluginAPI {
  doSomething(): void
}

export const MyPluginKey: InjectionKey<MyPluginAPI> = Symbol('myPlugin')

export function useMyPlugin(): MyPluginAPI {
  const api = inject(MyPluginKey)
  if (!api) {
    throw new Error('MyPlugin 未安装')
  }
  return api
}

// 2. plugin.ts - 实现插件
export default {
  install(app: App) {
    const api: MyPluginAPI = {
      doSomething() { /* ... */ }
    }
    
    app.provide(MyPluginKey, api)
  }
}

// 3. index.ts - 导出
export { useMyPlugin, MyPluginKey } from './composable'
export { default as MyPlugin } from './plugin'
export type { MyPluginAPI } from './composable'
```

---

## ✅ 迁移检查清单

### 对于开发者

- [ ] 新代码使用 Vue 3 风格插件（provide/inject）
- [ ] 避免使用 `getCurrentInstance()` 访问全局属性
- [ ] 优先使用 Naive UI 原生组件
- [ ] 使用 Composables 封装业务逻辑
- [ ] 完整的 TypeScript 类型定义

### 对于模板维护者

- [x] 所有插件提供 Vue 3 版本
- [x] 添加 `@deprecated` 标记旧方式
- [x] 提供完整的迁移文档
- [x] 保持向后兼容

---

## 📊 插件对比

| 插件 | 旧版模式 | Vue 3 模式 | 推荐方案 | 状态 |
|------|---------|-----------|---------|------|
| Message | globalProperties | provide/inject | Naive UI | ✅ 已更新 |
| MessageBox | globalProperties | provide/inject | Naive UI | ✅ 已更新 |

---

## 🎉 总结

### 当前状态
- ✅ 所有插件已升级为 Vue 3 写法
- ✅ 使用 provide/inject 模式
- ✅ 保持向后兼容
- ✅ 完整的类型定义

### 推荐使用
- ⭐ **Naive UI** - 用于通用 UI 需求
- ⭐ **Composables** - 用于业务逻辑
- ⭐ **Vue 3 插件** - 用于自定义需求

---

**更新时间**：2025-10-31  
**Vue 版本**：3.5+  
**状态**：✅ 已完成  
**说明**：mandate 插件已移除，请使用 `@/composables/useApproval` 替代


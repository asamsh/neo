# CountryCode 国家代码选择组件

一个功能完整的国家/地区代码选择组件，支持选择器模式和查询模式，包含全球 200+ 个国家/地区的代码数据。

## 📁 目录结构

```
CountryCode/
├── index.vue              # 主组件文件
├── countryCodeData.ts     # 国家代码数据
└── README.md             # 使用文档（本文件）
```

## ✨ 功能特性

- ✅ **双模式支持**：选择器模式（下拉选择）和查询模式（表格展示）
- ✅ **搜索功能**：支持按国家名称、英文名称、ISO 代码、电话代码搜索
- ✅ **v-model 支持**：双向数据绑定
- ✅ **响应式设计**：完美适配移动端和 PC 端
- ✅ **完整数据**：包含 200+ 个国家/地区的完整信息
- ✅ **国旗显示**：支持国旗 emoji 显示
- ✅ **国际化支持**：支持 i18n 多语言

## 📦 安装使用

### 1. 导入组件

```vue
<script setup lang="ts">
import CountryCode from '@/components/other/CountryCode/index.vue'

const countryCode = ref('+86')
</script>
```

### 2. 基本使用

#### 选择器模式（默认）

```vue
<template>
  <CountryCode v-model="countryCode" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CountryCode from '@/components/other/CountryCode/index.vue'

const countryCode = ref('+86')
</script>
```

#### 查询模式

```vue
<template>
  <CountryCode mode="query" v-model="countryCode" @change="handleChange" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CountryCode from '@/components/other/CountryCode/index.vue'

const countryCode = ref('')
const handleChange = (country: CountryCode) => {
  console.log('选中的国家:', country)
}
</script>
```

## 📋 Props 参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `mode` | `'select' \| 'query'` | `'select'` | 组件模式：`select` 选择器模式，`query` 查询模式 |
| `modelValue` | `string` | `''` | v-model 绑定的值（国家代码，如 `+86`） |
| `placeholder` | `string` | `'+86'` | 选择器模式下的占位符 |

## 📤 Events 事件

| 事件名 | 参数 | 说明 |
|--------|------|------|
| `update:modelValue` | `(value: string)` | v-model 更新事件，返回选中的国家代码 |
| `change` | `(country: CountryCode)` | 选择国家时触发，返回完整的国家信息对象 |

## 📝 CountryCode 类型定义

```typescript
interface CountryCode {
  isoCode: string    // ISO 国家代码（如 CN, US）
  name: string       // 中文名称
  enName: string     // 英文名称
  code: string       // 电话代码（如 +86, +1）
  flag?: string      // 国旗 emoji（可选）
}
```

## 💡 使用示例

### 示例 1：在表单中使用

```vue
<template>
  <div class="phone-input-group">
    <CountryCode 
      v-model="formData.countryCode" 
      placeholder="+86"
      @change="handleCountryChange"
    />
    <input 
      v-model="formData.phoneNumber" 
      type="tel" 
      placeholder="请输入手机号码"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CountryCode from '@/components/other/CountryCode/index.vue'

const formData = ref({
  countryCode: '+86',
  phoneNumber: ''
})

const handleCountryChange = (country: CountryCode) => {
  console.log('选中的国家:', country.name, country.code)
}
</script>
```

### 示例 2：查询模式

```vue
<template>
  <div class="country-query-page">
    <CountryCode mode="query" @change="handleSelect" />
  </div>
</template>

<script setup lang="ts">
import CountryCode from '@/components/other/CountryCode/index.vue'

const handleSelect = (country: CountryCode) => {
  console.log('选中的国家信息:', {
    isoCode: country.isoCode,
    name: country.name,
    enName: country.enName,
    code: country.code,
    flag: country.flag
  })
}
</script>
```

### 示例 3：自定义样式

```vue
<template>
  <div class="custom-wrapper">
    <CountryCode 
      v-model="countryCode"
      :class="'custom-country-code'"
    />
  </div>
</template>

<style scoped>
.custom-wrapper {
  width: 200px;
}

.custom-country-code :deep(.selector-trigger) {
  border-radius: 8px;
  background: #f5f5f5;
}
</style>
```

## 🎨 样式定制

组件使用 scoped 样式，可以通过深度选择器自定义样式：

```vue
<style scoped>
/* 自定义选择器触发器样式 */
.country-code :deep(.selector-trigger) {
  border: 2px solid #2361fe;
  border-radius: 8px;
}

/* 自定义下拉列表样式 */
.country-code :deep(.selector-dropdown) {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

/* 自定义查询表格样式 */
.country-code :deep(.query-table table thead) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>
```

## 🔍 搜索功能

组件支持以下搜索方式：

- **中文名称**：输入 "中国"、"美国" 等
- **英文名称**：输入 "China"、"United States" 等
- **ISO 代码**：输入 "CN"、"US" 等
- **电话代码**：输入 "+86"、"+1" 等

搜索不区分大小写，支持部分匹配。

## 📱 响应式支持

组件自动适配移动端和 PC 端：

- **移动端**：下拉列表最大高度 400px，表格字体和间距优化
- **PC 端**：标准尺寸，更好的交互体验

## 🌍 数据说明

组件包含全球 200+ 个国家/地区的完整数据，每个国家包含：

- ISO 国家代码（如 `CN`、`US`）
- 中文名称
- 英文名称
- 电话代码（如 `+86`、`+1`）
- 国旗 emoji（可选）

数据文件：`countryCodeData.ts`

## ⚠️ 注意事项

1. **依赖组件**：组件依赖 `Micon` 组件，确保已正确导入
2. **点击外部关闭**：选择器模式下，点击组件外部会自动关闭下拉列表
3. **z-index**：下拉列表的 z-index 为 1000，如有遮挡请调整
4. **数据更新**：如需更新国家代码数据，请修改 `countryCodeData.ts` 文件

## 🔗 相关文件

- 组件文件：`src/components/other/CountryCode/index.vue`
- 数据文件：`src/components/other/CountryCode/countryCodeData.ts`
- 依赖组件：`src/components/common/Micon.vue`

## 📄 许可证

MIT License


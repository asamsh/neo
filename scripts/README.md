# Scripts 脚本说明文档

本目录包含项目开发过程中使用的各种自动化脚本工具，已按功能分类组织。

## 📁 目录结构

```
scripts/
├── contract/                    # 🔗 区块链合约相关
│   ├── generateContractApi.js  # 合约 API 生成脚本
│   └── abi/                    # ABI 文件目录
│       ├── addNFT3.json
│       ├── fastEcoPool.json
│       ├── nftMiner.json
│       └── pgaBuy.json
│
├── build/                      # 📦 构建打包相关
│   └── zip-build.js           # 构建产物打包脚本
│
├── api/                       # 🌐 HTTP API 代码生成相关
│   ├── generate-from-swagger.ts    # Swagger 转 API 配置生成脚本
│   ├── generate-api-types.ts      # API 类型定义生成脚本
│   ├── generate-api.ts            # API 代码生成脚本
│   ├── generate-api-docs.ts      # API 文档生成脚本（占位）
│   ├── api-configs.ts            # API 配置文件（自动生成）
│   ├── base-types.d.ts           # 基础类型定义模板（手动维护）
│   └── api-generator/            # API 代码生成器核心
│       ├── core/
│       │   ├── generator.ts     # 代码生成逻辑
│       │   └── types.ts          # 类型定义
│       └── README.md             # 生成器使用说明
│
└── README.md                   # 本文件
```

---

## 🔧 脚本分类说明

### 1. 🔗 区块链合约相关 (`contract/`)

#### `contract/generateContractApi.js`
**功能**：从 ABI 文件自动生成智能合约的 TypeScript API 调用代码

**用途**：
- 读取 `contract/abi/` 目录下的 ABI JSON 文件
- 根据配置的方法映射生成合约调用函数
- 自动处理地址类型参数的默认值
- 区分只读方法（view/pure）和写方法（transaction）

**使用方法**：
```bash
# 1. 修改脚本中的配置
const abiFileAndFn = {
    fileName: 'pgaBuy',  # 指定要处理的 ABI 文件名
    commentMap: {        # 方法名到中文注释的映射
        buied: '获取我是否已购买',
        FastBuyPGA: '购买',
        # ... 其他方法
    },
    defaultAddress: 'userAddress.value',  # 默认地址参数值
    addressParamNames: ['user', 'account', 'owner', ...],  # 需要自动赋值的参数名
};

# 2. 设置合约地址
const contractAddress = 'YOUR_CONTRACT_ADDRESS';

# 3. 运行脚本
npm run gen:contract-api
# 或
node scripts/contract/generateContractApi.js
```

**输出**：
- `src/web3Ethers/{fileName}/abi.json` - 复制的 ABI 文件
- `src/web3Ethers/{fileName}/index.ts` - 生成的合约调用代码

**配置说明**：
- `fileName`: ABI 文件名（不含 .json 扩展名）
- `commentMap`: 方法名到中文注释的映射，只在此配置的方法会被生成
- `defaultAddress`: 地址类型参数的默认值
- `addressParamNames`: 需要自动赋默认值的参数名列表

---

### 2. 📦 构建打包相关 (`build/`)

#### `build/zip-build.js`
**功能**：将构建产物（dist 目录）打包成带时间戳的 ZIP 文件

**用途**：
- 压缩 `dist` 目录下的所有文件
- 自动排除已存在的 ZIP 文件（避免重复压缩）
- 生成带时间戳的文件名（格式：`项目名_年月日时分秒.zip`）
- 使用最高压缩级别（level 9）

**使用方法**：
```bash
# 在 package.json 中已配置
npm run build:zipt  # 构建并打包

# 或单独运行（需要先构建）
node scripts/build/zip-build.js
```

**输出**：
- `dist/{项目名}_{时间戳}.zip` - 压缩包文件

**特性**：
- ✅ 自动排除 ZIP 文件（避免递归压缩）
- ✅ 保留构建历史（每次生成新文件）
- ✅ 显示压缩后文件大小

---

### 3. 🌐 HTTP API 代码生成相关 (`api/`)

#### 3.1 Swagger 集成脚本

##### `api/generate-from-swagger.ts`
**功能**：从 Swagger/OpenAPI 规范自动生成 API 配置文件

**用途**：
- 读取 `docs/swagger.json` 文件
- 解析 OpenAPI 3.0 规范
- 自动提取 API 路径、方法、参数、响应类型
- 按 tags 自动分类组织
- 生成 `api-configs.ts` 配置文件

**使用方法**：
```bash
npm run swagger:generate
# 或
npx --yes tsx scripts/api/generate-from-swagger.ts
```

**输入**：
- `docs/swagger.json` - Swagger/OpenAPI 规范文件

**输出**：
- `scripts/api/api-configs.ts` - API 配置文件（自动生成）
- `scripts/api/.backup/api-configs.ts.{timestamp}` - 备份文件

**特性**：
- ✅ 自动备份原配置文件（保留最近 5 个版本）
- ✅ 支持路径参数、查询参数、请求体参数
- ✅ 自动识别响应类型（DataRes<T>）
- ✅ 按 tags 自动分类

**注意事项**：
- 此脚本会覆盖 `api-configs.ts`，但会自动备份
- 备份文件存储在 `scripts/api/.backup/` 目录
- 时间戳格式：`YYYY-MM-DD_HHMMSS`

---

##### `api/generate-api-types.ts`
**功能**：从 Swagger 规范自动生成 TypeScript 类型定义文件

**用途**：
- 读取 `docs/swagger.json` 文件
- 从 `scripts/api/base-types.d.ts` 读取基础类型模板
- 提取 `components.schemas` 中的业务数据类型
- 生成完整的 `types/api.d.ts` 类型定义文件

**使用方法**：
```bash
npm run types:generate
# 或
npx --yes tsx scripts/api/generate-api-types.ts
```

**输入**：
- `docs/swagger.json` - Swagger/OpenAPI 规范文件
- `scripts/api/base-types.d.ts` - 基础类型模板（手动维护）

**输出**：
- `types/api.d.ts` - 完整的类型定义文件
- `types/.backup/api.d.ts.{timestamp}` - 备份文件

**特性**：
- ✅ 自动合并基础类型和业务类型
- ✅ 自动备份原文件（保留最近 5 个版本）
- ✅ 支持嵌套类型和引用类型
- ✅ 自动生成响应类型和请求参数类型

**类型分类**：
- **基础类型**：`ApiResponse`、`PageListResponse`、`DataRes`、`PageRes`、`UploadFileResponse`（来自 `base-types.d.ts`）
- **业务数据类型**：从 Swagger schemas 自动提取的响应类型
- **请求参数类型**：从 Swagger schemas 自动提取的 DTO 类型

---

##### `api/base-types.d.ts`
**功能**：API 基础类型定义模板

**用途**：
- 定义所有 API 相关的通用类型
- 这些类型会被合并到 `types/api.d.ts` 中
- 由开发者手动维护

**包含的类型**：
- `ApiResponse<T>` - API 响应类型
- `PageListResponse<T>` - 分页列表响应
- `DataRes<T>` - 数据响应类型别名
- `PageRes<T>` - 分页响应类型别名
- `UploadFileResponse` - 上传文件响应

**维护说明**：
- 此文件由开发者手动编辑
- 修改后运行 `npm run types:generate` 重新生成 `types/api.d.ts`
- 业务数据类型会自动追加在此文件内容之后

---

#### 3.2 API 代码生成脚本

##### `api/generate-api.ts`
**功能**：从配置文件自动生成 HTTP API 调用的 TypeScript 代码

**用途**：
- 读取 `api/api-configs.ts` 中的 API 配置
- 自动生成类型定义（参数接口、响应类型）
- 生成 API 调用函数（支持 GET/POST/PUT/DELETE）
- 自动备份已生成的文件
- 支持路径参数、查询参数、请求体参数

**使用方法**：
```bash
# 单次生成
npm run api:generate

# 监听模式（自动重新生成）
npm run api:watch

# 生成代码和文档
npm run generate:all
```

**配置文件**：`api/api-configs.ts`（由 `generate-from-swagger.ts` 自动生成）

**输出目录**：`src/api/`

**输出文件**：
- `src/api/{分类名}.ts` - 按分类生成的 API 文件
- `src/api/index.ts` - 统一导出文件
- `src/api/.backup/{timestamp}/*.ts` - 备份文件

**特性**：
- ✅ 自动备份（保留最近 5 个版本）
- ✅ 支持 TypeScript 类型生成
- ✅ 支持 responseType（arraybuffer/text）
- ✅ 支持 loading 配置
- ✅ 自动生成索引文件
- ✅ 自动处理函数名冲突（如 `get` → `apiGet`）

**详细说明**：参见 `api/api-generator/README.md`

---

##### `api/api-configs.ts`
**功能**：HTTP API 接口配置文件（**自动生成，请勿手动修改**）

**用途**：
- 定义所有 API 接口的配置
- 包括 URL、方法、参数、响应类型等
- 支持按分类组织（如 user、order 等）

**生成方式**：
- 由 `generate-from-swagger.ts` 从 `docs/swagger.json` 自动生成
- 运行 `npm run swagger:generate` 重新生成

**配置示例**：
```typescript
export const API_CONFIGS = {
  user: {
    getUserInfo: {
      url: "/user/info",
      method: "GET",
      description: "获取用户信息",
      response: "DataRes<UserInfo>",
      responseImport: "@/types",
    } as ApiConfig,
  },
};
```

**配置项说明**：
- `url`: API 路径（支持路径参数 `{id}` 或 `:id`）
- `method`: HTTP 方法（GET/POST/PUT/DELETE）
- `description`: 接口描述
- `params`: URL 查询参数
- `data`: 请求体参数
- `pathParams`: 路径参数
- `response`: 响应类型（如 `DataRes<UserInfo>`）
- `responseImport`: 响应类型导入路径（`@/types` 或 `@/utils/http/request`）
- `loading`: 是否显示 loading
- `responseType`: 响应数据类型（text/arraybuffer）

**注意事项**：
- ⚠️ 此文件由脚本自动生成，手动修改会被覆盖
- 如需修改，请编辑 `docs/swagger.json` 后重新生成

---

##### `api/generate-api-docs.ts`
**功能**：API 文档生成脚本（占位）

**用途**：
- 从 API 配置生成文档（待实现）
- 可生成 Markdown、Swagger 等格式

**当前状态**：占位脚本，待实现具体功能

**使用方法**：
```bash
npm run docs:api
```

---

## 📋 命令速查表

| 命令 | 说明 | 脚本文件 | 输出位置 |
|------|------|----------|----------|
| `npm run gen:contract-api` | 生成合约 API | `contract/generateContractApi.js` | `src/web3Ethers/` |
| `npm run swagger:generate` | 从 Swagger 生成 API 配置 | `api/generate-from-swagger.ts` | `scripts/api/api-configs.ts` |
| `npm run types:generate` | 从 Swagger 生成类型定义 | `api/generate-api-types.ts` | `types/api.d.ts` |
| `npm run api:generate` | 生成 HTTP API 代码 | `api/generate-api.ts` | `src/api/` |
| `npm run api:watch` | 监听模式生成 API | `api/generate-api.ts` | `src/api/` |
| `npm run docs:api` | 生成 API 文档 | `api/generate-api-docs.ts` | （待实现） |
| `npm run generate:all` | 生成所有（完整流程） | - | - |
| `npm run build:zipt` | 构建并打包 | `build/zip-build.js` | `dist/` |

---

## 🔄 完整工作流程

### 场景 1：从 Swagger 规范生成完整的 API 代码（推荐）

这是最完整的自动化流程，适用于后端提供 Swagger 文档的情况：

```bash
# 1. 从 Swagger 生成 API 配置
npm run swagger:generate

# 2. 从 Swagger 生成类型定义
npm run types:generate

# 3. 从配置生成 API 代码
npm run api:generate

# 或者一键执行所有步骤
npm run generate:all
```

**流程说明**：
1. `swagger:generate` → 读取 `docs/swagger.json` → 生成 `scripts/api/api-configs.ts`
2. `types:generate` → 读取 `docs/swagger.json` + `scripts/api/base-types.d.ts` → 生成 `types/api.d.ts`
3. `api:generate` → 读取 `scripts/api/api-configs.ts` → 生成 `src/api/*.ts`

**文件依赖关系**：
```
docs/swagger.json
    ├──→ scripts/api/api-configs.ts (generate-from-swagger.ts)
    └──→ types/api.d.ts (generate-api-types.ts)
            └──→ scripts/api/base-types.d.ts (手动维护)

scripts/api/api-configs.ts
    └──→ src/api/*.ts (generate-api.ts)
```

---

### 场景 2：手动添加新的 HTTP API

如果后端没有提供 Swagger 文档，可以手动添加：

1. 编辑 `scripts/api/api-configs.ts`，添加新的 API 配置
2. 运行 `npm run api:generate` 生成代码
3. 在代码中使用生成的 API 函数

**注意**：如果 `api-configs.ts` 是自动生成的，手动修改会被覆盖。建议：
- 先修改 `docs/swagger.json`
- 然后运行 `npm run swagger:generate` 重新生成配置

---

### 场景 3：添加新的智能合约方法

1. 将 ABI 文件放到 `contract/abi/` 目录
2. 编辑 `contract/generateContractApi.js`，配置方法映射
3. 运行 `npm run gen:contract-api`
4. 在代码中使用生成的合约调用函数

---

### 场景 4：发布构建产物

1. 运行 `npm run build:zipt`
2. 在 `dist/` 目录找到生成的 ZIP 文件

---

## 📦 备份机制

所有生成脚本都支持自动备份功能，确保数据安全：

### 备份位置

| 脚本 | 备份目录 | 备份文件命名 |
|------|----------|--------------|
| `generate-from-swagger.ts` | `scripts/api/.backup/` | `api-configs.ts.{timestamp}` |
| `generate-api-types.ts` | `types/.backup/` | `api.d.ts.{timestamp}` |
| `generate-api.ts` | `src/api/.backup/` | `{timestamp}/*.ts` |

### 备份规则

- **时间戳格式**：`YYYY-MM-DD_HHMMSS`（如 `2025-11-27_053210`）
- **保留数量**：自动保留最近 5 个备份版本
- **自动清理**：超过 5 个的旧备份会自动删除

### 备份示例

```bash
# 运行生成命令后
npm run types:generate

# 输出：
# 📦 已备份原文件到: types\.backup\api.d.ts.2025-11-27_053210
# 🗑️  删除旧备份: api.d.ts.2025-11-27_052857
```

---

## ⚠️ 注意事项

### 1. 合约 API 生成
- 需要手动配置 `abiFileAndFn` 对象
- 需要设置正确的合约地址
- 只生成 `commentMap` 中配置的方法
- ABI 文件应放在 `contract/abi/` 目录

### 2. Swagger 集成
- `docs/swagger.json` 需要符合 OpenAPI 3.0 规范
- `api-configs.ts` 由脚本自动生成，手动修改会被覆盖
- 修改 Swagger 后需要重新运行生成命令

### 3. 类型定义生成
- `base-types.d.ts` 由开发者手动维护
- `types/api.d.ts` 由脚本自动生成，包含基础类型和业务类型
- 修改基础类型后需要重新运行 `types:generate`

### 4. HTTP API 代码生成
- 修改配置后需要重新运行生成命令
- 生成的文件会自动备份，可放心覆盖
- ⚠️ **不要手动修改生成的文件**（会被覆盖）
- 配置文件位于 `api/api-configs.ts`（自动生成）

### 5. 打包脚本
- 需要先运行构建命令生成 `dist` 目录
- ZIP 文件会保留历史版本，注意清理

### 6. 函数名冲突处理
- 如果 API 配置的 key 与 HTTP 方法名冲突（如 `get`），会自动添加 `api` 前缀
- 例如：`get` → `apiGet`，`post` → `apiPost`

---

## 📚 相关文档

- [API 生成器详细说明](./api/api-generator/README.md)
- [项目主 README](../README.md)

---

## 🔄 更新日志

- **2025-11-27**: 添加 Swagger 集成功能（`generate-from-swagger.ts`、`generate-api-types.ts`）
- **2025-11-27**: 统一备份机制，所有备份文件统一放在 `.backup` 子目录
- **2025-11-27**: 添加基础类型模板（`base-types.d.ts`），分离基础类型和业务类型
- **2025-11-27**: 优化函数名冲突处理，自动添加 `api` 前缀
- **2025-11-27**: 按功能分类重新组织目录结构
- **2025-11-27**: 添加 HTTP API 代码生成功能
- **2025-11-27**: 优化构建打包脚本，支持排除 ZIP 文件
- **初始版本**: 合约 API 生成脚本

---

## 🎯 最佳实践

### 1. 使用 Swagger 驱动的开发流程

```bash
# 1. 后端更新 Swagger 文档后
# 2. 运行完整生成流程
npm run generate:all

# 3. 检查生成的代码和类型
# 4. 提交到版本控制
```

### 2. 维护基础类型

- 只在 `scripts/api/base-types.d.ts` 中修改基础类型
- 运行 `npm run types:generate` 更新 `types/api.d.ts`
- 业务类型由 Swagger 自动生成，无需手动维护

### 3. 版本控制建议

**应该提交的文件**：
- ✅ `scripts/api/base-types.d.ts` - 基础类型模板
- ✅ `docs/swagger.json` - Swagger 规范文件
- ✅ `types/api.d.ts` - 生成的类型定义（可选，可重新生成）

**不应该提交的文件**：
- ❌ `scripts/api/api-configs.ts` - 自动生成，可从 Swagger 重新生成
- ❌ `src/api/*.ts` - 自动生成，可从配置重新生成
- ❌ `**/.backup/**` - 备份文件目录

### 4. CI/CD 集成

可以在 CI/CD 流程中添加类型检查：

```yaml
# 示例：GitHub Actions
- name: Generate API types
  run: npm run types:generate

- name: Check for changes
  run: |
    git diff --exit-code types/api.d.ts || exit 1
```

---

## 🐛 常见问题

### Q: 生成的 API 代码中缺少某些类型？
A: 检查 `types/api.d.ts` 是否包含该类型，如果没有，运行 `npm run types:generate` 重新生成。

### Q: 函数名冲突错误？
A: 脚本会自动处理，如果 API 配置的 key 与 HTTP 方法名冲突，会自动添加 `api` 前缀。

### Q: 备份文件太多？
A: 脚本会自动保留最近 5 个备份，超过的会自动删除。也可以手动清理 `.backup` 目录。

### Q: 如何修改基础类型？
A: 编辑 `scripts/api/base-types.d.ts`，然后运行 `npm run types:generate` 重新生成。

### Q: Swagger 文件格式不对？
A: 确保 `docs/swagger.json` 符合 OpenAPI 3.0 规范，可以使用 [Swagger Editor](https://editor.swagger.io/) 验证。

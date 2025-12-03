# API 代码生成器

通用的 API 代码生成工具，支持从配置文件自动生成 TypeScript API 调用代码。

## 使用方法

1. 在 `scripts/api/api-configs.ts` 中配置 API 接口
2. 运行生成命令：
   ```bash
   npm run api:generate    # 单次生成
   npm run api:watch       # 监听模式，自动生成
   npm run generate:all    # 生成代码和文档
   ```

## 配置说明

在 `scripts/api/api-configs.ts` 中配置 API：

```typescript
export const API_CONFIGS = {
  users: {
    // 推荐：使用 URL 最后一段作为 key（会自动提取为函数名）
    Accounts: {
      url: "/Users/Accounts",
      method: "POST",
      description: "检索账户信息",
      response: "DataRes<UsersAccounts>",
      responseImport: "@/types",
    } as ApiConfig,
    
    // 也可以手动指定函数名（如果 URL 最后一段重复，会自动加分类前缀）
    AccountLogin: {
      url: "/Users/AccountLogin",
      method: "POST",
      description: "账户登录",
      response: "DataRes<String>",
      responseImport: "@/types",
    } as ApiConfig,
  },
};
```

## 函数命名规则

### 自动命名（推荐）

**优先使用 URL 最后一段作为函数名**：

- URL: `/Users/Accounts` → 函数名: `Accounts`
- URL: `/Users/AccountLogin` → 函数名: `AccountLogin`
- URL: `/Cards/balance` → 函数名: `Balance`

### 重复检测与处理

如果不同分类下有相同的 URL 最后一段，生成器会：

1. **自动检测重复**：扫描所有分类，检测函数名是否重复
2. **自动添加前缀**：如果重复，自动加上分类前缀
   - 例如：`users.Balance` 和 `cards.Balance` 重复
   - 自动重命名为：`UsersBalance` 和 `CardsBalance`
3. **输出提示信息**：生成完成后会显示所有重复的函数名，方便手动调整

### 手动指定函数名

如果配置中的 key 不是以 `create`、`get`、`update`、`delete` 开头，则认为是手动指定的函数名，会直接使用：

```typescript
users: {
  // 手动指定函数名
  getAccountInfo: {
    url: "/Users/Accounts",
    method: "POST",
    // ...
  }
}
```

## 生成的文件

- 输出目录：`src/api/`
- 每个分类生成一个文件（如 `Users.ts`、`Cards.ts`）
- 自动生成 `index.ts` 统一导出

## 特性

- ✅ 自动备份已生成的文件
- ✅ 支持 TypeScript 类型生成
- ✅ 支持路径参数、查询参数、请求体参数
- ✅ 自动清理旧备份（保留最近5个）
- ✅ **智能函数命名**：自动从 URL 提取函数名
- ✅ **重复检测**：自动检测并处理重复的函数名
- ✅ **提示信息**：生成时显示重复的函数名，方便手动调整


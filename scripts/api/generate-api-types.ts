/**
 * ============================================================================
 * API 类型定义生成脚本
 * ============================================================================
 * 
 * 功能说明：
 * - 从 swagger.json 自动生成 types/api.d.ts 类型定义文件
 * - 从 scripts/api/base-types.d.ts 读取基础类型模板
 * - 从 components.schemas 中提取业务数据类型并追加到基础类型之后
 * 
 * 使用方法：
 * - npm run types:generate
 * - 或: tsx scripts/api/generate-api-types.ts
 * 
 * 输出：
 * - 生成到 types/api.d.ts（会备份原文件）
 * 
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';

interface SwaggerSchema {
  type?: string;
  format?: string;
  $ref?: string;
  properties?: Record<string, SwaggerSchema>;
  items?: SwaggerSchema;
  nullable?: boolean;
  description?: string;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  enum?: any[];
  additionalProperties?: boolean | SwaggerSchema;
}

interface SwaggerDoc {
  components?: {
    schemas?: Record<string, SwaggerSchema>;
  };
}

/**
 * 清理类型名称（移除命名空间，提取类名）
 */
function cleanTypeName(typeName: string): string {
  // 移除命名空间前缀，只保留类名
  const parts = typeName.split('.');
  let name = parts[parts.length - 1];
  
  // 移除 Dto 后缀（可选，保持原样也可以）
  // if (name.endsWith('Dto')) {
  //   name = name.slice(0, -3);
  // }
  
  return name;
}

/**
 * Swagger 类型转 TypeScript 类型
 */
function swaggerTypeToTsType(
  schema: SwaggerSchema | undefined,
  schemas: Record<string, SwaggerSchema> = {},
  visited: Set<string> = new Set()
): string {
  if (!schema) return 'any';
  
  if (schema.$ref) {
    const refName = schema.$ref.split('/').pop() || '';
    const cleanName = cleanTypeName(refName);
    
    // 对于 $ref，直接返回清理后的类型名
    // 不需要递归展开，因为引用的类型会在后续步骤中单独生成接口定义
    // 这样同一个类型可以被多个字段引用（如 amount 和 reversedAmount 都引用 PaymentAmount）
    return cleanName;
  }
  
  if (schema.type === 'array' && schema.items) {
    const itemType = swaggerTypeToTsType(schema.items, schemas, visited);
    return `${itemType}[]`;
  }
  
  if (schema.type === 'object') {
    // 如果没有 properties，则返回 any
    if (!schema.properties) {
      return 'any';
    }
    // 如果有 properties 但没有 $ref，说明是内联对象
    // 这种情况会在 generateInterface 中处理，这里返回 any
    return 'any';
  }
  
  const typeMap: Record<string, string> = {
    'string': 'string',
    'integer': 'number',
    'int32': 'number',
    'int64': 'number',
    'number': 'number',
    'double': 'number',
    'float': 'number',
    'boolean': 'boolean',
  };
  
  return typeMap[schema.type || ''] || typeMap[schema.format || ''] || 'any';
}

/**
 * 生成接口属性
 */
function generateInterfaceProperty(
  name: string,
  schema: SwaggerSchema,
  schemas: Record<string, SwaggerSchema>,
  visited: Set<string> = new Set()
): string {
  // 处理可选字段：nullable 表示字段可以为 null
  // 在 TypeScript 中，我们使用 ? 表示字段可选，或使用 | null 表示值可以为 null
  // 为了简化，这里使用 ? 表示可选（可以为 null 或不存在）
  const optional = schema.nullable ? '?' : '';
  const type = swaggerTypeToTsType(schema, schemas, visited);
  const description = schema.description ? `  /** ${schema.description} */\n` : '';
  
  return `${description}  ${name}${optional}: ${type};`;
}

/**
 * 生成接口定义
 */
function generateInterface(
  name: string,
  schema: SwaggerSchema,
  schemas: Record<string, SwaggerSchema>
): string {
  const cleanName = cleanTypeName(name);
  let code = '';
  
  if (schema.description) {
    code += `/**\n * ${schema.description}\n */\n`;
  } else {
    code += `/**\n * ${cleanName}\n */\n`;
  }
  
  code += `export interface ${cleanName} {\n`;
  
  if (schema.properties) {
    // 每个属性都使用独立的 visited Set，避免同一接口中多个字段引用相同类型时被错误地标记为已访问
    // 这样可以支持同一个接口中有多个字段引用同一个类型（如 amount 和 reversedAmount 都引用 PaymentAmount）
    for (const [propName, propSchema] of Object.entries(schema.properties)) {
      const visited = new Set<string>(); // 为每个属性创建独立的 visited Set
      code += generateInterfaceProperty(propName, propSchema, schemas, visited) + '\n';
    }
  }
  
  code += '}\n\n';
  
  return code;
}

/**
 * 读取基础类型定义模板
 * 从 scripts/api/base-types.d.ts 读取基础类型
 */
function readBaseTypes(): string {
  const baseTypesPath = path.join(process.cwd(), 'scripts', 'api', 'base-types.d.ts');
  
  if (fs.existsSync(baseTypesPath)) {
    const content = fs.readFileSync(baseTypesPath, 'utf-8');
    // 移除文件头部的模板说明注释，保留实际类型定义
    // 找到第一个 export 或 interface 或 type 的位置
    const lines = content.split('\n');
    let startIndex = 0;
    
    // 跳过文件头部的注释和空行，找到第一个类型定义
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith('export ') || line.startsWith('// ====================')) {
        startIndex = i;
        break;
      }
    }
    
    // 构建新的文件头
    const header = `/**
 * API 接口类型定义
 * 
 * 统一管理所有 API 相关的类型定义
 * 便于代码生成器和类型维护
 * 
 * 注意：通用类型部分由 scripts/api/base-types.d.ts 模板维护
 * 业务数据类型部分由 swagger.json 自动生成
 */

`;
    
    // 返回文件头 + 基础类型定义
    return header + lines.slice(startIndex).join('\n');
  }
  
  // 如果模板文件不存在，返回错误提示
  throw new Error(`基础类型模板文件不存在: ${baseTypesPath}\n请创建 scripts/api/base-types.d.ts 文件`);
}

/**
 * 备份文件
 * 统一备份到目标目录的 .backup 子目录中
 */
function backupFile(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  
  const dir = path.dirname(filePath);
  const fileName = path.basename(filePath, path.extname(filePath));
  const ext = path.extname(filePath);
  
  // 创建 .backup 目录
  const backupRoot = path.join(dir, '.backup');
  if (!fs.existsSync(backupRoot)) {
    fs.mkdirSync(backupRoot, { recursive: true });
  }
  
  // 生成时间戳：YYYY-MM-DD_HHMMSS
  const now = new Date();
  const date = now.toISOString().slice(0, 10); // YYYY-MM-DD
  const time = now.toISOString().slice(11, 19).replace(/:/g, ''); // HHMMSS
  const timestamp = `${date}_${time}`;
  
  // 备份文件路径：.backup/文件名.扩展名.时间戳
  const backupPath = path.join(backupRoot, `${fileName}${ext}.${timestamp}`);
  fs.copyFileSync(filePath, backupPath);
  console.log(`📦 已备份原文件到: ${path.relative(process.cwd(), backupPath)}`);
}

/**
 * 清理旧备份
 * 从 .backup 目录中清理旧备份文件
 */
function cleanupOldBackups(backupRoot: string, fileName: string, keep: number = 5): void {
  if (!fs.existsSync(backupRoot)) return;
  
  const ext = '.d.ts';
  const items = fs
    .readdirSync(backupRoot)
    .filter((name) => name.startsWith(`${fileName}${ext}.`))
    .map((name) => {
      const p = path.join(backupRoot, name);
      return { name, path: p, stat: fs.statSync(p) };
    })
    .filter((x) => x.stat.isFile())
    .sort((a, b) => b.stat.mtimeMs - a.stat.mtimeMs);

  if (items.length > keep) {
    items.slice(keep).forEach((item) => {
      fs.unlinkSync(item.path);
      console.log(`🗑️  删除旧备份: ${item.name}`);
    });
  }
}

/**
 * 主函数
 */
function main(): void {
  try {
    console.log('🚀 开始生成 API 类型定义...\n');
    
    // 读取 swagger.json
    const swaggerPath = path.join(process.cwd(), 'docs', 'swagger.json');
    if (!fs.existsSync(swaggerPath)) {
      throw new Error(`Swagger 文件不存在: ${swaggerPath}`);
    }
    
    console.log(`📖 读取 Swagger 文件: ${path.relative(process.cwd(), swaggerPath)}`);
    const swaggerContent = fs.readFileSync(swaggerPath, 'utf-8');
    const swaggerDoc: SwaggerDoc = JSON.parse(swaggerContent);
    
    const schemas = swaggerDoc.components?.schemas || {};
    
    if (Object.keys(schemas).length === 0) {
      throw new Error('Swagger 文件中没有找到 schemas 定义');
    }
    
    console.log(`🔄 解析 ${Object.keys(schemas).length} 个数据模型...`);
    
    // 备份原文件
    const outputPath = path.join(process.cwd(), 'types', 'api.d.ts');
    const outputDir = path.dirname(outputPath);
    
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    if (fs.existsSync(outputPath)) {
      backupFile(outputPath);
      // 清理旧备份（备份文件在 .backup 目录中）
      const backupRoot = path.join(outputDir, '.backup');
      cleanupOldBackups(backupRoot, 'api', 5);
    }
    
    // 读取基础类型
    const baseTypes = readBaseTypes();
    
    // 生成业务数据类型
    let businessTypes = '\n\n// ==================== 业务数据类型（从 Swagger 自动生成）====================\n\n';
    
    // 收集所有被引用的类型名称
    const referencedTypes = new Set<string>();
    
    // 递归收集所有嵌套引用的类型
    const collectReferencedTypes = (schema: SwaggerSchema, visited: Set<string> = new Set()): void => {
      if (!schema) return;
      
      // 处理 $ref 引用
      if (schema.$ref) {
        const refName = schema.$ref.split('/').pop() || '';
        if (refName && !visited.has(refName)) {
          visited.add(refName);
          referencedTypes.add(refName);
          
          // 递归收集被引用类型内部的嵌套引用
          const refSchema = schemas[refName];
          if (refSchema) {
            collectReferencedTypes(refSchema, visited);
          }
        }
      }
      
      // 处理数组类型的 items
      if (schema.items) {
        collectReferencedTypes(schema.items, visited);
      }
      
      // 处理对象的 properties
      if (schema.properties) {
        for (const prop of Object.values(schema.properties)) {
          collectReferencedTypes(prop, visited);
        }
      }
      
      // 处理 additionalProperties（对象作为值的类型）
      if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
        collectReferencedTypes(schema.additionalProperties as SwaggerSchema, visited);
      }
    };
    
    // 遍历所有 schemas，收集所有 $ref 引用的类型（包括嵌套的）
    for (const [name, schema] of Object.entries(schemas)) {
      collectReferencedTypes(schema);
    }
    
    // 过滤并生成业务数据类型（响应类型）
    // 只提取 Model 相关的类型，排除 Result 包装类型、DTO 类型等
    const responseSchemas = Object.entries(schemas).filter(([name]) => {
      // 只保留 Model 相关的业务数据类型
      // 包括：UsersKycStart, UserKycStuts, AccountsBalanceData 等
      // 或者被其他类型引用的类型
      return (name.includes('Model.') && 
             !name.includes('Result') && 
             !name.includes('Dto') && 
             !name.includes('Controllers') &&
             !name.startsWith('Sugar.Models.')) ||
             referencedTypes.has(name);
    });
    
    // 过滤并生成请求参数类型（DTO 类型）
    const requestSchemas = Object.entries(schemas).filter(([name]) => {
      // 提取 DTO 类型（请求参数类型）
      return name.includes('Dto') || 
             (name.includes('Controllers.') && !name.includes('Result'));
    });
    
    // 按名称排序
    responseSchemas.sort(([a], [b]) => cleanTypeName(a).localeCompare(cleanTypeName(b)));
    requestSchemas.sort(([a], [b]) => cleanTypeName(a).localeCompare(cleanTypeName(b)));
    
    let responseCount = 0;
    let requestCount = 0;
    
    // 生成响应类型
    for (const [name, schema] of responseSchemas) {
      if (schema.type === 'object' && schema.properties) {
        businessTypes += generateInterface(name, schema, schemas);
        responseCount++;
      }
    }
    
    // 生成请求参数类型
    if (requestSchemas.length > 0) {
      businessTypes += '\n// ==================== 请求参数类型 ====================\n\n';
      for (const [name, schema] of requestSchemas) {
        if (schema.type === 'object' && schema.properties) {
          businessTypes += generateInterface(name, schema, schemas);
          requestCount++;
        }
      }
    }
    
    const generatedCount = responseCount + requestCount;
    
    // 组合完整内容
    const fullContent = baseTypes + businessTypes;
    
    // 写入文件
    fs.writeFileSync(outputPath, fullContent, 'utf-8');
    
    console.log(`\n✅ 生成完成！\n`);
    console.log(`📊 统计：`);
    console.log(`   - 数据模型总数：${Object.keys(schemas).length}`);
    console.log(`   - 响应类型数：${responseSchemas.length}`);
    console.log(`   - 请求类型数：${requestSchemas.length}`);
    console.log(`   - 生成接口总数：${generatedCount}`);
    console.log(`   - 输出文件：${path.relative(process.cwd(), outputPath)}\n`);
    console.log(`💡 提示：通用类型部分请编辑 scripts/api/base-types.d.ts 维护，业务数据类型和请求参数类型由脚本自动生成\n`);
    
  } catch (error: any) {
    console.error('\n❌ 生成失败：', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// 执行
main();


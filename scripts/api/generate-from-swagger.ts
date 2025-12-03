/**
 * ============================================================================
 * Swagger 转 API 配置生成脚本
 * ============================================================================
 * 
 * 功能说明：
 * - 从 swagger.json 自动生成 api-configs.ts 配置
 * - 支持 OpenAPI 3.0 规范
 * - 自动提取路径、方法、参数、响应类型
 * - 按 tags 自动分类
 * 
 * 使用方法：
 * - npm run swagger:generate
 * - 或: tsx scripts/api/generate-from-swagger.ts
 * 
 * 输出：
 * - 生成到 scripts/api/api-configs.ts（会备份原文件）
 * 
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';
import type { ApiConfig, ApiParamDef } from './api-generator/core/types.js';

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
}

interface SwaggerParameter {
  name: string;
  in: 'query' | 'path' | 'header' | 'cookie';
  required?: boolean;
  schema?: SwaggerSchema;
  description?: string;
}

interface SwaggerOperation {
  tags?: string[];
  summary?: string;
  description?: string;
  parameters?: SwaggerParameter[];
  requestBody?: {
    content?: {
      'application/json'?: {
        schema?: SwaggerSchema;
      };
      'text/json'?: {
        schema?: SwaggerSchema;
      };
    };
  };
  responses?: {
    [status: string]: {
      description?: string;
      content?: {
        'application/json'?: {
          schema?: SwaggerSchema;
        };
        'text/plain'?: {
          schema?: SwaggerSchema;
        };
      };
    };
  };
}

interface SwaggerDoc {
  paths: Record<string, {
    get?: SwaggerOperation;
    post?: SwaggerOperation;
    put?: SwaggerOperation;
    delete?: SwaggerOperation;
  }>;
  components?: {
    schemas?: Record<string, SwaggerSchema>;
  };
}

/**
 * 解析 $ref 引用，提取类型名称
 * 支持嵌套泛型，如 Result`1[[List`1[[Type]]]] -> DataRes<Type[]>
 */
function extractTypeFromRef($ref: string): string {
  if (!$ref) return 'any';
  
  // 提取最后一个路径段（类型名）
  const parts = $ref.split('/');
  let typeName = parts[parts.length - 1];
  
  // 处理 .NET 泛型格式：Result`1[[Type, Assembly, ...]]
  // 支持嵌套：Result`1[[List`1[[Type, ...]], ...]]
  const resultMatch = typeName.match(/Result`1\[\[([^\]]+)\]/);
  if (resultMatch) {
    const innerType = resultMatch[1].split(',')[0].trim();
    
    // 检查是否是 List`1[[Type, ...]] 格式（嵌套泛型）
    const listMatch = innerType.match(/List`1\[\[([^\]]+)\]/);
    if (listMatch) {
      // 提取 List 内部的类型
      const listInnerType = listMatch[1].split(',')[0].trim();
      const className = listInnerType.split('.').pop() || listInnerType;
      // 返回 DataRes<Type[]>
      return `DataRes<${className}[]>`;
    }
    
    // 普通类型，提取类名（忽略命名空间）
    const className = innerType.split('.').pop() || innerType;
    return `DataRes<${className}>`;
  }
  
  // 处理单独的 List`1[[Type, ...]]
  const listMatch = typeName.match(/List`1\[\[([^\]]+)\]/);
  if (listMatch) {
    const innerType = listMatch[1].split(',')[0].trim();
    const className = innerType.split('.').pop() || innerType;
    return `${className}[]`;
  }
  
  // 提取类名（忽略命名空间）
  return typeName.split('.').pop() || typeName;
}

/**
 * 判断响应类型是否需要从 @/types 导入
 * 业务数据类型（如 UsersKycStart、UserKycStuts）应该从 @/types 导入
 * 通用类型（如 DataRes<any>）从 @/utils/http/request 导入
 */
function shouldImportFromTypes(responseType: string): boolean {
  if (!responseType || responseType === 'any') {
    return false;
  }
  
  // 如果包含泛型，提取内部类型
  if (responseType.includes('<')) {
    const match = responseType.match(/<([^>]+)>/);
    if (match) {
      const innerType = match[1].trim();
      // 排除基础类型和通用类型
      const basicTypes = ['string', 'number', 'boolean', 'any', 'null', 'void', 'T'];
      // 如果内部类型不是基础类型，说明是业务数据类型
      return !basicTypes.includes(innerType);
    }
  }
  
  // 如果是数组类型，检查元素类型
  if (responseType.endsWith('[]')) {
    const elementType = responseType.slice(0, -2);
    return shouldImportFromTypes(elementType);
  }
  
  return false;
}

/**
 * Swagger 类型转 TypeScript 类型
 */
function swaggerTypeToTsType(schema: SwaggerSchema | undefined, schemas: Record<string, SwaggerSchema> = {}): string {
  if (!schema) return 'any';
  
  if (schema.$ref) {
    return extractTypeFromRef(schema.$ref);
  }
  
  if (schema.type === 'array' && schema.items) {
    const itemType = swaggerTypeToTsType(schema.items, schemas);
    return `${itemType}[]`;
  }
  
  if (schema.type === 'object' && schema.properties) {
    // 对于复杂对象，返回 any 或对象类型名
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
 * 从路径和方法生成函数名
 */
function generateFunctionName(path: string, method: string): string {
  // 移除首尾斜杠
  let name = path.replace(/^\/|\/$/g, '');
  
  // 将路径转换为驼峰命名
  name = name
    .split('/')
    .map(part => {
      // 移除路径参数占位符
      part = part.replace(/[{}]/g, '');
      // 首字母大写
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join('');
  
  // 方法前缀
  const methodPrefix = method.toLowerCase();
  const prefixes: Record<string, string> = {
    'get': 'get',
    'post': 'create',
    'put': 'update',
    'delete': 'delete',
  };
  
  const prefix = prefixes[methodPrefix] || methodPrefix;
  
  // 如果已经以对应前缀开头，则不重复添加
  if (name.toLowerCase().startsWith(prefix)) {
    return prefix + name;
  }
  
  return prefix + name;
}

/**
 * 提取路径参数
 */
function extractPathParams(path: string): ApiParamDef[] {
  const params: ApiParamDef[] = [];
  const matches = path.matchAll(/\{([^}]+)\}/g);
  
  for (const match of matches) {
    const paramName = match[1];
    params.push({
      name: paramName,
      type: 'string',
      required: true,
      description: `${paramName} 参数`,
    });
  }
  
  return params;
}

/**
 * 从 schema 提取参数定义
 */
function extractParamsFromSchema(
  schema: SwaggerSchema | undefined,
  schemas: Record<string, SwaggerSchema> = {}
): ApiParamDef[] {
  if (!schema) return [];
  
  // 如果是 $ref，从 schemas 中查找
  if (schema.$ref) {
    const refName = schema.$ref.split('/').pop() || '';
    const refSchema = schemas[refName];
    if (refSchema) {
      return extractParamsFromSchema(refSchema, schemas);
    }
    return [];
  }
  
  if (!schema.properties) return [];
  
  const params: ApiParamDef[] = [];
  
  for (const [name, prop] of Object.entries(schema.properties)) {
    params.push({
      name,
      type: swaggerTypeToTsType(prop, schemas),
      required: !prop.nullable,
      description: prop.description || '',
    });
  }
  
  return params;
}

/**
 * 生成 API 配置
 */
function generateApiConfig(
  path: string,
  method: string,
  operation: SwaggerOperation,
  schemas: Record<string, SwaggerSchema> = {}
): ApiConfig {
  const config: ApiConfig = {
    url: path,
    method: method.toUpperCase() as 'GET' | 'POST' | 'PUT' | 'DELETE',
    description: operation.summary || operation.description || '',
  };
  
  // 路径参数
  const pathParams = extractPathParams(path);
  if (pathParams.length > 0) {
    config.pathParams = pathParams;
  }
  
  // 查询参数和路径参数（从 parameters 提取）
  const queryParams: ApiParamDef[] = [];
  const pathParamsFromOperation: ApiParamDef[] = [];
  
  if (operation.parameters) {
    for (const param of operation.parameters) {
      const paramDef: ApiParamDef = {
        name: param.name,
        type: swaggerTypeToTsType(param.schema, schemas),
        required: param.required || false,
        description: param.description || '',
      };
      
      if (param.in === 'query') {
        queryParams.push(paramDef);
      } else if (param.in === 'path') {
        pathParamsFromOperation.push(paramDef);
      }
    }
  }
  
  if (queryParams.length > 0) {
    config.params = queryParams;
  }
  
  // 合并路径参数
  if (pathParamsFromOperation.length > 0) {
    config.pathParams = [...(config.pathParams || []), ...pathParamsFromOperation];
  }
  
  // 请求体参数
  if (operation.requestBody?.content) {
    const jsonSchema = operation.requestBody.content['application/json']?.schema ||
                      operation.requestBody.content['text/json']?.schema;
    
    if (jsonSchema) {
      const dataParams = extractParamsFromSchema(jsonSchema, schemas);
      if (dataParams.length > 0) {
        config.data = dataParams;
      }
    }
  }
  
  // 响应类型
  const successResponse = operation.responses?.['200'];
  if (successResponse?.content) {
    const jsonSchema = successResponse.content['application/json']?.schema ||
                      successResponse.content['text/plain']?.schema;
    
    if (jsonSchema?.$ref) {
      // 如果是 $ref，先尝试从 schemas 中查找，检查是否有数组类型
      const refName = jsonSchema.$ref.split('/').pop() || '';
      const refSchema = schemas[refName];
      
      let responseType: string;
      
      // 如果 schema 中 data 字段是数组类型，需要特殊处理
      if (refSchema && refSchema.properties?.data?.type === 'array') {
        // 从 $ref 提取类型，然后检查 data 字段
        const baseType = extractTypeFromRef(jsonSchema.$ref);
        // 如果 baseType 是 DataRes<T>，需要检查 T 是否是数组
        // 这里我们需要从 schema 中提取数组元素类型
        const dataSchema = refSchema.properties.data;
        if (dataSchema.items?.$ref) {
          const itemType = extractTypeFromRef(dataSchema.items.$ref);
          // 移除命名空间，只保留类名
          const className = itemType.split('.').pop() || itemType;
          responseType = `DataRes<${className}[]>`;
        } else {
          responseType = baseType;
        }
      } else {
        responseType = extractTypeFromRef(jsonSchema.$ref);
      }
      
      config.response = responseType;
      // 判断是否为业务数据类型，决定导入路径
      config.responseImport = shouldImportFromTypes(responseType) ? '@/types' : '@/utils/http/request';
    } else if (jsonSchema) {
      const responseType = swaggerTypeToTsType(jsonSchema, schemas);
      config.response = responseType;
      config.responseImport = shouldImportFromTypes(responseType) ? '@/types' : '@/utils/http/request';
    }
  } else {
    config.response = 'any';
    config.responseImport = '@/utils/http/request';
  }
  
  return config;
}

/**
 * 清理旧备份，仅保留最近 N 个
 */
function cleanupOldBackups(backupRoot: string, keep: number = 5): void {
  if (!fs.existsSync(backupRoot)) return;
  const items = fs
    .readdirSync(backupRoot)
    .filter((name) => name.startsWith('api-configs.ts.'))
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
 * 转义字符串中的特殊字符
 */
function escapeString(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r');
}

/**
 * 生成配置代码
 */
function generateConfigCode(configsByTag: Record<string, Record<string, ApiConfig>>): string {
  let code = `/**
 * ============================================================================
 * HTTP API 配置文件
 * ============================================================================
 * 
 * 功能说明：
 * - 定义项目中所有 HTTP API 接口的配置
 * - 支持按分类组织（如 user、order 等）
 * - 自动生成 TypeScript 类型定义和调用函数
 * 
 * 配置项说明：
 * - url: API 路径（支持路径参数 {id} 或 :id）
 * - method: HTTP 方法（GET/POST/PUT/DELETE）
 * - description: 接口描述（会生成到 JSDoc）
 * - params: URL 查询参数（?key=value 形式）
 * - data: 请求体参数（body）
 * - pathParams: 路径参数（如 /user/{id} 中的 {id}）
 * - response: 响应数据类型名称
 * - responseImport: 响应类型的导入路径（如 '@/types'）
 * - loading: 是否显示 loading（true/false）
 * - responseType: 响应数据类型（'text' | 'arraybuffer'）
 * 
 * 使用流程：
 * 1. 在此文件中添加或修改 API 配置
 * 2. 运行 npm run api:generate 生成代码
 * 3. 在 src/api/ 目录下查看生成的代码
 * 
 * 注意事项：
 * - 此文件由 swagger.json 自动生成
 * - 修改配置后需要重新运行生成命令
 * - 生成的文件会自动备份，可放心覆盖
 * - 不要手动修改生成的文件（会被覆盖）
 * 
 * ============================================================================
 */

import type { ApiConfig } from "./api-generator/core/types.js";

export const API_CONFIGS = {
`;

  // 生成每个分类的配置
  for (const [tag, configs] of Object.entries(configsByTag)) {
    code += `  // ==================== ${tag} ====================\n`;
    code += `  ${tag}: {\n`;
    
    for (const [functionName, config] of Object.entries(configs)) {
      code += `    /** ${escapeString(config.description)} */\n`;
      code += `    ${functionName}: {\n`;
      code += `      url: "${escapeString(config.url)}",\n`;
      code += `      method: "${config.method}",\n`;
      code += `      description: "${escapeString(config.description)}",\n`;
      
      if (config.pathParams && config.pathParams.length > 0) {
        code += `      pathParams: [\n`;
        for (const param of config.pathParams) {
          code += `        { name: "${param.name}", type: "${param.type}", required: ${param.required}, description: "${escapeString(param.description)}" },\n`;
        }
        code += `      ],\n`;
      }
      
      if (config.params && config.params.length > 0) {
        code += `      params: [\n`;
        for (const param of config.params) {
          code += `        { name: "${param.name}", type: "${param.type}", required: ${param.required}, description: "${escapeString(param.description)}" },\n`;
        }
        code += `      ],\n`;
      }
      
      if (config.data && config.data.length > 0) {
        code += `      data: [\n`;
        for (const param of config.data) {
          code += `        { name: "${param.name}", type: "${param.type}", required: ${param.required}, description: "${escapeString(param.description)}" },\n`;
        }
        code += `      ],\n`;
      }
      
      if (config.response) {
        code += `      response: "${config.response}",\n`;
      }
      
      if (config.responseImport) {
        code += `      responseImport: "${config.responseImport}",\n`;
      }
      
      code += `    } as ApiConfig,\n\n`;
    }
    
    code += `  },\n\n`;
  }
  
  code += `} as const;\n`;
  
  return code;
}

/**
 * 主函数
 */
function main(): void {
  try {
    console.log('🚀 开始从 Swagger 生成 API 配置...\n');
    
    // 读取 swagger.json
    const swaggerPath = path.join(process.cwd(), 'docs', 'swagger.json');
    if (!fs.existsSync(swaggerPath)) {
      throw new Error(`Swagger 文件不存在: ${swaggerPath}`);
    }
    
    console.log(`📖 读取 Swagger 文件: ${path.relative(process.cwd(), swaggerPath)}`);
    const swaggerContent = fs.readFileSync(swaggerPath, 'utf-8');
    const swaggerDoc: SwaggerDoc = JSON.parse(swaggerContent);
    
    // 备份原 api-configs.ts
    const apiConfigsPath = path.join(process.cwd(), 'scripts', 'api', 'api-configs.ts');
    if (fs.existsSync(apiConfigsPath)) {
      const backupRoot = path.join(process.cwd(), 'scripts', 'api', '.backup');
      // 格式：2025-11-27_033838
      const now = new Date();
      const date = now.toISOString().slice(0, 10).replace(/-/g, '-'); // YYYY-MM-DD
      const time = now.toISOString().slice(11, 19).replace(/:/g, ''); // HHMMSS
      const timestamp = `${date}_${time}`;
      
      if (!fs.existsSync(backupRoot)) {
        fs.mkdirSync(backupRoot, { recursive: true });
      }
      
      const backupPath = path.join(backupRoot, `api-configs.ts.${timestamp}`);
      fs.copyFileSync(apiConfigsPath, backupPath);
      console.log(`📦 已备份原配置到: ${path.relative(process.cwd(), backupPath)}\n`);
      
      // 清理旧备份，仅保留最近 5 个
      cleanupOldBackups(backupRoot, 5);
    }
    
    // 按 tags 分类组织
    const configsByTag: Record<string, Record<string, ApiConfig>> = {};
    const schemas = swaggerDoc.components?.schemas || {};
    
    console.log('🔄 解析 API 路径...');
    
    // 遍历所有路径
    for (const [path, methods] of Object.entries(swaggerDoc.paths)) {
      for (const [method, operation] of Object.entries(methods)) {
        if (!operation) continue;
        
        // 获取 tag（默认使用第一个，如果没有则使用 'default'）
        const tag = (operation.tags && operation.tags[0]) || 'default';
        const tagKey = tag.toLowerCase();
        
        // 生成函数名
        const functionName = generateFunctionName(path, method);
        
        // 生成配置
        const config = generateApiConfig(path, method, operation, schemas);
        
        if (!configsByTag[tagKey]) {
          configsByTag[tagKey] = {};
        }
        
        configsByTag[tagKey][functionName] = config;
      }
    }
    
    console.log('✍️  生成配置文件...');
    
    // 生成 TypeScript 代码
    const code = generateConfigCode(configsByTag);
    
    // 写入文件
    fs.writeFileSync(apiConfigsPath, code, 'utf-8');
    
    // 统计信息
    let totalApis = 0;
    for (const configs of Object.values(configsByTag)) {
      totalApis += Object.keys(configs).length;
    }
    
    console.log(`\n✅ 生成完成！\n`);
    console.log(`📊 统计：`);
    console.log(`   - 分类数：${Object.keys(configsByTag).length}`);
    console.log(`   - 接口总数：${totalApis}`);
    console.log(`   - 输出文件：${path.relative(process.cwd(), apiConfigsPath)}\n`);
    console.log(`💡 提示：运行 npm run api:generate 生成 API 代码\n`);
    
  } catch (error: any) {
    console.error('\n❌ 生成失败：', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// 执行
main();


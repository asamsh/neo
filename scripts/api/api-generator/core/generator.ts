/**
 * 通用 API 代码生成器 - 核心生成逻辑
 * 
 * 可在任何项目中使用，不依赖特定框架
 */

import * as fs from 'fs';
import * as path from 'path';
import type { ApiConfig, ApiParamDef, ApiCategory, ApiConfigCollection, GeneratorConfig } from './types';

/**
 * 从 URL 提取最后一段并转换为驼峰命名
 */
function toCamelCase(str: string): string {
  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return str
    .split(/(?=[A-Z])|[-_]/)
    .map(part => capitalize(part.toLowerCase()))
    .join('');
}

/**
 * 从 URL 提取函数名（使用最后一段）
 */
export function extractFunctionNameFromUrl(url: string): string {
  // 移除首尾斜杠和路径参数
  const cleanUrl = url.replace(/^\/|\/$/g, '').replace(/\{[^}]+\}/g, '');
  const parts = cleanUrl.split('/').filter(Boolean);
  
  // 获取最后一段
  const lastPart = parts[parts.length - 1] || cleanUrl;
  
  // 转换为驼峰命名
  return toCamelCase(lastPart);
}

/**
 * 检测函数名是否在所有配置中重复，并返回重复信息
 */
function checkFunctionNameDuplicate(
  functionName: string,
  currentCategory: string,
  currentUrl: string,
  allConfigs: ApiConfigCollection
): { isDuplicate: boolean; duplicateInfo?: { category: string; url: string; key: string } } {
  for (const [category, apis] of Object.entries(allConfigs)) {
    // 跳过当前分类
    if (category === currentCategory) continue;
    
    // 检查其他分类中是否有相同的函数名
    for (const [apiKey, apiConfig] of Object.entries(apis)) {
      // 如果其他分类的 key 就是目标函数名，则重复
      if (apiKey === functionName) {
        return {
          isDuplicate: true,
          duplicateInfo: { category, url: apiConfig.url, key: apiKey }
        };
      }
      
      // 如果其他分类的 URL 最后一段也是目标函数名，则重复
      const otherFunctionName = extractFunctionNameFromUrl(apiConfig.url);
      if (otherFunctionName === functionName) {
        return {
          isDuplicate: true,
          duplicateInfo: { category, url: apiConfig.url, key: apiKey }
        };
      }
    }
  }
  
  return { isDuplicate: false };
}

/**
 * 重复信息类型
 */
export interface DuplicateInfo {
  functionName: string;
  category: string;
  url: string;
  key: string;
  duplicateWith: {
    category: string;
    url: string;
    key: string;
  };
}

/**
 * 生成最终函数名（处理重复情况）
 */
export function generateFinalFunctionName(
  configKey: string,           // 配置中的 key（手动指定的函数名）
  url: string,                  // API URL
  category: string,            // 分类名
  allConfigs: ApiConfigCollection,  // 所有配置（用于检测重复）
  duplicates?: DuplicateInfo[]  // 重复信息收集数组
): string {
  // 1. 如果配置中的 key 看起来是手动指定的（不是自动生成的 createXxx 格式），直接使用
  const isManualName = !configKey.startsWith('create') && 
                       !configKey.startsWith('get') && 
                       !configKey.startsWith('update') && 
                       !configKey.startsWith('delete');
  
  if (isManualName) {
    // 检查手动指定的名称是否重复
    const duplicateCheck = checkFunctionNameDuplicate(configKey, category, url, allConfigs);
    if (duplicateCheck.isDuplicate && duplicateCheck.duplicateInfo) {
      // 记录重复信息
      if (duplicates) {
        duplicates.push({
          functionName: configKey,
          category,
          url,
          key: configKey,
          duplicateWith: duplicateCheck.duplicateInfo
        });
      }
      // 如果重复，加上分类前缀
      const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
      return capitalize(category) + configKey;
    }
    return configKey;
  }
  
  // 2. 否则，从 URL 提取函数名
  let functionName = extractFunctionNameFromUrl(url);
  
  // 3. 检查是否重复
  const duplicateCheck = checkFunctionNameDuplicate(functionName, category, url, allConfigs);
  if (duplicateCheck.isDuplicate && duplicateCheck.duplicateInfo) {
    // 记录重复信息
    if (duplicates) {
      duplicates.push({
        functionName,
        category,
        url,
        key: configKey,
        duplicateWith: duplicateCheck.duplicateInfo
      });
    }
    // 如果重复，加上分类前缀
    const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
    functionName = capitalize(category) + functionName;
  }
  
  return functionName;
}

/**
 * 生成参数接口名称
 */
export function generateParamInterfaceName(apiName: string, type: 'pathParams' | 'params' | 'data'): string {
  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
  const suffixMap = {
    pathParams: 'PathParams',
    params: 'Params',
    data: 'Data'
  };
  const suffix = suffixMap[type];
  return capitalize(apiName) + suffix;
}

/**
 * 生成参数接口定义
 */
export function generateParamInterface(
  apiName: string,
  params: ApiParamDef[],
  type: 'pathParams' | 'params' | 'data'
): string {
  if (!params || params.length === 0) return '';
  
  const interfaceName = generateParamInterfaceName(apiName, type);
  const typeDescMap = {
    pathParams: '路径参数',
    params: 'URL 参数',
    data: '请求体参数'
  };
  const typeDesc = typeDescMap[type];
  
  let code = `/**\n`;
  code += ` * ${apiName} ${typeDesc}\n`;
  
  params.forEach(param => {
    const optional = param.required ? '' : '（可选）';
    code += ` * @property {${param.type}} ${param.name} ${param.description}${optional}\n`;
  });
  
  code += ` */\n`;
  code += `export interface ${interfaceName} {\n`;
  
  params.forEach(param => {
    const optional = param.required ? '' : '?';
    code += `  /** ${param.description} */\n`;
    code += `  ${param.name}${optional}: ${param.type};\n`;
  });
  
  code += `}\n\n`;
  
  return code;
}

/**
 * 生成 API 函数的 JSDoc
 */
function generateApiJSDoc(apiName: string, config: ApiConfig, typeAliasMap?: Map<string, string>): string {
  const hasPathParams = config.pathParams && config.pathParams.length > 0;
  const hasParams = config.params && config.params.length > 0;
  const hasData = config.data && config.data.length > 0;
  
  let code = `/**\n`;
  code += ` * ${config.description}\n`;
  
  // 生成 JSDoc 参数说明
  // 1. 路径参数
  if (hasPathParams) {
    code += ` * @param pathParams 路径参数\n`;
    config.pathParams!.forEach(param => {
      const optional = param.required ? '（必填）' : '（可选）';
      code += ` * @param pathParams.${param.name} ${param.description}${optional}\n`;
    });
  }
  
  // 2. 请求体参数
  if (hasData) {
    code += ` * @param data 请求体参数\n`;
    config.data!.forEach(param => {
      const optional = param.required ? '（必填）' : '（可选）';
      code += ` * @param data.${param.name} ${param.description}${optional}\n`;
    });
  }
  
  // 3. URL 查询参数
  if (hasParams) {
    code += ` * @param params URL 查询参数\n`;
    config.params!.forEach(param => {
      const optional = param.required ? '（必填）' : '（可选）';
      code += ` * @param params.${param.name} ${param.description}${optional}\n`;
    });
  }
  
  let responseTypeDoc = config.response || 'any';
  // 移除泛型占位符 <T>
  responseTypeDoc = responseTypeDoc.replace(/<T>/g, '');
  // 将单独的 T 替换为 any
  if (responseTypeDoc === 'T') {
    responseTypeDoc = 'any';
  }
  
  // 应用类型别名（如果有冲突）
  if (typeAliasMap && responseTypeDoc) {
    const genericMatch = responseTypeDoc.match(/<([^>]+)>/);
    if (genericMatch) {
      const innerType = genericMatch[1].trim();
      if (typeAliasMap.has(innerType)) {
        const alias = typeAliasMap.get(innerType)!;
        responseTypeDoc = responseTypeDoc.replace(innerType, alias);
      }
    } else {
      if (typeAliasMap.has(responseTypeDoc)) {
        responseTypeDoc = typeAliasMap.get(responseTypeDoc)!;
      }
    }
  }
  
  code += ` * @returns ${responseTypeDoc || 'ApiResponse'}\n`;
  code += ` */\n`;
  
  return code;
}

/**
 * 生成 API 函数
 */
export function generateApiFunction(
  apiName: string,
  config: ApiConfig,
  generatorConfig: GeneratorConfig = {},
  typeAliasMap?: Map<string, string>  // 类型别名映射
): string {
  const hasPathParams = config.pathParams && config.pathParams.length > 0;
  const hasParams = config.params && config.params.length > 0;
  const hasData = config.data && config.data.length > 0;
  
  // 获取方法名（支持自定义）
  const methodMap = {
    GET: generatorConfig.requestMethods?.get || 'get',
    POST: generatorConfig.requestMethods?.post || 'post',
    PUT: generatorConfig.requestMethods?.put || 'put',
    DELETE: generatorConfig.requestMethods?.delete || 'del',
  };
  const methodName = methodMap[config.method];
  
  // 检查函数名是否与导入的方法名冲突，如果冲突则添加前缀
  const allMethodNames = Object.values(methodMap);
  let functionName = apiName;
  if (allMethodNames.includes(apiName)) {
    // 如果函数名与 HTTP 方法名冲突，添加前缀（使用分类名或 'api'）
    functionName = `api${apiName.charAt(0).toUpperCase() + apiName.slice(1)}`;
  }
  
  let code = '';
  
  // 生成 JSDoc（如果启用）
  if (generatorConfig.jsdoc !== false) {
    code += generateApiJSDoc(apiName, config, typeAliasMap);
  }
  
  // 生成函数签名
  code += `export const ${functionName} = (`;
  
  // 检查所有参数是否都是可选的
  const allPathParamsOptional = config.pathParams?.every(p => !p.required) ?? true;
  const allParamsOptional = config.params?.every(p => !p.required) ?? true;
  const allDataOptional = config.data?.every(d => !d.required) ?? true;
  
  // 构建参数列表（顺序：pathParams, data, params）
  const functionParams: string[] = [];
  
  if (hasPathParams) {
    const pathParamsInterfaceName = generateParamInterfaceName(apiName, 'pathParams');
    const pathParamsOptional = allPathParamsOptional ? '?' : '';
    functionParams.push(`pathParams${pathParamsOptional}: ${pathParamsInterfaceName}`);
  }
  
  if (hasData) {
    const dataInterfaceName = generateParamInterfaceName(apiName, 'data');
    const dataOptional = allDataOptional ? '?' : '';
    functionParams.push(`data${dataOptional}: ${dataInterfaceName}`);
  }
  
  if (hasParams) {
    const paramsInterfaceName = generateParamInterfaceName(apiName, 'params');
    const paramsOptional = allParamsOptional ? '?' : '';
    functionParams.push(`params${paramsOptional}: ${paramsInterfaceName}`);
  }
  
  code += functionParams.join(', ');
  code += `) => {\n`;
  
  // 生成函数体
  // 如果指定了 responseType，但未指定 response，自动推断类型
  let responseType = config.response;
  if (!responseType && config.responseType) {
    if (config.responseType === 'arraybuffer') {
      responseType = 'ArrayBuffer';
    } else {
      responseType = 'any';
    }
  }
  responseType = responseType || 'any';
  // 移除泛型占位符 <T>
  responseType = responseType.replace(/<T>/g, '');
  // 将单独的 T 替换为 any
  if (responseType === 'T') {
    responseType = 'any';
  }
  
  // 应用类型别名（如果有冲突）
  if (typeAliasMap && responseType) {
    // 检查泛型中的类型是否需要别名
    const genericMatch = responseType.match(/<([^>]+)>/);
    if (genericMatch) {
      const innerType = genericMatch[1].trim();
      if (typeAliasMap.has(innerType)) {
        const alias = typeAliasMap.get(innerType)!;
        responseType = responseType.replace(innerType, alias);
      }
    } else {
      // 直接检查整个类型
      if (typeAliasMap.has(responseType)) {
        responseType = typeAliasMap.get(responseType)!;
      }
    }
  }
  
  // 处理 URL（如果有路径参数，需要动态拼接）
  let urlCode = '';
  if (hasPathParams) {
    // 生成 URL 拼接代码
    code += `  // 拼接路径参数\n`;
    let urlTemplate = config.url;
    
    // 替换路径参数
    config.pathParams!.forEach(param => {
      urlTemplate = urlTemplate.replace(`{${param.name}}`, `\${pathParams.${param.name}}`);
      urlTemplate = urlTemplate.replace(`:${param.name}`, `\${pathParams.${param.name}}`);
    });
    
    code += `  const url = \`${urlTemplate}\`;\n`;
    urlCode = 'url';
  } else {
    urlCode = `"${config.url}"`;
  }
  
  // 构建 config 对象（适配 neo-bank 的 request.ts 签名）
  const configParts: string[] = [];
  if (hasParams) {
    configParts.push('params');
  }
  if (config.loading !== undefined) {
    configParts.push(`mask: ${config.loading}`);
  }
  if (config.responseType && config.responseType !== 'text') {
    configParts.push(`responseType: '${config.responseType}'`);
  }
  
  // 根据 neo-bank 的 request.ts，方法签名是：
  // get<T>(url: string, config?: RequestConfig)
  // post<T>(url: string, data?: any, config?: RequestConfig)
  // put<T>(url: string, data?: any, config?: RequestConfig)
  // del<T>(url: string, config?: RequestConfig)
  
  if (config.method === 'GET') {
    if (configParts.length > 0) {
      const configObj = `{ ${configParts.join(', ')} }`;
      code += `  return ${methodName}<${responseType}>(${urlCode}, ${configObj});\n`;
    } else {
      code += `  return ${methodName}<${responseType}>(${urlCode});\n`;
    }
  } else if (config.method === 'POST' || config.method === 'PUT') {
    const dataParam = hasData ? 'data' : 'undefined';
    if (configParts.length > 0) {
      const configObj = `{ ${configParts.join(', ')} }`;
      code += `  return ${methodName}<${responseType}>(${urlCode}, ${dataParam}, ${configObj});\n`;
    } else {
      code += `  return ${methodName}<${responseType}>(${urlCode}, ${dataParam});\n`;
    }
  } else if (config.method === 'DELETE') {
    if (configParts.length > 0) {
      const configObj = `{ ${configParts.join(', ')} }`;
      code += `  return ${methodName}<${responseType}>(${urlCode}, ${configObj});\n`;
    } else {
      code += `  return ${methodName}<${responseType}>(${urlCode});\n`;
    }
  }
  
  code += `};\n\n`;
  
  return code;
}

/**
 * 生成导入语句
 */
export function generateImports(
  apis: ApiCategory,
  generatorConfig: GeneratorConfig = {},
  functionNameMap?: Map<string, string>  // 函数名映射（用于检测类型冲突）
): string {
  let code = '';
  
  // 请求模块导入
  const requestModule = generatorConfig.requestModule || '@/utils/http/request';
  const methods = new Set<string>();
  
  Object.values(apis).forEach(config => {
    const methodMap = {
      GET: generatorConfig.requestMethods?.get || 'get',
      POST: generatorConfig.requestMethods?.post || 'post',
      PUT: generatorConfig.requestMethods?.put || 'put',
      DELETE: generatorConfig.requestMethods?.delete || 'del',
    };
    methods.add(methodMap[config.method]);
  });
  
  code += `import { ${Array.from(methods).join(', ')} } from "${requestModule}";\n`;
  
  // 自动导入响应类型
  const typeImportMap = new Map<string, Set<string>>();
  
  // 基础类型（不需要导入）- 包括小写和大写形式
  const basicTypes = new Set([
    'T', 'Array', 'Promise', 
    'string', 'String', 
    'number', 'Number', 
    'boolean', 'Boolean', 
    'any', 'null', 'void', 
    'Object', 'object'
  ]);
  
  // 收集所有需要导入的类型
  const allTypesToImport = new Set<string>();
  
  Object.values(apis).forEach(config => {
    // 1. 从响应类型中提取
    const { response, responseImport } = config;
    // 基础类型、null/void、any、泛型占位符不需要导入
    if (response && 
        response !== 'any' &&
        response !== 'boolean' && 
        response !== 'string' && 
        response !== 'number' && 
        response !== 'null' && 
        response !== 'void' &&
        response !== 'T') {
      // 提取响应类型中的类型名
      const genericMatches = response.match(/<([^>]+)>/g);
      if (genericMatches) {
        genericMatches.forEach(match => {
          const inner = match.slice(1, -1);
          const types = inner.split(',').map(t => t.trim());
          types.forEach(type => {
            type = type.replace(/\[\]$/, '');
            const typeNameMatch = type.match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
            if (typeNameMatch && !basicTypes.has(typeNameMatch[0])) {
              allTypesToImport.add(typeNameMatch[0]);
            }
          });
        });
      }
      
      // 提取外层类型名（如 DataRes、ApiResponse）
      const outerTypeMatch = response.match(/^([A-Z][a-zA-Z0-9]*)/);
      if (outerTypeMatch && !basicTypes.has(outerTypeMatch[1])) {
        allTypesToImport.add(outerTypeMatch[1]);
      }
    }
    
    // 2. 从参数类型中提取（data、params、pathParams）
    const extractTypesFromParams = (params?: ApiParamDef[]) => {
      if (!params) return;
      params.forEach(param => {
        const paramType = param.type;
        // 检查是否是自定义类型（不是基础类型）
        if (paramType && 
            !basicTypes.has(paramType) &&
            !['string', 'number', 'boolean', 'any'].includes(paramType.toLowerCase())) {
          // 提取类型名（可能包含下划线，如 accountsSetup_residenceAddress）
          const typeNameMatch = paramType.match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
          if (typeNameMatch) {
            allTypesToImport.add(typeNameMatch[0]);
          }
        }
      });
    };
    
    extractTypesFromParams(config.data);
    extractTypesFromParams(config.params);
    extractTypesFromParams(config.pathParams);
  });
  
  // 收集本地定义的参数接口类型名（用于检测冲突）
  const localTypeNames = new Set<string>();
  if (functionNameMap) {
    Object.entries(apis).forEach(([configKey, config]) => {
      const finalFunctionName = functionNameMap.get(configKey) || configKey;
      // 检查是否有 data 参数，如果有则会有本地类型定义
      if (config.data && config.data.length > 0) {
        const dataTypeName = generateParamInterfaceName(finalFunctionName, 'data');
        localTypeNames.add(dataTypeName);
      }
      // 检查是否有 params 参数
      if (config.params && config.params.length > 0) {
        const paramsTypeName = generateParamInterfaceName(finalFunctionName, 'params');
        localTypeNames.add(paramsTypeName);
      }
      // 检查是否有 pathParams 参数
      if (config.pathParams && config.pathParams.length > 0) {
        const pathParamsTypeName = generateParamInterfaceName(finalFunctionName, 'pathParams');
        localTypeNames.add(pathParamsTypeName);
      }
    });
  }
  
  // 将收集到的类型添加到导入映射中，处理冲突
  const typeAliasMap = new Map<string, string>(); // 类型别名映射：原类型名 -> 别名
  Object.values(apis).forEach(config => {
    const { responseImport } = config;
    const importPath = responseImport || '@/types';
    
    if (!typeImportMap.has(importPath)) {
      typeImportMap.set(importPath, new Set());
    }
    
    // 添加所有收集到的类型，如果与本地类型冲突则使用别名
    allTypesToImport.forEach(type => {
      if (localTypeNames.has(type)) {
        // 如果响应类型与本地参数类型冲突，使用别名
        const alias = `${type}Response`;
        typeAliasMap.set(type, alias);
        typeImportMap.get(importPath)!.add(`${type} as ${alias}`);
      } else {
        typeImportMap.get(importPath)!.add(type);
      }
    });
  });
  
  // 生成导入语句
  typeImportMap.forEach((types, pathStr) => {
    const typeList = Array.from(types).join(', ');
    code += `import type { ${typeList} } from "${pathStr}";\n`;
  });
  
  // 保存类型别名映射到生成器配置中，供后续使用
  if (generatorConfig) {
    (generatorConfig as any).typeAliasMap = typeAliasMap;
  }
  
  code += `\n`;
  
  return code;
}

/**
 * 生成完整的 API 文件
 */
export function generateApiFile(
  category: string,
  apis: ApiCategory,
  generatorConfig: GeneratorConfig = {},
  allConfigs?: ApiConfigCollection,  // 所有配置（用于检测重复）
  duplicates?: DuplicateInfo[]  // 重复信息收集数组
): string {
  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
  const timestamp = new Date().toLocaleString('zh-CN', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).replace(/\//g, '/');
  
  let code = `/**\n`;
  code += ` * ${capitalize(category)} 相关接口\n`;
  code += ` * \n`;
  code += ` * 🤖 此文件由脚本自动生成，请勿手动修改\n`;
  code += ` * 📝 生成时间：${timestamp}\n`;
  code += ` * 🔧 如需修改，请编辑配置文件后重新生成\n`;
  code += ` */\n\n`;
  
  // 创建函数名映射（配置 key -> 最终函数名）
  const functionNameMap = new Map<string, string>();
  
  // 先计算所有最终函数名
  Object.entries(apis).forEach(([configKey, config]) => {
    const finalFunctionName = allConfigs 
      ? generateFinalFunctionName(configKey, config.url, category, allConfigs, duplicates)
      : configKey;
    functionNameMap.set(configKey, finalFunctionName);
  });
  
  // 生成导入语句（传入函数名映射用于检测类型冲突）
  code += generateImports(apis, generatorConfig, functionNameMap);
  
  code += `// ==================== 类型定义 ====================\n\n`;
  
  // 获取类型别名映射
  const typeAliasMap = (generatorConfig as any)?.typeAliasMap || new Map<string, string>();
  
  // 生成参数接口定义（使用最终函数名，确保与函数名匹配）
  Object.entries(apis).forEach(([configKey, config]) => {
    const finalFunctionName = functionNameMap.get(configKey) || configKey;
    
    // 生成 pathParams 接口（使用最终函数名，确保与函数参数类型匹配）
    if (config.pathParams && config.pathParams.length > 0) {
      code += generateParamInterface(finalFunctionName, config.pathParams, 'pathParams');
    }
    // 生成 data 接口（使用最终函数名，确保与函数参数类型匹配）
    if (config.data && config.data.length > 0) {
      code += generateParamInterface(finalFunctionName, config.data, 'data');
    }
    // 生成 params 接口（使用最终函数名，确保与函数参数类型匹配）
    if (config.params && config.params.length > 0) {
      code += generateParamInterface(finalFunctionName, config.params, 'params');
    }
  });
  
  code += `// ==================== API 方法 ====================\n\n`;
  
  // 生成 API 函数（使用最终函数名）
  Object.entries(apis).forEach(([configKey, config]) => {
    const finalFunctionName = functionNameMap.get(configKey) || configKey;
    // 传递类型别名映射，用于处理响应类型冲突
    code += generateApiFunction(finalFunctionName, config, generatorConfig, typeAliasMap);
  });
  
  return code;
}

/**
 * 生成索引文件
 */
export function generateIndexFile(categories: string[]): string {
  let code = `/**\n`;
  code += ` * API 统一导出\n`;
  code += ` * \n`;
  code += ` * 🤖 此文件由脚本自动生成，请勿手动修改\n`;
  code += ` */\n\n`;
  
  categories.forEach(category => {
    const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
    const fileName = capitalize(category);
    code += `export * from './${fileName}';\n`;
  });
  
  return code;
}


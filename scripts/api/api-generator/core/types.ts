/**
 * 通用 API 代码生成器 - 类型定义
 * 
 * 此文件定义了代码生成器的核心类型接口
 * 可在任何项目中使用，不依赖特定框架
 */

/**
 * API 参数定义
 */
export interface ApiParamDef {
  /** 参数名 */
  name: string;
  /** 参数类型 */
  type: string;
  /** 是否必填 */
  required: boolean;
  /** 参数描述 */
  description: string;
  /** 示例值 */
  example?: any;
}

/**
 * API 配置定义
 */
export interface ApiConfig {
  /** API 路径 */
  url: string;
  /** HTTP 方法 */
  method: "GET" | "POST" | "PUT" | "DELETE";
  /** API 描述 */
  description: string;
  /** 路径参数（如 /product/{id} 中的 {id}） */
  pathParams?: ApiParamDef[];
  /** URL 查询参数（?key=value 形式） */
  params?: ApiParamDef[];
  /** 请求体参数（body） */
  data?: ApiParamDef[];
  /** 
   * 响应类型名称
   * 基础类型：string, number, boolean, null, void
   * 自定义类型：需要在 responseImport 中指定导入路径
   */
  response?: string;
  /** 
   * 响应类型导入路径（可选）
   * 如果 response 是自定义类型，需要指定从哪里导入
   * 例如：'@/api/User', '@types', '@/store'
   */
  responseImport?: string;
  /**
   * 是否显示 loading 加载提示
   * true: 显示 loading
   * false: 不显示 loading（默认）
   */
  loading?: boolean;
  /**
   * 响应数据类型
   * 'text': 文本响应（默认，用于 JSON）
   * 'arraybuffer': 二进制数据（用于获取图片、文件等二进制内容）
   */
  responseType?: 'text' | 'arraybuffer';
}

/**
 * API 分类配置
 */
export interface ApiCategory {
  [apiName: string]: ApiConfig;
}

/**
 * 完整的 API 配置集合
 */
export interface ApiConfigCollection {
  [category: string]: ApiCategory;
}

/**
 * 请求适配器接口
 * 
 * 任何请求库都应该实现这个接口
 */
export interface RequestAdapter {
  get<T>(url: string, params?: any): Promise<T>;
  post<T>(url: string, data?: any, params?: any): Promise<T>;
  put<T>(url: string, data?: any, params?: any): Promise<T>;
  del<T>(url: string, data?: any, params?: any): Promise<T>;
}

/**
 * 生成器配置
 */
export interface GeneratorConfig {
  /** 项目框架类型 */
  framework?: 'uniapp' | 'axios' | 'fetch' | 'custom';
  /** 是否使用 TypeScript */
  typescript?: boolean;
  /** 请求模块路径 */
  requestModule?: string;
  /** 请求方法名映射 */
  requestMethods?: {
    get?: string;
    post?: string;
    put?: string;
    delete?: string;
  };
  /** 输出目录配置 */
  output?: {
    /** 代码输出目录 */
    code?: string;
    /** 文档输出路径 */
    docs?: string;
  };
  /** 是否生成 JSDoc 注释 */
  jsdoc?: boolean;
}

/**
 * 模板上下文
 */
export interface TemplateContext {
  category: string;
  apis: ApiCategory;
  config: GeneratorConfig;
}


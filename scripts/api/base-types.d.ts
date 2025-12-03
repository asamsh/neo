/**
 * API 接口基础类型定义模板
 * 
 * 此文件包含所有 API 相关的通用类型定义
 * 这些类型会被合并到 types/api.d.ts 中
 * 
 * 注意：
 * - 此文件由开发者手动维护
 * - 业务数据类型由 swagger.json 自动生成，追加在此文件内容之后
 */

// ==================== 通用类型 ====================

/**
 * API 响应类型
 * @property {boolean} [success] 请求是否成功（可选）
 * @property {number} code 响应状态码（必填）
 * @property {string} [msg] 响应消息（可选）
 * @property {T} data 响应数据（必填）
 */
export interface ApiResponse<T = any> {
  /** 请求是否成功 */
  success: boolean;
  /** 响应状态码 */
  code: number;
  /** 响应消息 */
  msg: string;
  /** 响应数据 */
  data?: T;
}

/**
 * 分页列表响应（后端返回结构）
 * @property {boolean} [success] 请求是否成功（可选）
 * @property {string} [msg] 响应消息（可选）
 * @property {string} [code] 响应状态码（可选）
 * @property {number} [pageCount] 总页数（可选）
 * @property {number} [totalCount] 总记录数（可选）
 * @property {number} [pageSize] 每页大小（可选）
 * @property {number} [pageIndex] 当前页码（可选，从1开始）
 * @property {T[]} list 数据列表
 */
export interface PageListResponse<T = any> {
  /** 请求是否成功 */
  success: boolean;
  /** 响应消息 */
  msg: string;
  /** 响应状态码 */
  code?: string;
  /** 总页数 */
  pageCount?: number;
  /** 总记录数 */
  totalCount?: number;
  /** 每页大小 */
  pageSize?: number;
  /** 当前页码（从1开始） */
  pageIndex?: number;
  /** 数据列表 */
  list: T[];
}

// ==================== 简化别名 ====================

/**
 * 数据响应类型简化别名
 * @example DataRes<UserInfo> 等同于 ApiResponse<UserInfo>
 */
export type DataRes<T = any> = ApiResponse<T>;

/**
 * 分页响应类型简化别名
 * @example PageRes<Order> 等同于 PageListResponse<Order>
 */
export type PageRes<T = any> = PageListResponse<T>;

/**
 * 上传文件响应
 * @property {string} url 文件URL
 * @property {string} name 文件名
 * @property {number} size 文件大小（字节）
 */
export interface UploadFileResponse {
  /** 文件URL */
  url: string;
  /** 文件名 */
  name: string;
  /** 文件大小（字节） */
  size: number;
}


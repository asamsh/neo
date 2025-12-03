/**
 * Public 相关接口
 * 
 * 🤖 此文件由脚本自动生成，请勿手动修改
 * 📝 生成时间：2025/11/28 11:42:03
 * 🔧 如需修改，请编辑配置文件后重新生成
 */

import { get } from "@/utils/http/request";
import type {  } from "@/utils/http/request";

// ==================== 类型定义 ====================

/**
 * CreateQRcode URL 参数
 * @property {string} text （可选）
 */
export interface CreateQRcodeParams {
  /**  */
  text?: string;
}

// ==================== API 方法 ====================

/**
 * 
 * @returns any
 */
export const apiGet = () => {
  return get<any>("/");
};

/**
 * 生成二维码
 * @param params URL 查询参数
 * @param params.text （可选）
 * @returns any
 */
export const CreateQRcode = (params?: CreateQRcodeParams) => {
  return get<any>("/CreateQRcode", { params });
};


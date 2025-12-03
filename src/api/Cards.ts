/**
 * Cards 相关接口
 * 
 * 🤖 此文件由脚本自动生成，请勿手动修改
 * 📝 生成时间：2025/12/01 16:40:44
 * 🔧 如需修改，请编辑配置文件后重新生成
 */

import { post } from "@/utils/http/request";
import type { CardsDataItem, DataRes, CardsaccountsTopupCrypto, accountsTopupCryptoByIdData, balanceData, DetailsData as DetailsDataResponse, historyDataItem, OrderStatusByIdData as OrderStatusByIdDataResponse, OrderVirtualData, RefillData as RefillDataResponse, CardsRefillConfirmData } from "@/types";

// ==================== 类型定义 ====================

/**
 * AccountsTopupCrypto 请求体参数
 * @property {string} chain （可选）
 * @property {string} network （可选）
 * @property {string} currency （可选）
 * @property {string} amount （可选）
 */
export interface AccountsTopupCryptoData {
  /**  */
  chain?: string;
  /**  */
  network?: string;
  /**  */
  currency?: string;
  /**  */
  amount?: string;
}

/**
 * AccountsTopupCryptoById 请求体参数
 * @property {number} id 
 */
export interface AccountsTopupCryptoByIdData {
  /**  */
  id: number;
}

/**
 * Balance 请求体参数
 * @property {number} pageIndex pageIndex（可选）
 * @property {number} pageSize pageSize（可选）
 * @property {string} uuid 卡片id（可选）
 * @property {string} stime 开始时间2000-01-01 默认当前时间 往前推6个月  最多可查6个月的数据（可选）
 * @property {string} etime 结束时间：2000-01-01 默认当前时间（可选）
 */
export interface BalanceData {
  /** pageIndex */
  pageIndex?: number;
  /** pageSize */
  pageSize?: number;
  /** 卡片id */
  uuid?: string;
  /** 开始时间2000-01-01 默认当前时间 往前推6个月  最多可查6个月的数据 */
  stime?: string;
  /** 结束时间：2000-01-01 默认当前时间 */
  etime?: string;
}

/**
 * Details 请求体参数
 * @property {string} uuid （可选）
 */
export interface DetailsData {
  /**  */
  uuid?: string;
}

/**
 * History 请求体参数
 * @property {number} pageIndex pageIndex（可选）
 * @property {number} pageSize pageSize（可选）
 * @property {string} uuid 卡片id（可选）
 * @property {string} stime 开始时间2000-01-01 默认当前时间 往前推6个月  最多可查6个月的数据（可选）
 * @property {string} etime 结束时间：2000-01-01 默认当前时间（可选）
 */
export interface HistoryData {
  /** pageIndex */
  pageIndex?: number;
  /** pageSize */
  pageSize?: number;
  /** 卡片id */
  uuid?: string;
  /** 开始时间2000-01-01 默认当前时间 往前推6个月  最多可查6个月的数据 */
  stime?: string;
  /** 结束时间：2000-01-01 默认当前时间 */
  etime?: string;
}

/**
 * OrderStatusById 请求体参数
 * @property {string} orderUuid （可选）
 */
export interface OrderStatusByIdData {
  /**  */
  orderUuid?: string;
}

/**
 * Refill 请求体参数
 * @property {string} uuid （可选）
 * @property {number} amount 
 */
export interface RefillData {
  /**  */
  uuid?: string;
  /**  */
  amount: number;
}

/**
 * RefillConfirm 请求体参数
 * @property {number} paymentid 
 */
export interface RefillConfirmData {
  /**  */
  paymentid: number;
}

/**
 * SetStuts 请求体参数
 * @property {string} uuid 卡片id（可选）
 * @property {string} type 操作类型：activate(激活实体卡)/block(临时冻结)/unblock(解冻卡片)/close(永久冻结)（可选）
 */
export interface SetStutsData {
  /** 卡片id */
  uuid?: string;
  /** 操作类型：activate(激活实体卡)/block(临时冻结)/unblock(解冻卡片)/close(永久冻结) */
  type?: string;
}

/**
 * Stuts 请求体参数
 * @property {string} uuid 卡片id（可选）
 * @property {string} type 检索类型：pan(主账号)/cvc(安全码)/expiry-date(有效期)/pin（可选）
 */
export interface StutsData {
  /** 卡片id */
  uuid?: string;
  /** 检索类型：pan(主账号)/cvc(安全码)/expiry-date(有效期)/pin */
  type?: string;
}

// ==================== API 方法 ====================

/**
 * 11.1检索卡片信息
 * @returns DataRes<CardsDataItem[]>
 */
export const Cards = () => {
  return post<DataRes<CardsDataItem[]>>("/Cards", undefined);
};

/**
 * 7.生成BTCD存款地址
 * @param data 请求体参数
 * @param data.chain （可选）
 * @param data.network （可选）
 * @param data.currency （可选）
 * @param data.amount （可选）
 * @returns DataRes<CardsaccountsTopupCrypto>
 */
export const AccountsTopupCrypto = (data?: AccountsTopupCryptoData) => {
  return post<DataRes<CardsaccountsTopupCrypto>>("/Cards/accountsTopupCrypto", data);
};

/**
 * 8.跟踪充值状态
 * @param data 请求体参数
 * @param data.id （必填）
 * @returns DataRes<accountsTopupCryptoByIdData>
 */
export const AccountsTopupCryptoById = (data: AccountsTopupCryptoByIdData) => {
  return post<DataRes<accountsTopupCryptoByIdData>>("/Cards/accountsTopupCryptoById", data);
};

/**
 * 14. 卡片 余额
 * @param data 请求体参数
 * @param data.pageIndex pageIndex（可选）
 * @param data.pageSize pageSize（可选）
 * @param data.uuid 卡片id（可选）
 * @param data.stime 开始时间2000-01-01 默认当前时间 往前推6个月  最多可查6个月的数据（可选）
 * @param data.etime 结束时间：2000-01-01 默认当前时间（可选）
 * @returns DataRes<balanceData>
 */
export const Balance = (data?: BalanceData) => {
  return post<DataRes<balanceData>>("/Cards/balance", data);
};

/**
 * 11.2检索卡片信息
 * @param data 请求体参数
 * @param data.uuid （可选）
 * @returns DataRes<DetailsDataResponse>
 */
export const Details = (data?: DetailsData) => {
  return post<DataRes<DetailsDataResponse>>("/Cards/Details", data);
};

/**
 * 14.1 卡片交易记录与历史
 * @param data 请求体参数
 * @param data.pageIndex pageIndex（可选）
 * @param data.pageSize pageSize（可选）
 * @param data.uuid 卡片id（可选）
 * @param data.stime 开始时间2000-01-01 默认当前时间 往前推6个月  最多可查6个月的数据（可选）
 * @param data.etime 结束时间：2000-01-01 默认当前时间（可选）
 * @returns DataRes<historyDataItem[]>
 */
export const History = (data?: HistoryData) => {
  return post<DataRes<historyDataItem[]>>("/Cards/history", data);
};

/**
 * 10.跟踪卡片订单状态
 * @param data 请求体参数
 * @param data.orderUuid （可选）
 * @returns DataRes<OrderStatusByIdDataResponse>
 */
export const OrderStatusById = (data?: OrderStatusByIdData) => {
  return post<DataRes<OrderStatusByIdDataResponse>>("/Cards/OrderStatusById", data);
};

/**
 * 9.订购虚拟卡
 * @returns DataRes<OrderVirtualData>
 */
export const OrderVirtual = () => {
  return post<DataRes<OrderVirtualData>>("/Cards/OrderVirtual", undefined);
};

/**
 * 13.1 卡片充值
 * @param data 请求体参数
 * @param data.uuid （可选）
 * @param data.amount （必填）
 * @returns DataRes<RefillDataResponse>
 */
export const Refill = (data: RefillData) => {
  return post<DataRes<RefillDataResponse>>("/Cards/Refill", data);
};

/**
 * 13.2 卡片充值确认  ID=paymentId
 * @param data 请求体参数
 * @param data.paymentid （必填）
 * @returns DataRes<CardsRefillConfirmData>
 */
export const RefillConfirm = (data: RefillConfirmData) => {
  return post<DataRes<CardsRefillConfirmData>>("/Cards/RefillConfirm", data);
};

/**
 * 12. 管理卡片状态
 * @param data 请求体参数
 * @param data.uuid 卡片id（可选）
 * @param data.type 操作类型：activate(激活实体卡)/block(临时冻结)/unblock(解冻卡片)/close(永久冻结)（可选）
 * @returns DataRes<DetailsDataResponse>
 */
export const SetStuts = (data?: SetStutsData) => {
  return post<DataRes<DetailsDataResponse>>("/Cards/SetStuts", data);
};

/**
 * 11.3 单独检索详细的卡片数据
Cannot GET /api/partner/users/0d412a69-25fb-48ab-9d29-806fcf14079d/cards/680caa6a-870a-4625-8a9d-34eaa5a63a81/cvc
 * @param data 请求体参数
 * @param data.uuid 卡片id（可选）
 * @param data.type 检索类型：pan(主账号)/cvc(安全码)/expiry-date(有效期)/pin（可选）
 * @returns DataRes<DetailsDataResponse>
 */
export const Stuts = (data?: StutsData) => {
  return post<DataRes<DetailsDataResponse>>("/Cards/Stuts", data);
};


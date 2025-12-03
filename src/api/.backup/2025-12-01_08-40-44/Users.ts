/**
 * Users 相关接口
 * 
 * 🤖 此文件由脚本自动生成，请勿手动修改
 * 📝 生成时间：2025/11/28 14:52:00
 * 🔧 如需修改，请编辑配置文件后重新生成
 */

import { post } from "@/utils/http/request";
import type { DataRes, UsersAccounts, AccountsBalanceData, AccountSetupData as AccountSetupDataResponse, accountsSetup_residenceAddress, TransactionsData, UsersKycStart, UserKycStuts } from "@/types";

// ==================== 类型定义 ====================

/**
 * AccountCreate 请求体参数
 * @property {string} firstName 姓（可选）
 * @property {string} lastName 名（可选）
 * @property {string} email 邮箱（可选）
 * @property {string} phoneNumber 手机号码（可选）
 * @property {string} countryCode +86（可选）
 * @property {string} password 登录密码（可选）
 * @property {string} invcode 邀请码/邮箱/国别+手机号【选填】（可选）
 */
export interface AccountCreateData {
  /** 姓 */
  firstName?: string;
  /** 名 */
  lastName?: string;
  /** 邮箱 */
  email?: string;
  /** 手机号码 */
  phoneNumber?: string;
  /** +86 */
  countryCode?: string;
  /** 登录密码 */
  password?: string;
  /** 邀请码/邮箱/国别+手机号【选填】 */
  invcode?: string;
}

/**
 * AccountLogin 请求体参数
 * @property {string} username phone、emaill（可选）
 * @property {string} password 登录密码（可选）
 */
export interface AccountLoginData {
  /** phone、emaill */
  username?: string;
  /** 登录密码 */
  password?: string;
}

/**
 * AccountSetup 请求体参数
 * @property {string} names 名称（可选）
 * @property {string} accountPurpose 账户用户/目的（可选）
 * @property {number} monthlyTurnover 月营业额
 * @property {string} dateOfBirthday 生日（可选）
 * @property {accountsSetup_residenceAddress} residenceAddress 
 */
export interface AccountSetupData {
  /** 名称 */
  names?: string;
  /** 账户用户/目的 */
  accountPurpose?: string;
  /** 月营业额 */
  monthlyTurnover: number;
  /** 生日 */
  dateOfBirthday?: string;
  /**  */
  residenceAddress: accountsSetup_residenceAddress;
}

/**
 * AccountsTransactions 请求体参数
 * @property {number} pageIndex pageIndex（可选）
 * @property {number} pageSize pageSize（可选）
 * @property {string} accountNumber （可选）
 * @property {string} stime 开始时间2000-01-01 默认当前时间 往前推一个月（可选）
 * @property {string} etime 结束时间：2000-01-01 默认当前时间（可选）
 * @property {string} paymentState 交易状态:PROCESSING|REJECTED|EXECUTED（可选）
 */
export interface AccountsTransactionsData {
  /** pageIndex */
  pageIndex?: number;
  /** pageSize */
  pageSize?: number;
  /**  */
  accountNumber?: string;
  /** 开始时间2000-01-01 默认当前时间 往前推一个月 */
  stime?: string;
  /** 结束时间：2000-01-01 默认当前时间 */
  etime?: string;
  /** 交易状态:PROCESSING|REJECTED|EXECUTED */
  paymentState?: string;
}

// ==================== API 方法 ====================

/**
 * 1.创建合作伙伴用户
 * @param data 请求体参数
 * @param data.firstName 姓（可选）
 * @param data.lastName 名（可选）
 * @param data.email 邮箱（可选）
 * @param data.phoneNumber 手机号码（可选）
 * @param data.countryCode +86（可选）
 * @param data.password 登录密码（可选）
 * @param data.invcode 邀请码/邮箱/国别+手机号【选填】（可选）
 * @returns DataRes<String>
 */
export const AccountCreate = (data?: AccountCreateData) => {
  return post<DataRes<String>>("/Users/AccountCreate", data);
};

/**
 * 1.1 账户登录
 * @param data 请求体参数
 * @param data.username phone、emaill（可选）
 * @param data.password 登录密码（可选）
 * @returns DataRes<String>
 */
export const AccountLogin = (data?: AccountLoginData) => {
  return post<DataRes<String>>("/Users/AccountLogin", data);
};

/**
 * 5.检索账户信息
 * @returns DataRes<UsersAccounts[]>
 */
export const Accounts = () => {
  return post<DataRes<UsersAccounts[]>>("/Users/Accounts", undefined);
};

/**
 * 6.1 账户余额
 * @returns DataRes<AccountsBalanceData>
 */
export const AccountsBalance = () => {
  return post<DataRes<AccountsBalanceData>>("/Users/AccountsBalance", undefined);
};

/**
 * 4.激活账户
 * @param data 请求体参数
 * @param data.names 名称（可选）
 * @param data.accountPurpose 账户用户/目的（可选）
 * @param data.monthlyTurnover 月营业额（必填）
 * @param data.dateOfBirthday 生日（可选）
 * @param data.residenceAddress （必填）
 * @returns DataRes<AccountSetupDataResponse>
 */
export const AccountSetup = (data: AccountSetupData) => {
  return post<DataRes<AccountSetupDataResponse>>("/Users/AccountSetup", data);
};

/**
 * 6.2 账户交易记录
 * @param data 请求体参数
 * @param data.pageIndex pageIndex（可选）
 * @param data.pageSize pageSize（可选）
 * @param data.accountNumber （可选）
 * @param data.stime 开始时间2000-01-01 默认当前时间 往前推一个月（可选）
 * @param data.etime 结束时间：2000-01-01 默认当前时间（可选）
 * @param data.paymentState 交易状态:PROCESSING|REJECTED|EXECUTED（可选）
 * @returns DataRes<TransactionsData>
 */
export const AccountsTransactions = (data?: AccountsTransactionsData) => {
  return post<DataRes<TransactionsData>>("/Users/AccountsTransactions", data);
};

/**
 * 2.启动KYC流程
 * @returns DataRes<UsersKycStart>
 */
export const KycStart = () => {
  return post<DataRes<UsersKycStart>>("/Users/KycStart", undefined);
};

/**
 * 3.检查KYC状态
 * @returns DataRes<UserKycStuts>
 */
export const KycStatus = () => {
  return post<DataRes<UserKycStuts>>("/Users/KycStatus", undefined);
};


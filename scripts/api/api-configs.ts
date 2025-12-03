/**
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
  // ==================== public ====================
  public: {
    /**  */
    get: {
      url: "/",
      method: "GET",
      description: "",
      response: "any",
      responseImport: "@/utils/http/request",
    } as ApiConfig,

    /** 生成二维码 */
    getCreateQRcode: {
      url: "/CreateQRcode",
      method: "GET",
      description: "生成二维码",
      params: [
        { name: "text", type: "string", required: false, description: "" },
      ],
      response: "any",
      responseImport: "@/utils/http/request",
    } as ApiConfig,

  },

  // ==================== cards ====================
  cards: {
    /** 11.1检索卡片信息 */
    createCards: {
      url: "/Cards",
      method: "POST",
      description: "11.1检索卡片信息",
      response: "DataRes<CardsDataItem[]>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 7.生成BTCD存款地址 */
    createCardsAccountsTopupCrypto: {
      url: "/Cards/accountsTopupCrypto",
      method: "POST",
      description: "7.生成BTCD存款地址",
      data: [
        { name: "chain", type: "string", required: false, description: "" },
        { name: "network", type: "string", required: false, description: "" },
        { name: "currency", type: "string", required: false, description: "" },
        { name: "amount", type: "string", required: false, description: "" },
      ],
      response: "DataRes<CardsaccountsTopupCrypto>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 8.跟踪充值状态 */
    createCardsAccountsTopupCryptoById: {
      url: "/Cards/accountsTopupCryptoById",
      method: "POST",
      description: "8.跟踪充值状态",
      data: [
        { name: "id", type: "number", required: true, description: "" },
      ],
      response: "DataRes<accountsTopupCryptoByIdData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 14. 卡片 余额 */
    createCardsBalance: {
      url: "/Cards/balance",
      method: "POST",
      description: "14. 卡片 余额",
      data: [
        { name: "pageIndex", type: "number", required: false, description: "pageIndex" },
        { name: "pageSize", type: "number", required: false, description: "pageSize" },
        { name: "uuid", type: "string", required: false, description: "卡片id" },
        { name: "stime", type: "string", required: false, description: "开始时间2000-01-01 默认当前时间 往前推6个月  最多可查6个月的数据" },
        { name: "etime", type: "string", required: false, description: "结束时间：2000-01-01 默认当前时间" },
      ],
      response: "DataRes<balanceData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 11.2检索卡片信息 */
    createCardsDetails: {
      url: "/Cards/Details",
      method: "POST",
      description: "11.2检索卡片信息",
      data: [
        { name: "uuid", type: "string", required: false, description: "" },
      ],
      response: "DataRes<DetailsData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 14.1 卡片交易记录与历史 */
    createCardsHistory: {
      url: "/Cards/history",
      method: "POST",
      description: "14.1 卡片交易记录与历史",
      data: [
        { name: "pageIndex", type: "number", required: false, description: "pageIndex" },
        { name: "pageSize", type: "number", required: false, description: "pageSize" },
        { name: "uuid", type: "string", required: false, description: "卡片id" },
        { name: "stime", type: "string", required: false, description: "开始时间2000-01-01 默认当前时间 往前推6个月  最多可查6个月的数据" },
        { name: "etime", type: "string", required: false, description: "结束时间：2000-01-01 默认当前时间" },
      ],
      response: "DataRes<historyDataItem[]>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 10.跟踪卡片订单状态 */
    createCardsOrderStatusById: {
      url: "/Cards/OrderStatusById",
      method: "POST",
      description: "10.跟踪卡片订单状态",
      data: [
        { name: "orderUuid", type: "string", required: false, description: "" },
      ],
      response: "DataRes<OrderStatusByIdData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 9.订购虚拟卡 */
    createCardsOrderVirtual: {
      url: "/Cards/OrderVirtual",
      method: "POST",
      description: "9.订购虚拟卡",
      response: "DataRes<OrderVirtualData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 13.1 卡片充值 */
    createCardsRefill: {
      url: "/Cards/Refill",
      method: "POST",
      description: "13.1 卡片充值",
      data: [
        { name: "uuid", type: "string", required: false, description: "" },
        { name: "amount", type: "number", required: true, description: "" },
      ],
      response: "DataRes<RefillData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 13.2 卡片充值确认  ID=paymentId */
    createCardsRefillConfirm: {
      url: "/Cards/RefillConfirm",
      method: "POST",
      description: "13.2 卡片充值确认  ID=paymentId",
      data: [
        { name: "paymentid", type: "number", required: true, description: "" },
      ],
      response: "DataRes<CardsRefillConfirmData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 12. 管理卡片状态 */
    createCardsSetStuts: {
      url: "/Cards/SetStuts",
      method: "POST",
      description: "12. 管理卡片状态",
      data: [
        { name: "uuid", type: "string", required: false, description: "卡片id" },
        { name: "type", type: "string", required: false, description: "操作类型：activate(激活实体卡)/block(临时冻结)/unblock(解冻卡片)/close(永久冻结)" },
      ],
      response: "DataRes<DetailsData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 11.3 单独检索详细的卡片数据\r\nCannot GET /api/partner/users/0d412a69-25fb-48ab-9d29-806fcf14079d/cards/680caa6a-870a-4625-8a9d-34eaa5a63a81/cvc */
    createCardsStuts: {
      url: "/Cards/Stuts",
      method: "POST",
      description: "11.3 单独检索详细的卡片数据\r\nCannot GET /api/partner/users/0d412a69-25fb-48ab-9d29-806fcf14079d/cards/680caa6a-870a-4625-8a9d-34eaa5a63a81/cvc",
      data: [
        { name: "uuid", type: "string", required: false, description: "卡片id" },
        { name: "type", type: "string", required: false, description: "检索类型：pan(主账号)/cvc(安全码)/expiry-date(有效期)/pin" },
      ],
      response: "DataRes<DetailsData>",
      responseImport: "@/types",
    } as ApiConfig,

  },

  // ==================== users ====================
  users: {
    /** 1.创建合作伙伴用户 */
    createUsersAccountCreate: {
      url: "/Users/AccountCreate",
      method: "POST",
      description: "1.创建合作伙伴用户",
      data: [
        { name: "firstName", type: "string", required: false, description: "姓" },
        { name: "lastName", type: "string", required: false, description: "名" },
        { name: "email", type: "string", required: false, description: "邮箱" },
        { name: "phoneNumber", type: "string", required: false, description: "手机号码" },
        { name: "countryCode", type: "string", required: false, description: "+86" },
        { name: "password", type: "string", required: false, description: "登录密码" },
        { name: "invcode", type: "string", required: false, description: "邀请码/邮箱/国别+手机号【选填】" },
      ],
      response: "DataRes<String>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 1.1 账户登录 */
    createUsersAccountLogin: {
      url: "/Users/AccountLogin",
      method: "POST",
      description: "1.1 账户登录",
      data: [
        { name: "username", type: "string", required: false, description: "phone、emaill" },
        { name: "password", type: "string", required: false, description: "登录密码" },
      ],
      response: "DataRes<String>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 5.检索账户信息 */
    createUsersAccounts: {
      url: "/Users/Accounts",
      method: "POST",
      description: "5.检索账户信息",
      response: "DataRes<UsersAccounts[]>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 6.1 账户余额 */
    createUsersAccountsBalance: {
      url: "/Users/AccountsBalance",
      method: "POST",
      description: "6.1 账户余额",
      response: "DataRes<AccountsBalanceData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 4.激活账户 */
    createUsersAccountSetup: {
      url: "/Users/AccountSetup",
      method: "POST",
      description: "4.激活账户",
      data: [
        { name: "names", type: "string", required: false, description: "名称" },
        { name: "accountPurpose", type: "string", required: false, description: "账户用户/目的" },
        { name: "monthlyTurnover", type: "number", required: true, description: "月营业额" },
        { name: "dateOfBirthday", type: "string", required: false, description: "生日" },
        { name: "residenceAddress", type: "accountsSetup_residenceAddress", required: true, description: "" },
      ],
      response: "DataRes<AccountSetupData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 6.2 账户交易记录 */
    createUsersAccountsTransactions: {
      url: "/Users/AccountsTransactions",
      method: "POST",
      description: "6.2 账户交易记录",
      data: [
        { name: "pageIndex", type: "number", required: false, description: "pageIndex" },
        { name: "pageSize", type: "number", required: false, description: "pageSize" },
        { name: "accountNumber", type: "string", required: false, description: "" },
        { name: "stime", type: "string", required: false, description: "开始时间2000-01-01 默认当前时间 往前推一个月" },
        { name: "etime", type: "string", required: false, description: "结束时间：2000-01-01 默认当前时间" },
        { name: "paymentState", type: "string", required: false, description: "交易状态:PROCESSING|REJECTED|EXECUTED" },
      ],
      response: "DataRes<TransactionsData>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 2.启动KYC流程 */
    createUsersKycStart: {
      url: "/Users/KycStart",
      method: "POST",
      description: "2.启动KYC流程",
      response: "DataRes<UsersKycStart>",
      responseImport: "@/types",
    } as ApiConfig,

    /** 3.检查KYC状态 */
    createUsersKycStatus: {
      url: "/Users/KycStatus",
      method: "POST",
      description: "3.检查KYC状态",
      response: "DataRes<UserKycStuts>",
      responseImport: "@/types",
    } as ApiConfig,

  },

} as const;

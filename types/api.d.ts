/**
 * API 接口类型定义
 * 
 * 统一管理所有 API 相关的类型定义
 * 便于代码生成器和类型维护
 * 
 * 注意：通用类型部分由 scripts/api/base-types.d.ts 模板维护
 * 业务数据类型部分由 swagger.json 自动生成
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



// ==================== 业务数据类型（从 Swagger 自动生成）====================

/**
 * AccessToken
 */
export interface AccessToken {
  token?: string;
  userId?: string;
}

/**
 * AccountsBalanceData
 */
export interface AccountsBalanceData {
  availableBalance: PaymentAmount;
  currentBalance: PaymentAmount;
  accountState?: string;
}

/**
 * AccountSetupData
 */
export interface AccountSetupData {
  id: number;
  state?: string;
  uid?: string;
  iban?: string;
  account_number?: string;
  currency?: string;
  account_name?: string;
  account_alias?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * accountsSetup_residenceAddress
 */
export interface accountsSetup_residenceAddress {
  /** 国家代码 "AUT","BEL","BGR","HRV","CHN","CYP","CZE","DNK","EST","FIN","FRA","DEU","HUN","ISL","GRL","GRC","IRL","ITA","LVA","LIE","LTU","LUX","MLT","NLD","NOR","PYF","POL","PRT","ROU","SVK","SVN","ESP","SWE","ARE" */
  countryCode?: string;
  /** 城市 */
  city?: string;
  /** 邮编 */
  zipCode?: string;
  /** 地址 */
  streetAddress?: string;
}

/**
 * accountsTopupCryptoByIdData
 */
export interface accountsTopupCryptoByIdData {
  id: number;
  uid?: string;
  chain?: string;
  network?: string;
  chain_id: number;
  currency?: string;
  token_address?: string;
  decimals: number;
  amount_plain?: string;
  expected_amount?: string;
  deposit_address?: string;
  expiry_at?: string;
  confirmations: number;
  confirmations_required: number;
  status?: string;
  sweep_success: number;
  sweep_hash?: string;
  credited_amount?: string;
  overpaid_amount?: string;
  completed_at?: string;
  webhook_event_id?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Agreement
 */
export interface Agreement {
  items?: ItemsItem[];
  createdAt?: string;
  acceptedAt?: string;
  source?: string;
  recordIds?: string[];
}

/**
 * balanceData
 */
export interface balanceData {
  currentBalance: PaymentAmount;
  state?: string;
}

/**
 * CardsaccountsTopupCrypto
 */
export interface CardsaccountsTopupCrypto {
  uid?: string;
  chain?: string;
  network?: string;
  chain_id: number;
  currency?: string;
  token_address?: string;
  decimals: number;
  amount_plain?: string;
  expected_amount?: string;
  deposit_address?: string;
  expiry_at?: string;
  confirmations_required: number;
  derivation_path?: string;
  status?: string;
  id: number;
  confirmations: number;
  sweep_success: number;
  sweep_hash?: string;
  credited_amount?: string;
  overpaid_amount?: string;
  completed_at?: string;
  webhook_event_id?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * CardsDataItem
 */
export interface CardsDataItem {
  id: number;
  orderUuid?: string;
  uuid?: string;
  uid?: string;
  pan?: string;
  status?: string;
  validateDate?: string;
  type?: string;
  phone?: string;
  created_at?: string;
  updated_at?: string;
  cvc2?: string;
  expiryDate?: string;
  paymentCardType?: string;
}

/**
 * CardsRefillConfirmData
 */
export interface CardsRefillConfirmData {
  result?: string;
}

/**
 * DetailsData
 */
export interface DetailsData {
  pan: DetailsDataPan;
  cvc2?: string;
  expiryDate?: string;
}

/**
 * DetailsDataPan
 */
export interface DetailsDataPan {
  pan?: string;
}

/**
 * DocSetsItem
 */
export interface DocSetsItem {
  idDocSetType?: string;
  types?: string[];
  subTypes?: string[];
  videoRequired?: string;
  captureMode?: string;
  uploaderMode?: string;
  nfcVerificationSettings: NfcVerificationSettings;
}

/**
 * historyDataItem
 */
export interface historyDataItem {
  paymentId: number;
  accountNumber?: string;
  reference?: string;
  amount: PaymentAmount;
  createTime?: string;
  settlementDate?: string;
  exchangeRate: number;
  actionCode?: string;
  processingName?: string;
  rejectReason?: string;
  authorizationCode?: string;
  cardAcceptorTerminalId?: string;
  cardAcceptorId?: string;
  cardAcceptorNameAndLocation?: string;
  acquireCountryCode?: string;
  mcc: hMcc;
  reversedAmount: PaymentAmount;
  narrative?: string;
  debit?: string;
  state?: string;
  accountCurrency?: string;
  enriched?: string;
}

/**
 * hMcc
 */
export interface hMcc {
  code?: string;
  description?: string;
}

/**
 * IdDocsItem
 */
export interface IdDocsItem {
  idDocType?: string;
  country?: string;
  firstName?: string;
  firstNameEn?: string;
  lastName?: string;
  lastNameEn?: string;
  aliasName?: string;
  issuedDate?: string;
  validUntil?: string;
  number?: string;
  dob?: string;
  mrzLine1?: string;
  mrzLine2?: string;
  termless?: string;
}

/**
 * Info
 */
export interface Info {
  firstName?: string;
  firstNameEn?: string;
  lastName?: string;
  lastNameEn?: string;
  aliasName?: string;
  dob?: string;
  country?: string;
  idDocs?: IdDocsItem[];
}

/**
 * ItemsItem
 */
export interface ItemsItem {
  id?: string;
  acceptedAt?: string;
  source?: string;
  type?: string;
  recordIds?: string[];
}

/**
 * NfcVerificationSettings
 */
export interface NfcVerificationSettings {
  mode?: string;
}

/**
 * OrderStatusByIdData
 */
export interface OrderStatusByIdData {
  id: number;
  orderUuid?: string;
  uuid?: string;
  uid?: string;
  pan?: string;
  status?: string;
  validateDate?: string;
  type?: string;
  phone?: string;
  created_at?: string;
  updated_at?: string;
  cvc2?: string;
  expiryDate?: string;
  paymentCardType?: string;
}

/**
 * OrderVirtualData
 */
export interface OrderVirtualData {
  uid?: string;
  paymentCardType?: string;
  type?: string;
  status?: string;
  orderUuid?: string;
  id: number;
}

/**
 * PaymentAmount
 */
export interface PaymentAmount {
  amount: number;
  currencyCode?: string;
}

/**
 * RefillData
 */
export interface RefillData {
  id: number;
  paymentAmount: PaymentAmount;
  feeAmount: PaymentAmount;
  rate?: string;
}

/**
 * RequiredIdDocs
 */
export interface RequiredIdDocs {
  includedCountries?: string[];
  docSets?: DocSetsItem[];
}

/**
 * Review
 */
export interface Review {
  reviewId?: string;
  attemptId?: string;
  attemptCnt: number;
  elapsedSincePendingMs: number;
  elapsedSinceQueuedMs: number;
  reprocessing?: string;
  levelName?: string;
  levelAutoCheckMode?: string;
  createDate?: string;
  reviewDate?: string;
  reviewResult: ReviewResult;
  reviewStatus?: string;
  priority: number;
}

/**
 * ReviewResult
 */
export interface ReviewResult {
  reviewAnswer?: string;
}

/**
 * TransactionsData
 */
export interface TransactionsData {
  meta: TransactionsMeta;
  records?: TransactionsRecordsItem[];
}

/**
 * TransactionsMeta
 */
export interface TransactionsMeta {
  page: number;
  records: number;
  totalRecords: number;
}

/**
 * TransactionsRecordsItem
 */
export interface TransactionsRecordsItem {
  id: number;
  createTime?: string;
  processingTime?: string;
  paymentAmount: PaymentAmount;
  feeAmount: PaymentAmount;
  paymentType?: string;
  paymentState?: string;
  transferType?: string;
  senderName?: string;
  recipientName?: string;
  narrative?: string;
}

/**
 * UserKycStuts
 */
export interface UserKycStuts {
  data: UserKycStutsData;
  accessToken: AccessToken;
  message?: string;
}

/**
 * UserKycStutsData
 */
export interface UserKycStutsData {
  reviewId?: string;
  attemptId?: string;
  attemptCnt: number;
  levelName?: string;
  levelAutoCheckMode?: string;
  createDate?: string;
  reviewStatus?: string;
  priority: number;
}

/**
 * UsersAccounts
 */
export interface UsersAccounts {
  account_number?: string;
  uid?: string;
  iban?: string;
  currency?: string;
  account_name?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * UsersKycStart
 */
export interface UsersKycStart {
  data: UsersKycStartData;
  accessToken: AccessToken;
  message?: string;
}

/**
 * UsersKycStartData
 */
export interface UsersKycStartData {
  id?: string;
  createdAt?: string;
  createdBy?: string;
  key?: string;
  clientId?: string;
  inspectionId?: string;
  externalUserId?: string;
  info: Info;
  applicantPlatform?: string;
  ipCountry?: string;
  agreement: Agreement;
  requiredIdDocs: RequiredIdDocs;
  review: Review;
  lang?: string;
  type?: string;
  notes?: string;
}


// ==================== 请求参数类型 ====================

/**
 * AccountLoginDto
 */
export interface AccountLoginDto {
  /** phone、emaill */
  username?: string;
  /** 登录密码 */
  password?: string;
}

/**
 * accountsSetup_residenceAddress
 */
export interface accountsSetup_residenceAddress {
  /** 国家代码 "AUT","BEL","BGR","HRV","CHN","CYP","CZE","DNK","EST","FIN","FRA","DEU","HUN","ISL","GRL","GRC","IRL","ITA","LVA","LIE","LTU","LUX","MLT","NLD","NOR","PYF","POL","PRT","ROU","SVK","SVN","ESP","SWE","ARE" */
  countryCode?: string;
  /** 城市 */
  city?: string;
  /** 邮编 */
  zipCode?: string;
  /** 地址 */
  streetAddress?: string;
}

/**
 * accountsSetupDto
 */
export interface accountsSetupDto {
  /** 名称 */
  names?: string;
  /** 账户用户/目的 */
  accountPurpose?: string;
  /** 月营业额 */
  monthlyTurnover: number;
  /** 生日 */
  dateOfBirthday?: string;
  residenceAddress: accountsSetup_residenceAddress;
}

/**
 * accountsTopupCryptoDto
 */
export interface accountsTopupCryptoDto {
  chain?: string;
  network?: string;
  currency?: string;
  amount?: string;
}

/**
 * AccountsTransactionsDto
 */
export interface AccountsTransactionsDto {
  /** pageIndex */
  pageIndex?: number;
  /** pageSize */
  pageSize?: number;
  accountNumber?: string;
  /** 开始时间2000-01-01 默认当前时间 往前推一个月 */
  stime?: string;
  /** 结束时间：2000-01-01 默认当前时间 */
  etime?: string;
  /** 交易状态:PROCESSING|REJECTED|EXECUTED */
  paymentState?: string;
}

/**
 * cardsRecordDto
 */
export interface cardsRecordDto {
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
 * cardsSetStutsDto
 */
export interface cardsSetStutsDto {
  /** 卡片id */
  uuid?: string;
  /** 操作类型：activate(激活实体卡)/block(临时冻结)/unblock(解冻卡片)/close(永久冻结) */
  type?: string;
}

/**
 * cardsStutsDto
 */
export interface cardsStutsDto {
  /** 卡片id */
  uuid?: string;
  /** 检索类型：pan(主账号)/cvc(安全码)/expiry-date(有效期)/pin */
  type?: string;
}

/**
 * createDto222
 */
export interface createDto222 {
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
 * DetailsDto
 */
export interface DetailsDto {
  uuid?: string;
}

/**
 * Id64Dto
 */
export interface Id64Dto {
  id: number;
}

/**
 * OrderStatusByIdDto
 */
export interface OrderStatusByIdDto {
  orderUuid?: string;
}

/**
 * RefillConfirmDto
 */
export interface RefillConfirmDto {
  paymentid: number;
}

/**
 * RefillDto
 */
export interface RefillDto {
  uuid?: string;
  amount: number;
}


import type { ApiResponse } from './request'

const isDemo = import.meta.env.VITE_DEMO_MODE === 'true'

type Handler = (data?: any) => ApiResponse<any>

const ok = <T>(data: T, msg: string = 'mock success'): ApiResponse<T> => ({
  success: true,
  code: 200,
  data,
  msg
})

const nowIso = () => new Date().toISOString()

const demoUser = {
  account_number: '8820 3300 5511 7744',
  uid: 'NEO-001-SEA',
  iban: 'DE45 5001 0517 5407 3249 31',
  currency: 'USD',
  account_name: 'Ava Orbit',
  account_alias: 'Velocity Main',
  created_at: nowIso(),
  updated_at: nowIso(),
  state: 'ACTIVE'
}

const demoCards = [
  {
    id: 1,
    orderUuid: 'order-virtual-neo',
    uuid: 'CARD-8842-NEO',
    uid: demoUser.uid,
    pan: '4976 8820 1122 3344',
    status: 'ACTIVE',
    type: 'Virtual',
    created_at: nowIso(),
    updated_at: nowIso(),
    cvc2: '512',
    expiryDate: '09/28',
    paymentCardType: 'VIRTUAL'
  },
  {
    id: 2,
    orderUuid: 'order-virtual-neo-02',
    uuid: 'CARD-8842-BIZ',
    uid: demoUser.uid,
    pan: '4114 8720 0099 5531',
    status: 'TEMPORARY_BLOCKED',
    type: 'Virtual',
    created_at: nowIso(),
    updated_at: nowIso(),
    cvc2: '388',
    expiryDate: '06/27',
    paymentCardType: 'VIRTUAL'
  }
]

const demoTransactions = {
  meta: { page: 1, records: 3, totalRecords: 3 },
  records: [
    {
      id: 1,
      createTime: nowIso(),
      processingTime: nowIso(),
      paymentAmount: { amount: 240.5, currencyCode: 'USD' },
      feeAmount: { amount: 1.2, currencyCode: 'USD' },
      paymentType: 'CARD_PAYMENT',
      paymentState: 'EXECUTED',
      recipientName: 'Notion HQ',
      narrative: 'Pro workspace'
    },
    {
      id: 2,
      createTime: nowIso(),
      processingTime: nowIso(),
      paymentAmount: { amount: 92.17, currencyCode: 'USD' },
      feeAmount: { amount: 0.6, currencyCode: 'USD' },
      paymentType: 'TRANSFER',
      paymentState: 'PROCESSING',
      recipientName: 'AeroLabs',
      narrative: 'Cloud credits'
    },
    {
      id: 3,
      createTime: nowIso(),
      processingTime: nowIso(),
      paymentAmount: { amount: 512.0, currencyCode: 'USD' },
      feeAmount: { amount: 1.8, currencyCode: 'USD' },
      paymentType: 'CARD_PAYMENT',
      paymentState: 'REJECTED',
      recipientName: 'NEON STUDIO',
      narrative: 'Prototype assets'
    }
  ]
}

const demoHistory = [
  {
    paymentId: 201,
    accountNumber: demoUser.account_number,
    reference: 'PAY-201',
    amount: { amount: 42.5, currencyCode: 'USD' },
    createTime: nowIso(),
    settlementDate: nowIso(),
    exchangeRate: 1,
    mcc: { code: '5734', description: 'Digital goods' },
    reversedAmount: { amount: 0, currencyCode: 'USD' },
    narrative: 'Steam topup',
    debit: 'out',
    state: 'EXECUTED',
    accountCurrency: 'USD',
    enriched: 'true'
  },
  {
    paymentId: 202,
    accountNumber: demoUser.account_number,
    reference: 'PAY-202',
    amount: { amount: 120.0, currencyCode: 'USD' },
    createTime: nowIso(),
    settlementDate: nowIso(),
    exchangeRate: 1,
    mcc: { code: '4121', description: 'Ride sharing' },
    reversedAmount: { amount: 0, currencyCode: 'USD' },
    narrative: 'Uber premium',
    debit: 'out',
    state: 'PROCESSING',
    accountCurrency: 'USD',
    enriched: 'true'
  }
]

const findCardByUuid = (uuid?: string) => demoCards.find((c) => c.uuid === uuid) || demoCards[0]

const handlers: Record<string, Handler> = {
  '/Users/AccountLogin': () => ok('demo-token'),
  '/Users/AccountCreate': () => ok('demo-user'),
  '/Users/Accounts': () => ok([demoUser]),
  '/Users/AccountsBalance': () =>
    ok({
      availableBalance: { amount: 4820.35, currencyCode: 'USD' },
      currentBalance: { amount: 5120.35, currencyCode: 'USD' },
      accountState: 'ACTIVE'
    }),
  '/Users/AccountsTransactions': () => ok(demoTransactions),
  '/Users/AccountSetup': () =>
    ok({
      id: 1,
      state: 'ACTIVE',
      uid: demoUser.uid,
      account_number: demoUser.account_number,
      currency: demoUser.currency,
      account_name: demoUser.account_name
    }),
  '/Users/KycStart': () =>
    ok({
      data: {
        reviewStatus: 'PENDING',
        createDate: nowIso(),
        attemptCnt: 1,
        reviewId: 'KYC-DEMO'
      },
      accessToken: { token: 'demo', userId: demoUser.uid }
    }),
  '/Users/KycStatus': () =>
    ok({
      data: {
        reviewStatus: 'APPROVED',
        createDate: nowIso(),
        attemptCnt: 1,
        reviewId: 'KYC-DEMO'
      },
      accessToken: { token: 'demo', userId: demoUser.uid }
    }),
  '/Cards': () => ok(demoCards),
  '/Cards/Details': (payload) => {
    const target = findCardByUuid(payload?.uuid)
    return ok({
      pan: { pan: target.pan },
      cvc2: target.cvc2,
      expiryDate: target.expiryDate
    })
  },
  '/Cards/balance': () =>
    ok({
      currentBalance: { amount: 1280.22, currencyCode: 'USD' },
      state: 'ACTIVE'
    }),
  '/Cards/history': () => ok(demoHistory),
  '/Cards/OrderVirtual': () =>
    ok({
      uid: demoUser.uid,
      paymentCardType: 'VIRTUAL',
      type: 'VIRTUAL',
      status: 'PROCESSING',
      orderUuid: 'ORDER-DEMO-001',
      id: 101
    }),
  '/Cards/OrderStatusById': () =>
    ok({
      orderUuid: 'ORDER-DEMO-001',
      status: 'COMPLETED'
    }),
  '/Cards/Refill': (payload) =>
    ok({
      id: Date.now(),
      paymentAmount: { amount: Number(payload?.amount) || 50, currencyCode: 'USD' },
      feeAmount: { amount: 1.2, currencyCode: 'USD' },
      rate: '1'
    }),
  '/Cards/RefillConfirm': () => ok({ result: 'success' }),
  '/Cards/accountsTopupCrypto': (payload) =>
    ok({
      id: 88,
      chain: payload?.chain || 'eco',
      network: payload?.network || 'mainnet',
      currency: payload?.currency || 'BTCD',
      chain_id: 1,
      decimals: 18,
      token_address: '0x0000000000000000000000000000000000dE0',
      amount_plain: payload?.amount || '200',
      expected_amount: payload?.amount || '200',
      deposit_address: '0xDEMO-TO-NEOBANK-ADDRESS',
      expiry_at: nowIso(),
      confirmations: 0,
      confirmations_required: 12,
      status: 'PENDING'
    }),
  '/Cards/accountsTopupCryptoById': () =>
    ok({
      id: 88,
      chain: 'eco',
      network: 'mainnet',
      chain_id: 1,
      currency: 'BTCD',
      token_address: '0x0000000000000000000000000000000000dE0',
      decimals: 18,
      amount_plain: '200',
      expected_amount: '200',
      deposit_address: '0xDEMO-TO-NEOBANK-ADDRESS',
      expiry_at: nowIso(),
      confirmations: 12,
      confirmations_required: 12,
      status: 'CONFIRMED',
      sweep_success: 1,
      credited_amount: '200'
    })
}

export function mockRequest<T = any>(url: string, data?: any): Promise<ApiResponse<T>> | null {
  if (!isDemo) return null
  const handler = handlers[url] || handlers[url.replace(/^\//, '')]
  if (!handler) return null

  try {
    const result = handler(data)
    console.info(`[mock] ${url}`, result)
    return Promise.resolve(result as ApiResponse<T>)
  } catch (error) {
    console.error('[mock] 执行失败', url, error)
    return Promise.resolve({ success: false, code: 500, msg: 'mock error' })
  }
}

<template>
  <div class="account-balance">
    <TopNav v-if="isMobile" :title="'账户余额'" />
    
    <div class="page-content-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="balance-card">
        <div class="balance-header">
          <h2 class="title">账户余额</h2>
          <Mbutton
            :value="'刷新'"
            :loading="loading"
            type="hollow"
            size="small"
            @submit="loadBalance"
          />
        </div>

        <Skeleton
          v-if="loading && !balanceData"
          :groups="balanceSkeletonGroups"
          theme="gray"
          :animated="true"
        />

        <div v-else-if="balanceData" class="balance-content">
          <div class="balance-main">
            <div class="balance-amount">
              <div class="amount-label">可用余额</div>
              <div class="amount-value">
                {{ formatAmount(balanceData.availableBalance.amount) }}
              </div>
              <div class="amount-currency">{{ balanceData.currentBalance?.currencyCode || balanceData.currentBalance?.currency || 'USD' }}</div>
            </div>

            <div class="balance-details">
              <div class="detail-card">
                <div class="detail-label">当前余额</div>
                <div class="detail-value">
                  {{ formatAmount(balanceData.currentBalance?.amount) || '-' }}
                </div>
              </div>
              <div class="detail-card">
                <div class="detail-label">账户状态</div>
                <div class="detail-value status" :class="getStatusClass(balanceData.accountState)">
                  {{ balanceData.accountState || '-' }}
                </div>
              </div>
            </div>
          </div>

          <div class="action-section">
            <Mbutton
              :value="'查看交易记录'"
              type="primary"
              @submit="goToTransactions"
            />
            <Mbutton
              :value="'返回账户信息'"
              type="hollow"
              @submit="goToAccountInfo"
            />
            <Mbutton
              :value="'充值BTCD'"
              type="hollow"
              @submit="openTopupModal"
            />
          </div>
        </div>

        <div v-else class="empty-wrapper">
          <div class="empty-text">暂无余额信息</div>
        </div>
      </div>
    </div>

    <!-- BTCD充值弹框组件 -->
    <AccountTopupModal v-model="showTopupModal" @success="handleTopupSuccess" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { AccountsBalance } from '@/api'
import type { AccountsBalanceData } from '@/types'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'
import AccountTopupModal from './AccountTopupModal.vue'
import { Skeleton } from '@/components/other/Skeleton'
import type { SkeletonGroup } from '@/components/other/Skeleton'
import { useMessage } from '@/plugins/message'

const router = useRouter()
const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)
// 扩展类型以包含实际使用的属性
type ExtendedAccountsBalanceData = AccountsBalanceData & {
  currentBalance?: {
    currency?: string;
    amount?: number;
    currencyCode?: string;
  }
}
const balanceData = ref<ExtendedAccountsBalanceData | null>(null)

// BTCD充值弹框显示状态
const showTopupModal = ref(false)

// 骨架屏配置 - 响应式
const balanceSkeletonGroups = computed<SkeletonGroup[]>(() => [
  // 余额卡片区域
  {
    layout: 'vertical',
    items: [
      { type: 'rect', width: '100%', height: 200, borderRadius: 12, margin: '0 0 24px 0' },
    ],
  },
  // 详情卡片区域（响应式：PC横排，移动端竖排）
  {
    layout: isMobile.value ? 'vertical' : 'horizontal',
    gap: 16,
    items: isMobile.value 
      ? [
          { type: 'rect', width: '100%', height: 80, borderRadius: 8 },
          { type: 'rect', width: '100%', height: 80, borderRadius: 8 },
        ]
      : [
          { type: 'rect', width: 'calc(50% - 8px)', height: 80, borderRadius: 8 },
          { type: 'rect', width: 'calc(50% - 8px)', height: 80, borderRadius: 8 },
        ],
  },
  // 操作按钮区域（响应式：PC横排，移动端竖排）
  {
    layout: isMobile.value ? 'vertical' : 'horizontal',
    gap: 12,
    items: isMobile.value
      ? [
          { type: 'rect', width: '100%', height: 48, borderRadius: 8, margin: '32px 0 0 0' },
          { type: 'rect', width: '100%', height: 48, borderRadius: 8 },
          { type: 'rect', width: '100%', height: 48, borderRadius: 8 },
        ]
      : [
          { type: 'rect', width: 'calc(33.33% - 8px)', height: 48, borderRadius: 8, margin: '32px 0 0 0' },
          { type: 'rect', width: 'calc(33.33% - 8px)', height: 48, borderRadius: 8, margin: '32px 0 0 0' },
          { type: 'rect', width: 'calc(33.33% - 8px)', height: 48, borderRadius: 8, margin: '32px 0 0 0' },
        ],
  },
])

const loadBalance = async () => {
  loading.value = true;
  try {
    const res = await AccountsBalance()
    if (res?.success && res?.data) {
      balanceData.value = res.data as any
    } else {
      message.error(res.data?.msg || '获取余额失败')
    }
  } catch (error: any) {
    message.error(error.message || '获取余额失败')
  } finally {
    loading.value = false
  }
}

const formatAmount = (amount: any) => {
  if (amount === null || amount === undefined) return '0.00'
  if (typeof amount === 'number') {
    return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  if (typeof amount === 'string') {
    const num = parseFloat(amount)
    return isNaN(num) ? '0.00' : num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  return '0.00'
}

const getStatusClass = (state?: string) => {
  if (!state) return ''
  const stateLower = state.toLowerCase()
  if (stateLower.includes('active') || stateLower.includes('激活')) return 'status-active'
  if (stateLower.includes('pending') || stateLower.includes('待')) return 'status-pending'
  if (stateLower.includes('closed') || stateLower.includes('关闭')) return 'status-closed'
  return ''
}

const goToTransactions = () => {
  router.push('/user/account/transactions')
}

const goToAccountInfo = () => {
  router.push('/user/account')
}

// 打开BTCD充值弹框
const openTopupModal = () => {
  showTopupModal.value = true
}

// 充值成功回调
const handleTopupSuccess = () => {
  // 充值成功后刷新余额
  loadBalance()
  message.success('充值请求已提交，请等待区块链确认')
}

onMounted(() => {
  loadBalance()
})
</script>

<style lang="scss" scoped>
.account-balance {
  min-height: 100vh;
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

// 使用全局样式 .page-content-container，无需重复定义

.balance-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  width: 100%;
  
  .mobile & {
    padding: 24px 16px;
    border-radius: 12px;
  }
}

.balance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  
  .title {
    font-size: 24px;
    font-weight: 600;
    color: #333;
    
    .mobile & {
      font-size: 20px;
    }
  }
}

.loading-wrapper,
.empty-wrapper {
  text-align: center;
  padding: 60px 20px;
  
  .loading-text,
  .empty-text {
    font-size: 14px;
    color: #999;
  }
}

.balance-content {
  .balance-main {
    margin-bottom: 32px;
    
    .balance-amount {
      text-align: center;
      padding: 40px 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      color: #fff;
      margin-bottom: 24px;
      
      .amount-label {
        font-size: 14px;
        opacity: 0.9;
        margin-bottom: 12px;
      }
      
      .amount-value {
        font-size: 48px;
        font-weight: 600;
        line-height: 1.2;
        margin-bottom: 8px;
        
        .mobile & {
          font-size: 36px;
        }
      }
      
      .amount-currency {
        font-size: 16px;
        opacity: 0.9;
      }
    }
    
    .balance-details {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      
      .mobile & {
        grid-template-columns: 1fr;
      }
      
      .detail-card {
        background: #fafafa;
        border-radius: 8px;
        padding: 20px;
        text-align: center;
        
        .detail-label {
          font-size: 14px;
          color: #666;
          margin-bottom: 12px;
        }
        
        .detail-value {
          font-size: 20px;
          font-weight: 600;
          color: #333;
          
          &.status {
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 14px;
            display: inline-block;
            
            &.status-active {
              background: #f6ffed;
              color: #52c41a;
            }
            
            &.status-pending {
              background: #fffbe6;
              color: #faad14;
            }
            
            &.status-closed {
              background: #fff2f0;
              color: #ff4d4f;
            }
          }
        }
      }
    }
  }
  
  .action-section {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 12px;
    
    .mobile & {
      grid-template-columns: 1fr;
    }
    
    :deep(.mbutton) {
      height: 48px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 500;
    }
  }
}

// 使用全局样式，无需重复定义
</style>


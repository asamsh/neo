<template>
  <div class="account-info">
    <TopNav v-if="isMobile" :title="'账户信息'" />
    
    <div class="page-content-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="info-card">
        <div class="info-header">
          <h2 class="title">账户信息</h2>
          <Mbutton
            :value="'刷新'"
            :loading="loading"
            type="hollow"
            size="small"
            @submit="loadAccountInfo"
          />
        </div>

        <Skeleton
          v-if="loading && !accountData"
          :groups="accountSkeletonGroups"
          theme="gray"
          :animated="true"
        />

        <div v-else-if="accountData" class="info-content">
          <div class="info-section">
            <div class="info-item">
              <span class="label">用户ID：</span>
              <span class="value">{{ accountData.uid || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="label">IBAN：</span>
              <span class="value">{{ accountData.iban || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="label">账户号码：</span>
              <span class="value">{{ accountData.account_number || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="label">币种：</span>
              <span class="value">{{ accountData.currency || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="label">账户名称：</span>
              <span class="value">{{ accountData.account_name || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="label">账户别名：</span>
              <span class="value">{{ accountData.account_alias || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="label">创建时间：</span>
              <span class="value">{{ formatDate(accountData.created_at) }}</span>
            </div>
            <div class="info-item">
              <span class="label">更新时间：</span>
              <span class="value">{{ formatDate(accountData.updated_at) }}</span>
            </div>
          </div>

          <div class="action-section">
            <Mbutton
              :value="'查看余额'"
              type="primary"
              @submit="goToBalance"
            />
            <Mbutton
              :value="'交易记录'"
              type="hollow"
              @submit="goToTransactions"
            />
          </div>
        </div>

        <div v-else class="empty-wrapper">
          <div class="empty-text">暂无账户信息</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { Accounts } from '@/api'
import type { UsersAccounts } from '@/types'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'
import { Skeleton } from '@/components/other/Skeleton'
import type { SkeletonGroup } from '@/components/other/Skeleton'
import { useMessage } from '@/plugins/message'

const router = useRouter()
const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)
// 扩展类型以包含实际使用的属性
type ExtendedUsersAccounts = UsersAccounts & {
  id?: string;
  state?: string;
  account_alias?: string;
}
const accountData = ref<ExtendedUsersAccounts | null>(null)

// 骨架屏配置 - 响应式
const accountSkeletonGroups = computed<SkeletonGroup[]>(() => [
  // 信息列表区域
  {
    layout: 'vertical',
    gap: 16,
    items: [
      { type: 'text', width: '100%', height: 30 },
      { type: 'text', width: '100%', height: 30 },
      { type: 'text', width: '100%', height: 30 },
      { type: 'text', width: '100%', height: 30 },
      { type: 'text', width: '100%', height: 30 },
      { type: 'text', width: '100%', height: 30 },
      { type: 'text', width: '100%', height: 30 },
      { type: 'text', width: '100%', height: 30 },
    ],
  },
  // 按钮区域（响应式：PC横排，移动端竖排）
  {
    layout: isMobile.value ? 'vertical' : 'horizontal',
    gap: 12,
    items: isMobile.value
      ? [  // 移动端：垂直排列，宽度100%
          { type: 'rect', width: '100%', height: 48, borderRadius: 8, margin: '24px 0 0 0' },
          { type: 'rect', width: '100%', height: 48, borderRadius: 8 },
        ]
      : [  // PC端：水平排列，各占50%
          { type: 'rect', width: 'calc(50% - 6px)', height: 48, borderRadius: 8, margin: '24px 0 0 0' },
          { type: 'rect', width: 'calc(50% - 6px)', height: 48, borderRadius: 8, margin: '24px 0 0 0' },
        ],
  },
])

const loadAccountInfo = async () => {
  loading.value = true;
  try {
    const res = await Accounts()
    if (res.success && res.data && Array.isArray(res.data) && res.data.length > 0) {
      accountData.value = res.data[0] as ExtendedUsersAccounts
    } else {
      message.error(res.msg || res.message || '获取账户信息失败')
    }
  } catch (error: any) {
    message.error(error.message || '获取账户信息失败')
  } finally {
    loading.value = false
  }
}


const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  try {
    return new Date(dateStr).toLocaleString('zh-CN')
  } catch {
    return dateStr
  }
}

const goToBalance = () => {
  router.push('/user/account/balance')
}

const goToTransactions = () => {
  router.push('/user/account/transactions')
}

onMounted(() => {
  loadAccountInfo()
})
</script>

<style lang="scss" scoped>
.account-info {
  min-height: 100vh;
}

// 使用全局样式 .page-content-container，无需重复定义

// 使用全局样式 .info-card, .info-header，无需重复定义
.info-card {
  background: rgba(255, 255, 255, 0.04);
  border-radius: 20px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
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

.info-content {
  .info-section {
    background: rgba(255, 255, 255, 0.03);
    border-radius: 14px;
    padding: 18px;
    margin-bottom: 24px;
    border: 1px solid rgba(255, 255, 255, 0.08);

    .info-item {
      display: flex;
      justify-content: space-between;
      padding: 16px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 14px;
      
      &:last-child {
        border-bottom: none;
      }
      
      .label {
        color: #9fb2d6;
        font-weight: 500;
        min-width: 100px;
      }
      
      .value {
        color: #f5f7ff;
        text-align: right;
        flex: 1;
        
        &.status {
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 12px;
          
          &.status-active {
            background: rgba(52, 211, 153, 0.18);
            color: #34d399;
            border: 1px solid rgba(52, 211, 153, 0.35);
          }
          
          &.status-pending {
            background: rgba(250, 173, 20, 0.18);
            color: #fbbf24;
            border: 1px solid rgba(250, 173, 20, 0.35);
          }
          
          &.status-closed {
            background: rgba(148, 163, 184, 0.18);
            color: #cbd5e1;
            border: 1px solid rgba(148, 163, 184, 0.32);
          }
        }
      }
    }
  }
  
  .action-section {
    display: grid;
    grid-template-columns: 1fr 1fr;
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
</style>


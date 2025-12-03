<template>
  <div class="kyc-status">
    <TopNav v-if="isMobile" :title="'KYC认证状态'" />
    
    <div class="status-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="status-card">
        <div class="status-header">
          <div class="icon-wrapper" :class="statusClass">
            <div class="icon">{{ statusIcon }}</div>
          </div>
          <h2 class="title">KYC认证状态</h2>
        </div>

        <div class="status-content">
          <div class="status-info">
            <div class="status-badge" :class="statusClass">
              {{ statusText }}
            </div>
            <p class="status-desc">{{ statusDescription }}</p>
          </div>

          <div v-if="kycData" class="kyc-details">
            <div class="detail-item">
              <span class="label">认证ID：</span>
              <span class="value">{{ kycData.data.attemptCnt || kycData.data.reviewId || kycData.data.attemptId || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="label">提交时间：</span>
              <span class="value">{{ formatDate(kycData.data.createDate) }}</span>
            </div>
            <div class="detail-item" v-if="kycData.data.reviewStatus">
              <span class="label">审核状态：</span>
              <span class="value">{{ kycData.data.reviewStatus }}</span>
            </div>
          </div>

          <div class="action-section">
            <Mbutton
              v-if="status === 'pending' || status === 'rejected'"
              :value="status === 'rejected' ? '重新提交' : '查看详情'"
              type="primary"
              @submit="handleAction"
            />
            <Mbutton
              v-if="status === 'approved'"
              :value="'下一步：激活账户'"
              type="primary"
              @submit="goToAccountSetup"
            />
            <Mbutton
              :value="'刷新状态'"
              :loading="loading"
              type="hollow"
              @submit="loadKycStatus"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { KycStatus } from '@/api'
import type { UserKycStuts } from '@/types'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'
import { useMessage } from '@/plugins/message'

const router = useRouter()
const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)
const kycData = ref<UserKycStuts | null>(null)

const status = computed(() => {
  if (!kycData.value?.data) return 'unknown'
  const reviewStatus = (kycData.value.data.reviewStatus || '').toLowerCase()
  // 支持多种状态值格式
  if (reviewStatus.includes('approved') || reviewStatus.includes('通过') || reviewStatus.includes('pass') || reviewStatus === 'completed') return 'approved'
  if (reviewStatus.includes('rejected') || reviewStatus.includes('拒绝') || reviewStatus.includes('fail') || reviewStatus === 'rejected') return 'rejected'
  if (reviewStatus.includes('pending') || reviewStatus.includes('待审核') || reviewStatus.includes('queued') || reviewStatus.includes('processing') || reviewStatus === 'pending') return 'pending'
  // 如果没有 reviewStatus 或者值不匹配，返回 unknown
  return 'unknown'
})

const statusClass = computed(() => {
  const statusMap: Record<string, string> = {
    approved: 'success',
    rejected: 'error',
    pending: 'warning',
    unknown: 'default'
  }
  return statusMap[status.value] || 'default'
})

const statusIcon = computed(() => {
  const iconMap: Record<string, string> = {
    approved: '✅',
    rejected: '❌',
    pending: '⏳',
    unknown: '❓'
  }
  return iconMap[status.value] || '❓'
})

const statusText = computed(() => {
  const textMap: Record<string, string> = {
    approved: '认证通过',
    rejected: '认证被拒绝',
    pending: '审核中',
    unknown: '未知状态'
  }
  return textMap[status.value] || '未知状态'
})

const statusDescription = computed(() => {
  const descMap: Record<string, string> = {
    approved: '恭喜！您的KYC认证已通过，可以继续激活账户。',
    rejected: '很抱歉，您的KYC认证未通过，请重新提交资料。',
    pending: '您的KYC认证正在审核中，请耐心等待。',
    unknown: '无法获取认证状态，请刷新重试。'
  }
  return descMap[status.value] || '无法获取认证状态'
})

const loadKycStatus = async () => {
  loading.value = true
  try {
    const res = await KycStatus()
    if (res?.success && res?.data?.data) {
      kycData.value = res.data as any
      message.success('状态已更新')
    } else {
      message.error(res?.msg || '获取状态失败')
    }
  } catch (error: any) {
    message.error(error.message || '获取状态失败')
  } finally {
    loading.value = false
  }
}

const handleAction = () => {
  if (status.value === 'rejected') {
    router.push('/user/kyc/start')
  } else {
    // 查看详情逻辑
    message.info('详情功能开发中')
  }
}

const goToAccountSetup = () => {
  router.push('/user/account/setup')
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  try {
    return new Date(dateStr).toLocaleString('zh-CN')
  } catch {
    return dateStr
  }
}

onMounted(() => {
  loadKycStatus()
})
</script>

<style lang="scss" scoped>
.kyc-status {
  min-height: calc(100vh - 48px);
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.status-container {
  
  &.mobile {
    padding: 12px;
  }
  
  &.pc {
    display: flex;
    justify-content: center;
    padding: 40px 0px;
  }
}

.status-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  width: 100%;
  box-sizing: border-box;
  margin: 0 auto;
  
  .mobile & {
    padding: 24px 16px;
    border-radius: 12px;
  }
}

.status-header {
  text-align: center;
  margin-bottom: 32px;
  
  .icon-wrapper {
    margin-bottom: 16px;
    
    .icon {
      font-size: 64px;
      line-height: 1;
      
      .mobile & {
        font-size: 48px;
      }
    }
    
    &.success .icon {
      filter: hue-rotate(120deg);
    }
    
    &.error .icon {
      filter: hue-rotate(0deg);
    }
    
    &.warning .icon {
      filter: hue-rotate(60deg);
    }
  }
  
  .title {
    font-size: 24px;
    font-weight: 600;
    color: #333;
    
    .mobile & {
      font-size: 20px;
    }
  }
}

.status-content {
  .status-info {
    text-align: center;
    margin-bottom: 32px;
    
    .status-badge {
      display: inline-block;
      padding: 8px 24px;
      border-radius: 20px;
      font-size: 16px;
      font-weight: 500;
      margin-bottom: 16px;
      
      &.success {
        background: #f6ffed;
        color: #52c41a;
        border: 1px solid #b7eb8f;
      }
      
      &.error {
        background: #fff2f0;
        color: #ff4d4f;
        border: 1px solid #ffccc7;
      }
      
      &.warning {
        background: #fffbe6;
        color: #faad14;
        border: 1px solid #ffe58f;
      }
      
      &.default {
        background: #f5f5f5;
        color: #666;
        border: 1px solid #d9d9d9;
      }
    }
    
    .status-desc {
      font-size: 14px;
      color: #666;
      line-height: 1.6;
      
      .mobile & {
        font-size: 13px;
      }
    }
  }
  
  .kyc-details {
    background: #fafafa;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 32px;
    
    .detail-item {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;
      font-size: 14px;
      
      &:last-child {
        border-bottom: none;
      }
      
      .label {
        color: #666;
      }
      
      .value {
        color: #333;
        font-weight: 500;
      }
    }
  }
  
  .action-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    
    :deep(.mbutton) {
      width: 100%;
      height: 48px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 500;
    }
  }
}

@media (min-width: 1024px) {
  .status-container {
    .status-card {
     width: 100%;
      padding: 48px;
    }
  }
}
</style>


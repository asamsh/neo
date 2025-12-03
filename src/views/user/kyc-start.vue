<template>
  <div class="kyc-start">
    <TopNav v-if="isMobile" :title="'启动KYC流程'" />
    
    <div class="kyc-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="kyc-card">
        <div class="kyc-header">
          <div class="icon-wrapper">
            <div class="icon">🔐</div>
          </div>
          <h2 class="title">启动KYC认证流程</h2>
          <p class="subtitle">为了保障账户安全，请完成身份验证</p>
        </div>

        <div class="kyc-content">
          <div class="info-section">
            <h3 class="section-title">KYC认证说明</h3>
            <ul class="info-list">
              <li>• 身份验证是账户激活的必要步骤</li>
              <li>• 请准备有效的身份证件</li>
              <li>• 认证过程通常需要1-3个工作日</li>
              <li>• 认证通过后可激活账户并使用完整功能</li>
            </ul>
          </div>

          <div class="action-section">
            <Mbutton
              :value="'启动KYC认证'"
              :loading="loading"
              :disabled="loading"
              type="primary"
              @submit="handleStartKyc"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { KycStart } from '@/api'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'
import { useMessage } from '@/plugins/message'

const router = useRouter()
const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)

const handleStartKyc = async () => {
  if (loading.value) return

  loading.value = true
  try {
    const res = await KycStart()
    if (res.data?.success) {
      message.success('KYC流程已启动！')
      // 跳转到KYC状态页面
      router.push('/user/kyc/status')
    } else {
      message.error(res.data?.msg || '启动失败，请重试')
    }
  } catch (error: any) {
    message.error(error.message || '启动失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.kyc-start {
  min-height: 100vh;
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.kyc-container {
  padding: 20px;
  
  &.mobile {
    padding: 12px;
  }
  
  &.pc {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: calc(100vh - 48px);
    padding: 40px 20px;
  }
}

.kyc-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  width: 100%;
  margin: 0 auto;
  
  .mobile & {
    padding: 24px 16px;
    border-radius: 12px;
  }
}

.kyc-header {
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
  }
  
  .title {
    font-size: 24px;
    font-weight: 600;
    color: #333;
    margin-bottom: 8px;
    
    .mobile & {
      font-size: 20px;
    }
  }
  
  .subtitle {
    font-size: 14px;
    color: #666;
    
    .mobile & {
      font-size: 12px;
    }
  }
}

.kyc-content {
  .info-section {
    margin-bottom: 32px;
    
    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #333;
      margin-bottom: 16px;
      
      .mobile & {
        font-size: 14px;
      }
    }
    
    .info-list {
      list-style: none;
      padding: 0;
      margin: 0;
      
      li {
        font-size: 14px;
        color: #666;
        line-height: 1.8;
        margin-bottom: 12px;
        padding-left: 8px;
        
        .mobile & {
          font-size: 13px;
        }
      }
    }
  }
  
  .action-section {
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
  .kyc-container {
    .kyc-card {
      max-width: 700px;
      padding: 48px;
    }
  }
}
</style>


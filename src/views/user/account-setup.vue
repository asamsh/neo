<template>
  <div class="account-setup">
    <TopNav v-if="isMobile" :title="'激活账户'" />
    
    <div class="setup-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="setup-card">
        <div class="setup-header">
          <h2 class="title">激活账户</h2>
          <p class="subtitle">请填写账户信息以完成激活</p>
        </div>

        <form @submit.prevent="handleSubmit" class="setup-form">
          <div class="form-group">
            <label class="form-label">名称 <span class="required">*</span></label>
            <input
              v-model="formData.names"
              type="text"
              class="form-input"
              placeholder="请输入您的名称"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label">账户用途 <span class="required">*</span></label>
            <input
              v-model="formData.accountPurpose"
              type="text"
              class="form-input"
              placeholder="请输入账户用途"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label">月营业额 <span class="required">*</span></label>
            <input
              v-model.number="formData.monthlyTurnover"
              type="number"
              class="form-input"
              placeholder="请输入月营业额"
              required
              min="0"
            />
          </div>

          <div class="form-group">
            <label class="form-label">生日</label>
            <input
              v-model="formData.dateOfBirthday"
              type="date"
              class="form-input"
            />
          </div>

          <div class="form-section">
            <h3 class="section-title">居住地址 <span class="required">*</span></h3>
            
            <div class="form-group">
              <label class="form-label">国家代码</label>
              <select v-model="formData.residenceAddress.countryCode" class="form-input">
                <option value="">请选择国家</option>
                <option value="CHN">中国</option>
                <option value="USA">美国</option>
                <option value="GBR">英国</option>
                <option value="DEU">德国</option>
                <option value="FRA">法国</option>
                <option value="JPN">日本</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">城市</label>
              <input
                v-model="formData.residenceAddress.city"
                type="text"
                class="form-input"
                placeholder="请输入城市"
              />
            </div>

            <div class="form-group">
              <label class="form-label">邮编</label>
              <input
                v-model="formData.residenceAddress.zipCode"
                type="text"
                class="form-input"
                placeholder="请输入邮编"
              />
            </div>

            <div class="form-group">
              <label class="form-label">详细地址</label>
              <input
                v-model="formData.residenceAddress.streetAddress"
                type="text"
                class="form-input"
                placeholder="请输入详细地址"
              />
            </div>
          </div>

          <div class="form-actions">
            <Mbutton
              :value="'激活账户'"
              :loading="loading"
              :disabled="loading"
              type="primary"
              @submit="handleSubmit"
            />
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { AccountSetup, type AccountSetupData } from '@/api'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'
import { useMessage } from '@/plugins/message'
import type { accountsSetup_residenceAddress } from '@/types'

const router = useRouter()
const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)
const formData = ref<AccountSetupData>({
  names: '',
  accountPurpose: '',
  monthlyTurnover: 0,
  dateOfBirthday: '',
  residenceAddress: {
    countryCode: '',
    city: '',
    zipCode: '',
    streetAddress: ''
  }
})

const handleSubmit = async () => {
  if (loading.value) return

  // 表单验证
  if (!formData.value.names) {
    message.error('请输入名称')
    return
  }
  if (!formData.value.accountPurpose) {
    message.error('请输入账户用途')
    return
  }
  if (!formData.value.monthlyTurnover || formData.value.monthlyTurnover <= 0) {
    message.error('请输入有效的月营业额')
    return
  }
  if (!formData.value.residenceAddress.countryCode) {
    message.error('请选择国家代码')
    return
  }

  loading.value = true
  try {
    const res = await AccountSetup(formData.value)
    if (res.data?.success) {
      message.success('账户激活成功！')
      // 跳转到账户信息页面
      router.push('/user/account')
    } else {
      message.error(res.data?.msg || '激活失败，请重试')
    }
  } catch (error: any) {
    message.error(error.message || '激活失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.account-setup {
  min-height: 100vh;
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.setup-container {
  padding: 20px;
  
  &.mobile {
    padding: 12px;
  }
  
  &.pc {
    display: flex;
    justify-content: center;
    align-items: flex-start;
    min-height: calc(100vh - 48px);
    padding: 40px 20px;
  }
}

.setup-card {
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

.setup-header {
  text-align: center;
  margin-bottom: 32px;
  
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

.setup-form {
  .form-section {
    margin-top: 32px;
    padding-top: 24px;
    border-top: 1px solid #f0f0f0;
    
    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #333;
      margin-bottom: 20px;
      
      .required {
        color: #ff4d4f;
        font-size: 14px;
      }
    }
  }
  
  .form-group {
    margin-bottom: 20px;
    
    .form-label {
      display: block;
      font-size: 14px;
      color: #333;
      margin-bottom: 8px;
      font-weight: 500;
      
      .required {
        color: #ff4d4f;
      }
    }
    
    .form-input {
      width: 100%;
      height: 48px;
      padding: 0 16px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      font-size: 14px;
      transition: all 0.3s;
      box-sizing: border-box;
      
      &:focus {
        outline: none;
        border-color: #1890ff;
        box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
      }
      
      &::placeholder {
        color: #999;
      }
    }
  }
  
  .form-actions {
    margin-top: 32px;
    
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
  .setup-container {
    .setup-card {
      max-width: 700px;
      padding: 48px;
    }
  }
}
</style>


<template>
  <div class="user-register">
    <TopNav v-if="isMobile" :title="'创建账户'" />

    <div class="register-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="register-shell page-card">
        <div class="visual-panel">
          <div class="badge">注册</div>
          <h2>创建账户</h2>
          <p>填写必要信息，完成合作伙伴账户的创建与激活。</p>
        </div>

        <div class="register-card">
          <div class="register-header">
            <h2 class="title">创建合作伙伴用户</h2>
            <p class="subtitle">请填写以下信息完成注册</p>
          </div>

          <form @submit.prevent="handleSubmit" class="register-form">
            <div class="form-row" :class="{ 'mobile-row': isMobile }">
              <div class="form-group">
                <label class="form-label">姓 <span class="required">*</span></label>
                <input v-model="formData.firstName" type="text" class="form-input" placeholder="请输入您的姓" required />
              </div>
              <div class="form-group">
                <label class="form-label">名 <span class="required">*</span></label>
                <input v-model="formData.lastName" type="text" class="form-input" placeholder="请输入您的名" required />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">邮箱 <span class="required">*</span></label>
              <input v-model="formData.email" type="email" class="form-input" placeholder="请输入邮箱地址" required />
            </div>

            <div class="form-group">
              <label class="form-label">手机号 <span class="required">*</span></label>
              <div class="phone-input-group">
                <div class="country-code-wrapper">
                  <CountryCode 
                    v-model="formData.countryCode" 
                    mode="select"
                    placeholder="国家地区"
                    :flag-size="24"
                  />
                </div>
                <div class="divider"></div>
                <input 
                  v-model="formData.phoneNumber" 
                  type="tel" 
                  class="form-input phone-input" 
                  placeholder="请输入手机号" 
                  required 
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">登录密码 <span class="required">*</span></label>
              <input v-model="formData.password" type="password" class="form-input" placeholder="请输入密码（至少8位）" required
                minlength="8" />
            </div>

            <div class="form-group">
              <label class="form-label">邀请码 <span class="required">*</span></label>
              <input v-model="formData.invcode" type="text" class="form-input" placeholder="请输入邀请码/邮箱" required />
            </div>

            <div class="form-actions">
              <Mbutton :value="'注册'" :loading="loading" :disabled="loading" type="primary" @submit="handleSubmit" />
            </div>

            <div class="form-footer">
              <span>已有账户？</span>
              <span class="link" @click="goToLogin">立即登录</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { AccountCreate, type AccountCreateData } from '@/api'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'
import CountryCode from '@/components/other/CountryCode/index.vue'
import { useMessage } from '@/plugins/message'

const router = useRouter()
const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)
const formData = ref<AccountCreateData>({
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  countryCode: '+86', // 默认中国
  password: '',
  invcode: ''
})

const goToLogin = () => {
  router.push('/user/login')
}

const handleSubmit = async () => {
  if (loading.value) return
  
  // 表单验证
  if (!formData.value.firstName || !formData.value.lastName) {
    message.error('请输入姓名')
    return
  }
  if (!formData.value.email) {
    message.error('请输入邮箱')
    return
  }
  if (!formData.value.countryCode) {
    message.error('请选择国家/地区代码')
    return
  }
  if (!formData.value.phoneNumber || !formData.value.phoneNumber.trim()) {
    message.error('请输入手机号')
    return
  }
  if (!formData.value.password || formData.value.password.length < 8) {
    message.error('密码至少需要8位')
    return
  }
  if (!formData.value.invcode || !formData.value.invcode.trim()) {
    message.error('请输入邀请码')
    return
  }

  loading.value = true
  try {
    const res = await AccountCreate(formData.value)
    if (res?.success) {
      message.success('注册成功！')
      // 跳转到KYC启动页面
      router.push('/user/kyc/start')
    } else {
      message.error(res?.msg || '注册失败，请重试')
    }
  } catch (error: any) {
    message.error(error.message || '注册失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.user-register {
  min-height: 100vh;
}

.register-container {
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

.register-shell {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 20px;
  width: 100%;
  align-items: stretch;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
}

.visual-panel {
  padding: 24px;
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.28), rgba(4, 7, 16, 0.9)),
              linear-gradient(120deg, rgba(249, 115, 22, 0.22), rgba(14, 165, 233, 0.05));
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    color: #d7deef;
    font-size: 12px;
    letter-spacing: 0.3px;
  }

  h2 {
    margin-top: 12px;
    font-size: 24px;
    font-weight: 800;
    color: #f5f7ff;
  }

  p {
    margin-top: 8px;
    color: #d7deef;
    line-height: 1.6;
  }
}

.register-card {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);

  .mobile & {
    padding: 24px 16px;
    border-radius: 12px;
  }
}

.register-header {
  text-align: center;
  margin-bottom: 24px;

  .title {
    font-size: 24px;
    font-weight: 700;
    color: #f5f7ff;
    margin-bottom: 8px;

    .mobile & {
      font-size: 20px;
    }
  }

  .subtitle {
    font-size: 14px;
    color: #9fb2d6;

    .mobile & {
      font-size: 12px;
    }
  }
}

.register-form {
  .form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;

    &.mobile-row {
      grid-template-columns: 1fr;
    }
  }

  .form-group {
    margin-bottom: 18px;

    .form-label {
      display: block;
      font-size: 14px;
      color: #d7deef;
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
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 12px;
      font-size: 14px;
      transition: all 0.3s;
      box-sizing: border-box;
      background: rgba(255, 255, 255, 0.02);
      color: #f5f7ff;

      &:focus {
        outline: none;
        border-color: rgba(34, 211, 238, 0.65);
        box-shadow: 0 10px 30px rgba(34, 211, 238, 0.15);
      }

      &::placeholder {
        color: #9fb2d6;
      }
    }

    :deep(.country-code) {
      width: 100%;

      .country-code-selector {
        width: 100%;

        .selector-trigger {
          width: 100%;
          height: 48px;
          padding: 0 16px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 12px;
          font-size: 14px;
          background: rgba(255, 255, 255, 0.02);
          transition: all 0.3s;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: space-between;

          &:hover {
            border-color: rgba(34, 211, 238, 0.65);
          }

          .code {
            color: #f5f7ff;
            font-size: 14px;
            flex: 1;

            &.placeholder {
              color: #9fb2d6;
            }
          }

          .selected-country-info {
            display: flex;
            align-items: center;
            gap: 8px;
            flex: 1;
            min-width: 0;

            .country-flag-wrapper {
              flex-shrink: 0;
            }

            .country-flag-img {
              width: 24px;
              height: 24px;
              object-fit: cover;
              border-radius: 50%;
            }

            .country-name-text {
              font-size: 14px;
              color: #d7deef;
              flex: 1;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }

            .country-code-text {
              font-size: 14px;
              color: #d7deef;
              font-weight: 500;
              flex-shrink: 0;
            }
          }
        }
      }
    }

    .phone-input-group {
      display: flex;
      align-items: stretch;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 12px;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.02);
      transition: all 0.3s;

      &:hover {
        border-color: rgba(34, 211, 238, 0.65);
      }

      &:focus-within {
        border-color: rgba(34, 211, 238, 0.65);
        box-shadow: 0 10px 30px rgba(34, 211, 238, 0.15);
      }

      :deep(.country-code) {
        flex-shrink: 0;
        width: 100px;

        .country-code-selector {
          .selector-trigger {
            padding: 0 12px;
            border: none;
            border-radius: 0;
            box-shadow: none;
            justify-content: center;

            &:hover {
              border-color: transparent;
              background: rgba(255, 255, 255, 0.06);
            }

            .selected-country-info {
              gap: 6px;
              justify-content: center;

              .country-flag-img {
                width: 20px;
                height: 20px;
              }

              .country-name-text {
                display: none;
              }

              .country-code-text {
                font-size: 13px;
                font-weight: 500;
              }
            }
          }
        }
      }

      .country-code-wrapper {
        flex-shrink: 0;
        width: 100px;

        .mobile & {
          width: 80px;
        }
      }

      .divider {
        width: 1px;
        background: rgba(255, 255, 255, 0.08);
        flex-shrink: 0;
      }

      .phone-input {
        flex: 1;
        min-width: 0;
        border: none;
        border-radius: 0;
        padding: 0 16px;
        background: transparent;
        color: #f5f7ff;

        &:focus {
          outline: none;
          box-shadow: none;
        }
      }

      .mobile & {
        :deep(.country-code) {
          width: 80px;
        }
      }
    }
  }

  .form-actions {
    margin-top: 20px;
    margin-bottom: 16px;

    :deep(.mbutton) {
      width: 100%;
      height: 48px;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 600;
    }
  }

  .form-footer {
    text-align: center;
    font-size: 14px;
    color: #9fb2d6;

    .link {
      color: #22d3ee;
      text-decoration: none;
      margin-left: 4px;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

@media (max-width: 1024px) {
  .register-shell {
    grid-template-columns: 1fr;
  }
}
</style>

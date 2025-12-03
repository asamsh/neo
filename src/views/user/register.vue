<template>
  <div class="user-register">
    <TopNav v-if="isMobile" :title="'创建账户'" />

    <div class="register-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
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
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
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

.register-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  width: 100%;
  margin: 0 auto;
  box-sizing: border-box;

  .mobile & {
    padding: 24px 16px;
    border-radius: 12px;
  }
}

.register-header {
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

.register-form {
  .form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;

    &.mobile-row {
      grid-template-columns: 1fr;
    }
    
    // PC 模式下添加间距
    .pc & {
      gap: 16px;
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

    // CountryCode 组件样式（集中定义）
    :deep(.country-code) {
      width: 100%;

      .country-code-selector {
        width: 100%;

        .selector-trigger {
          width: 100%;
          height: 48px;
          padding: 0 16px;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          font-size: 14px;
          background: #fff;
          transition: all 0.3s;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: space-between;

          &:hover {
            border-color: #1890ff;
          }

          .code {
            color: #333;
            font-size: 14px;
            flex: 1;

            &.placeholder {
              color: #999;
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
              color: #333;
              flex: 1;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }

            .country-code-text {
              font-size: 14px;
              color: #666;
              font-weight: 500;
              flex-shrink: 0;
            }
          }
        }
      }
    }

    // 手机号输入组（国家代码 + 手机号）
    .phone-input-group {
      display: flex;
      align-items: stretch;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
      background: #fff;
      transition: all 0.3s;

      &:hover {
        border-color: #1890ff;
      }

      &:focus-within {
        border-color: #1890ff;
        box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
      }

      // 在 phone-input-group 中，CountryCode 使用固定宽度
      :deep(.country-code) {
        flex-shrink: 0;
        width: 100px; // PC 模式下固定宽度（只显示图标和编码，更窄）

        .country-code-selector {
          .selector-trigger {
            padding: 0 12px; // 在组合模式下使用较小的 padding
            border: none; // 移除内部边框
            border-radius: 0; // 移除圆角
            box-shadow: none; // 移除阴影
            justify-content: center; // 居中对齐

            &:hover {
              border-color: transparent; // 悬停时不显示边框
              background: #f5f5f5; // 悬停时改变背景色
            }

            .selected-country-info {
              gap: 6px;
              justify-content: center; // 居中对齐

              .country-flag-img {
                width: 20px;
                height: 20px;
              }

              // 隐藏国家名称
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

      // 国家代码包装器
      .country-code-wrapper {
        flex-shrink: 0;
        width: 100px; // PC 模式下固定宽度（只显示图标和编码）

        .mobile & {
          width: 80px; // 移动端稍窄一些
        }
      }

      // 分割线
      .divider {
        width: 1px;
        background: #e0e0e0;
        flex-shrink: 0;
      }

      // 手机号输入框
      .phone-input {
        flex: 1;
        min-width: 0;
        border: none; // 移除边框
        border-radius: 0; // 移除圆角
        padding: 0 16px; // 保持内边距

        &:focus {
          outline: none;
          box-shadow: none; // 移除焦点阴影
        }
      }

      // 移动端样式
      .mobile & {
        :deep(.country-code) {
          width: 80px; // 移动端稍窄一些
        }
      }
    }
  }

  .form-actions {
    margin-top: 32px;
    margin-bottom: 24px;

    :deep(.mbutton) {
      width: 100%;
      height: 48px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 500;
    }
  }

  .form-footer {
    text-align: center;
    font-size: 14px;
    color: #666;

    .link {
      color: #1890ff;
      text-decoration: none;
      margin-left: 4px;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

@media (min-width: 1024px) {
  .register-container {
    .register-card {
      max-width: 600px;
      padding: 48px;
    }
  }
}
</style>

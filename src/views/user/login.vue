<template>
  <div class="user-login">
    <TopNav v-if="isMobile" :title="'登录'" />

    <div class="login-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="login-card">
        <div class="login-header">
          <h2 class="title">账户登录</h2>
          <p class="subtitle">请输入您的账号和密码</p>
        </div>

        <form @submit.prevent="handleSubmit" class="login-form">
          <div class="form-group">
            <label class="form-label">手机号/邮箱 <span class="required">*</span></label>
            <input 
              v-model="loginFormData.username" 
              type="text" 
              class="form-input" 
              placeholder="请输入手机号或邮箱" 
              required 
            />
          </div>

          <div class="form-group">
            <label class="form-label">登录密码 <span class="required">*</span></label>
            <input 
              v-model="loginFormData.password" 
              type="password" 
              class="form-input" 
              placeholder="请输入密码" 
              required 
            />
          </div>

          <div class="form-actions">
            <Mbutton :value="'登录'" :loading="loading" :disabled="loading" type="primary" @submit="handleSubmit" />
          </div>

          <div class="form-footer">
            <span>还没有账户？</span>
            <span class="link" @click="goToRegister">立即注册</span>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { useResponsive, useUser } from '@/composables'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'

const router = useRouter()
const route = useRoute()
const { isMobile, isPc } = useResponsive()
const { login, loading, loginFormData } = useUser()

const goToRegister = () => {
  router.push('/user/register')
}

const handleSubmit = async () => {
  // 使用 composable 的 login 方法，自动处理 token 保存、用户信息获取和跳转
  // 不传参数时，自动使用内部的 loginFormData
  // 默认会自动获取用户信息，不需要设置 skipFetchUserInfo
  const redirect = (route.query.redirect as string) || '/index'
  await login(undefined, {
    redirect
  })
}
</script>

<style lang="scss" scoped>
.user-login {
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.login-container {
  padding: 20px;

  &.mobile {
    padding: 12px;
    padding-top: 60px; // 为固定导航预留空间（48px 导航高度 + 12px 间距）
  }

  &.pc {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: calc(100vh - 48px);
    padding: 40px 20px;
  }
}

.login-card {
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

.login-header {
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

.login-form {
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
    text-align: center;

    :deep(.mbutton) {
      width: 100%;
      height: 48px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 500;
    }
  }

  .form-footer {
    margin-top: 20px;
    text-align: center;
    font-size: 14px;
    color: #666;

    .link {
      color: #1890ff;
      cursor: pointer;
      margin-left: 8px;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

@media (min-width: 768px) {
  .login-container {
    .login-card {
      max-width: 600px;
      padding: 48px;
    }
  }
}
</style>


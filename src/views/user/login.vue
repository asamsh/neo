<template>
  <div class="user-login">
    <TopNav v-if="isMobile" :title="'登录'" />

    <div class="login-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="login-shell page-card">
        <div class="visual-panel">
          <div class="badge">登录</div>
          <h2>进入账户</h2>
          <p>使用手机号/邮箱登录查看账户与卡片信息。</p>
        </div>

        <div class="login-card">
          <div class="login-header">
            <h2 class="title">账户登录</h2>
            <p class="subtitle">输入你的凭据，或者直接体验演示模式</p>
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
              <Mbutton
                v-if="isDemoMode"
                class="demo-btn"
                :value="'一键进入演示'"
                type="hollow"
                :disabled="loading"
                @submit="handleDemo"
              />
            </div>

            <div class="form-footer">
              <span>还没有账户？</span>
              <span class="link" @click="goToRegister">立即注册</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useResponsive, useUser } from '@/composables'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'

const router = useRouter()
const route = useRoute()
const { isMobile, isPc } = useResponsive()
const { login, loading, loginFormData } = useUser()
const isDemoMode = computed(() => import.meta.env.VITE_DEMO_MODE === 'true')

const goToRegister = () => {
  router.push('/user/register')
}

const handleDemo = async () => {
  const redirect = (route.query.redirect as string) || '/index'
  await login(
    {
      username: loginFormData.value.username || 'demo@neo.bank',
      password: loginFormData.value.password || 'demopass'
    },
    { redirect }
  )
}

const handleSubmit = async () => {
  const redirect = (route.query.redirect as string) || '/index'
  await login(undefined, {
    redirect
  })
}

onMounted(() => {
  if (isDemoMode.value) {
    loginFormData.value.username = 'demo@neo.bank'
    loginFormData.value.password = 'demopass'
  }
})
</script>

<style lang="scss" scoped>
.user-login {
  min-height: 100vh;
}

.login-container {
  padding: 20px;

  &.mobile {
    padding: 12px;
    padding-top: 60px;
  }

  &.pc {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: calc(100vh - 48px);
    padding: 40px 20px;
  }
}

.login-shell {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 20px;
  align-items: stretch;
  width: 100%;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  overflow: hidden;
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
    font-size: 26px;
    font-weight: 800;
    color: #f5f7ff;
  }

  p {
    margin-top: 8px;
    color: #d7deef;
    line-height: 1.6;
  }
}

.login-card {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);

  .mobile & {
    padding: 24px 16px;
    border-radius: 12px;
  }
}

.login-header {
  text-align: center;
  margin-bottom: 28px;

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

.login-form {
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
  }

  .form-actions {
    margin-top: 20px;
    display: grid;
    gap: 12px;

    :deep(.mbutton) {
      width: 100%;
      height: 48px;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 600;
    }

    .demo-btn {
      :deep(span) { color: #d7deef; }
    }
  }

  .form-footer {
    margin-top: 16px;
    text-align: center;
    font-size: 14px;
    color: #9fb2d6;

    .link {
      color: #22d3ee;
      cursor: pointer;
      margin-left: 8px;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

@media (max-width: 768px) {
  .login-shell {
    grid-template-columns: 1fr;
  }
}
</style>


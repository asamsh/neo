<template>
  <div class="user-login">
    <TopNav v-if="isMobile" :title="'登录'" />

    <div class="login-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="login-shell page-card">
        <div class="visual-panel">
          <div class="visual-content">
            <div class="logo-mark">
              <img :src="neoLogo" alt="NEO BANK" class="logo-img" />
            </div>
            <div class="logo-subtitle">Digital Account Portal</div>
            <h2>进入账户</h2>
            <p>使用手机号/邮箱登录查看账户与卡片信息。</p>
          </div>
          <div class="glow-orb orb-1"></div>
          <div class="glow-orb orb-2"></div>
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
import neoLogo from '@/assets/img/neologo.png'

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
    padding: 10px;
    padding-top: 8px;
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
  gap: 10px;
  align-items: stretch;
  width: 100%;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  overflow: hidden;
}

.visual-panel {
  padding: 12px 12px 14px;
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.32), rgba(4, 7, 16, 0.9)),
              linear-gradient(120deg, rgba(249, 115, 22, 0.22), rgba(14, 165, 233, 0.05));
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background-size: 180% 180%;
  animation: auroraShift 12s ease-in-out infinite alternate;
  display: flex;
  align-items: center;
  justify-content: center;

  &::after {
    content: '';
    position: absolute;
    inset: -40%;
    background: conic-gradient(from 0deg, rgba(34, 211, 238, 0.22), rgba(249, 115, 22, 0.18), rgba(34, 211, 238, 0.22));
    mix-blend-mode: screen;
    opacity: 0.7;
    filter: blur(36px);
    animation: sweep 5s linear infinite;
    z-index: 0;
  }

  .visual-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    max-width: 520px;
  }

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
    margin-top: 4px;
    font-size: 22px;
    font-weight: 800;
    color: #f5f7ff;
    line-height: 1.2;
  }

  p {
    margin-top: 4px;
    color: #d7deef;
    line-height: 1.4;
  }

  .logo-mark {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-top: 0;

    .logo-img {
      height: 30px;
      width: auto;
      object-fit: contain;
      filter: drop-shadow(0 12px 28px rgba(0, 0, 0, 0.4));
    }
  }

  .logo-subtitle {
    margin-top: 2px;
    font-size: 11px;
    letter-spacing: 1.6px;
    color: #9fb2d6;
    text-transform: uppercase;
  }

  .brand-compact {
    margin-top: 12px;
    font-size: 18px;
    font-weight: 800;
    color: rgba(255, 255, 255, 0.85);
    letter-spacing: 2px;
  }

  .glow-orb {
    position: absolute;
    filter: blur(32px);
    opacity: 0.82;
    pointer-events: none;
    mix-blend-mode: screen;
    animation: floatPulse 7s ease-in-out infinite, shimmer 9s linear infinite;
  }

  .orb-1 {
    width: 220px;
    height: 220px;
    background: rgba(34, 211, 238, 0.4);
    top: -20px;
    right: -10px;
    animation-delay: 0s;
  }

  .orb-2 {
    width: 200px;
    height: 200px;
    background: rgba(249, 115, 22, 0.35);
    bottom: -30px;
    left: -4px;
    animation-delay: 1.5s;
  }

  .pc & {
    padding: 32px 32px 38px;
    border-radius: 18px;

    .visual-content { max-width: 540px; gap: 12px; }
    .logo-mark .logo-img { height: 44px; }
    .logo-subtitle { font-size: 13px; letter-spacing: 1.8px; }
    h2 { font-size: 30px; margin-top: 10px; }
    p { font-size: 15px; margin-top: 8px; line-height: 1.5; max-width: 520px; }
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
    padding: 18px 12px;
    border-radius: 12px;
  }
}

.login-header {
  text-align: center;
  margin-bottom: 24px;

  .title {
    font-size: 24px;
    font-weight: 700;
    color: #f5f7ff;
    margin-bottom: 6px;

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
    margin-bottom: 16px;

    .form-label {
      display: block;
      font-size: 14px;
      color: #d7deef;
      margin-bottom: 6px;
      font-weight: 500;

      .required {
        color: #ff4d4f;
      }
    }

    .form-input {
      width: 100%;
      height: 46px;
      padding: 0 14px;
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
    margin-top: 16px;
    display: grid;
    gap: 10px;

    :deep(.mbutton) {
      width: 100%;
      height: 46px;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 600;
    }

    .demo-btn {
      :deep(span) { color: #d7deef; }
    }
  }

  .form-footer {
    margin-top: 12px;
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

  .visual-panel {
    padding: 8px 10px 10px;
    margin-bottom: 8px;
    border-radius: 12px;
    min-height: auto;
    align-items: flex-start;
    justify-content: flex-start;
    .logo-mark { margin-top: 0;
      .logo-img { height: 26px; }
    }
    .logo-subtitle { letter-spacing: 1px; font-size: 10px; margin-top: 0; }
    h2 { margin-top: 4px; font-size: 18px; }
    p { margin-top: 2px; font-size: 12px; line-height: 1.3; }
    .glow-orb { display: block; filter: blur(18px); opacity: 0.9; }
  }

  .login-card {
    padding: 20px 14px;
  }

  .login-container.mobile {
    padding-top: 10px;
  }
}

@keyframes floatPulse {
  0% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.6; }
  50% { transform: translate3d(8px, -8px, 0) scale(1.05); opacity: 0.75; }
  100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.6; }
}

@keyframes shimmer {
  0% { filter: blur(36px) hue-rotate(0deg); }
  50% { filter: blur(32px) hue-rotate(10deg); }
  100% { filter: blur(36px) hue-rotate(0deg); }
}

@keyframes sweep {
  0% { transform: rotate(0deg) scale(1); opacity: 0.25; }
  50% { opacity: 0.6; }
  100% { transform: rotate(360deg) scale(1); opacity: 0.25; }
}

@keyframes auroraShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 80% 30%; }
  100% { background-position: 20% 80%; }
}
</style>

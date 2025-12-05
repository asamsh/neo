<template>
  <div class="home-page">
    <TopNav v-if="isMobile" :title="'首页'" :showLogo="true" :backShow="false" />
    
    <div class="page-content-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <section class="hero-card page-card">
        <div class="hero-header">
          <div class="eyebrow">账户概览</div>
          <h2 class="welcome-title">欢迎回来，{{ userInfo?.accountName || '用户' }}</h2>
          <p class="welcome-subtitle">查看账户号码、币种与状态的最新摘要。</p>
        </div>
        <div class="hero-meta">
          <div class="meta-pill">
            <span class="label">账户号</span>
            <span class="value">{{ userInfo?.accountNumber || '--' }}</span>
          </div>
          <div class="meta-pill">
            <span class="label">币种</span>
            <span class="value">{{ userInfo?.currency || 'USD' }}</span>
          </div>
          <div class="meta-pill status" :class="getStatusClass(userInfo?.state)">
            <span class="label">状态</span>
            <span class="value">{{ userInfo?.state || '待激活' }}</span>
          </div>
        </div>
      </section>

      <!-- 快捷功能 -->
      <section class="panel quick-actions page-card">
        <div class="section-title">快速动作为你预置</div>
        <div class="actions-grid">
          <div class="action-item" @click="goToAccount">
            <div class="action-icon account">
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <rect x="6" y="10" width="36" height="24" rx="7" ry="7" />
                <circle cx="16.5" cy="22" r="5" />
                <path d="M24.5 19h12" />
                <path d="M24.5 25h9" />
                <path d="M12 30c2.5-2.6 8-2.6 10.5 0" />
              </svg>
            </div>
            <div>
              <div class="action-label">账户信息</div>
              <div class="action-desc">身份、IBAN、别名一次掌握</div>
            </div>
          </div>
          <div class="action-item" @click="goToAccountBalance">
            <div class="action-icon balance">
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <ellipse cx="24" cy="15" rx="10.5" ry="4.5" />
                <path d="M13.5 20.5v6c0 2.7 4.7 4.9 10.5 4.9s10.5-2.2 10.5-4.9v-6" />
                <path d="M13.5 26.5v5.5c0 2.7 4.7 4.9 10.5 4.9s10.5-2.2 10.5-4.9v-5.5" />
                <path d="M24 10v4" />
              </svg>
            </div>
            <div>
              <div class="action-label">账户余额</div>
              <div class="action-desc">可用余额与状态实时刷新</div>
            </div>
          </div>
          <div class="action-item" @click="goToCards">
            <div class="action-icon cards">
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <rect x="12" y="12" width="26" height="18" rx="4" />
                <rect x="10" y="18" width="26" height="18" rx="4" />
                <path d="M14 22h10" />
                <path d="M14 27h6" />
                <path d="M30 28.5h4.5" />
              </svg>
            </div>
            <div>
              <div class="action-label">我的卡片</div>
              <div class="action-desc">管理实体/虚拟卡与充值</div>
            </div>
          </div>
          <div class="action-item" @click="goToTransactions">
            <div class="action-icon transactions">
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <path d="M30.5 11 36 16.5 30.5 22" />
                <path d="M12 16.5h24" />
                <path d="M17.5 37 12 31.5 17.5 26" />
                <path d="M36 31.5H12" />
                <circle cx="24" cy="24" r="17" />
              </svg>
            </div>
            <div>
              <div class="action-label">交易记录</div>
              <div class="action-desc">资金流向一目了然</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 账户概览 -->
      <section class="panel account-overview page-card" v-if="userInfo">
        <div class="section-title">账户概览</div>
        <div class="overview-grid">
          <div class="overview-item">
            <span class="overview-label">账户号码</span>
            <span class="overview-value">{{ userInfo.accountNumber || '-' }}</span>
          </div>
          <div class="overview-item">
            <span class="overview-label">币种</span>
            <span class="overview-value">{{ userInfo.currency || '-' }}</span>
          </div>
          <div class="overview-item">
            <span class="overview-label">UID</span>
            <span class="overview-value">{{ userInfo.uid || '-' }}</span>
          </div>
          <div class="overview-item">
            <span class="overview-label">账户状态</span>
            <span class="overview-value status" :class="getStatusClass(userInfo.state)">
              {{ userInfo.state || '-' }}
            </span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { useUserStore } from '@/store/modules/user'
import { useUser } from '@/composables/useUser'
import TopNav from '@/components/common/TopNav.vue'
import Micon from '@/components/common/Micon.vue'

const router = useRouter()
const { isMobile, isPc } = useResponsive()
const userStore = useUserStore()
const { fetchAndSaveUserInfo } = useUser()

const userInfo = computed(() => {
  return userStore.info as any
})

onMounted(() => {
  // 如果用户信息不存在，尝试获取
  if (!userInfo.value) {
    fetchAndSaveUserInfo()
  }
})

const getStatusClass = (status: string | null | undefined) => {
  if (!status) return ''
  const statusMap: Record<string, string> = {
    'ACTIVE': 'active',
    'BLOCKED': 'blocked',
    'CLOSED': 'closed'
  }
  return statusMap[status] || ''
}

const goToAccount = () => {
  router.push('/user/account')
}

const goToAccountBalance = () => {
  router.push('/user/account/balance')
}

const goToCards = () => {
  router.push('/cards')
}

const goToTransactions = () => {
  router.push('/user/account/transactions')
}
</script>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh;
}

.page-card {
  position: relative;
}

.hero-card {
  margin-bottom: 20px;
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.3), rgba(4, 7, 16, 0.6)),
              linear-gradient(120deg, rgba(249, 115, 22, 0.24), rgba(14, 165, 233, 0));
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.45);
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(80% 80% at 80% 20%, rgba(255, 255, 255, 0.08), transparent 40%);
    opacity: 0.8;
  }
}

.hero-header {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;

  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: #cfd6ea;
    font-size: 12px;
    letter-spacing: 0.3px;
    width: fit-content;
  }

  .welcome-title {
    font-size: 28px;
    font-weight: 800;
    color: #f8fbff;
    letter-spacing: 0.3px;
    margin: 0;
    line-height: 1.3;
  }

  .welcome-subtitle {
    color: #d7deef;
    font-size: 15px;
    max-width: 720px;
  }
}

.hero-meta {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.meta-pill {
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  flex-direction: column;
  gap: 6px;

  .label {
    color: #a9b8d8;
    font-size: 12px;
    letter-spacing: 0.2px;
  }

  .value {
    color: #f5f7ff;
    font-size: 15px;
    font-weight: 700;
    word-break: break-all;
  }

  &.status {
    border-color: rgba(34, 211, 238, 0.4);
    background: linear-gradient(135deg, rgba(34, 211, 238, 0.18), rgba(255, 255, 255, 0.03));
  }
}

.panel {
  position: relative;
  z-index: 1;
}

.quick-actions {
  margin-bottom: 20px;

  .actions-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 14px;
    margin-top: 12px;
  }

  .action-item {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 12px;
    align-items: center;
    padding: 16px;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.08);
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;

    &:before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 20% 20%, rgba(34, 211, 238, 0.12), transparent 35%);
      opacity: 0;
      transition: opacity 0.25s ease;
    }

    &:hover {
      transform: translateY(-2px);
      border-color: rgba(34, 211, 238, 0.35);
      box-shadow: 0 20px 30px rgba(0, 0, 0, 0.35);
      
      &:before {
        opacity: 1;
      }
    }

    &:active {
      opacity: 0.85;
    }
  }

  .action-icon {
    width: 58px;
    height: 58px;
    border-radius: 18px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #0ea5e9, #22d3ee);
    box-shadow: 0 12px 26px rgba(34, 211, 238, 0.25);
    position: relative;
    z-index: 1;

    svg {
      width: 30px;
      height: 30px;
    }

    svg * {
      stroke: #f8fbff;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
      fill: none;
    }

    :deep(i) {
      color: #f8fbff;
    }

    &.balance { background: linear-gradient(135deg, #f97316, #fb923c); box-shadow: 0 12px 26px rgba(249, 115, 22, 0.25); }
    &.cards { background: linear-gradient(135deg, #8b5cf6, #22d3ee); box-shadow: 0 12px 26px rgba(139, 92, 246, 0.25); }
    &.transactions { background: linear-gradient(135deg, #10b981, #22c55e); box-shadow: 0 12px 26px rgba(16, 185, 129, 0.25); }
  }

  .action-label {
    font-size: 15px;
    color: #f5f7ff;
    font-weight: 700;
    margin-bottom: 4px;
  }

  .action-desc {
    color: #9fb2d6;
    font-size: 13px;
  }
}

.account-overview {
  .overview-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 12px;
  }

  .overview-item {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    .overview-label {
      color: #9fb2d6;
      font-size: 13px;
      letter-spacing: 0.2px;
    }

    .overview-value {
      color: #f8fbff;
      font-size: 15px;
      font-weight: 700;
      word-break: break-all;
    }

    .status {
      padding: 4px 10px;
      border-radius: 12px;
      width: fit-content;
    }
  }
}

@media (max-width: 768px) {
  .hero-header .welcome-title { font-size: 24px; }
  .hero-meta { grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); }
}
</style>


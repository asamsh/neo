<template>
  <div class="home-page">
    <TopNav v-if="isMobile" :title="'首页'" :showLogo="true" :backShow="false" />
    
    <div class="page-content-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="welcome-card">
        <h2 class="welcome-title">欢迎回来</h2>
        <p class="welcome-subtitle" v-if="userInfo?.accountName">
          {{ userInfo.accountName }}
        </p>
      </div>

      <!-- 快捷功能 -->
      <div class="quick-actions">
        <div class="section-title">快捷功能</div>
        <div class="actions-grid">
          <div class="action-item" @click="goToAccount">
            <div class="action-icon account">
              <Micon type="iconzhanghu" :size="32" />
            </div>
            <span class="action-label">账户信息</span>
          </div>
          <div class="action-item" @click="goToAccountBalance">
            <div class="action-icon balance">
              <Micon type="iconyue" :size="32" />
            </div>
            <span class="action-label">账户余额</span>
          </div>
          <div class="action-item" @click="goToCards">
            <div class="action-icon cards">
              <Micon type="iconkapian1" :size="32" />
            </div>
            <span class="action-label">我的卡片</span>
          </div>
          <div class="action-item" @click="goToTransactions">
            <div class="action-icon transactions">
              <Micon type="iconjiaoyi" :size="32" />
            </div>
            <span class="action-label">交易记录</span>
          </div>
        </div>
      </div>

      <!-- 账户概览 -->
      <div class="account-overview" v-if="userInfo">
        <div class="section-title">账户概览</div>
        <div class="overview-card">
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
          <!-- <div class="overview-item">
            <span class="overview-label">账户状态</span>
            <span class="overview-value status" :class="getStatusClass(userInfo.state)">
              {{ userInfo.state || '-' }}
            </span>
          </div> -->
        </div>
      </div>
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

// 使用全局样式 .page-content-container，无需重复定义

.welcome-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 24px;
  color: #fff;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);

  .mobile & {
    padding: 24px;
    border-radius: 12px;
  }

  .welcome-title {
    font-size: 28px;
    font-weight: 600;
    margin: 0 0 8px 0;

    .mobile & {
      font-size: 24px;
    }
  }

  .welcome-subtitle {
    font-size: 16px;
    opacity: 0.9;
    margin: 0;

    .mobile & {
      font-size: 14px;
    }
  }
}

// 使用全局样式 .section-title，无需重复定义

.quick-actions {
  margin-bottom: 32px;

  .actions-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;

    .pc & {
      grid-template-columns: repeat(4, 1fr);
    }

    .action-item {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }

      &:active {
        opacity: 0.7;
      }

      .action-icon {
        width: 64px;
        height: 64px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 12px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

        :deep(i) {
          color: #fff;
        }

        &.account {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        &.balance {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }

        &.cards {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        }

        &.transactions {
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
        }
      }

      .action-label {
        font-size: 14px;
        color: #333;
        font-weight: 500;
      }
    }
  }
}

// 使用全局样式 .overview-card, .overview-item, .status，无需重复定义
</style>


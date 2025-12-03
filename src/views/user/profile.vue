<template>
  <div class="user-profile">
    <TopNav v-if="isMobile" :title="'个人中心'" :showLogo="true" :backShow="false" />
    
    <div class="page-content-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="profile-card">
        <div class="profile-header">
          <h2 class="title">个人中心</h2>
        </div>

        <div class="profile-content">
          <!-- 用户信息 -->
          <div class="info-section">
            <div class="section-title">账户信息</div>
            <div class="info-item" v-if="userInfo?.accountNumber">
              <span class="label">账户号码：</span>
              <span class="value">{{ userInfo.accountNumber }}</span>
            </div>
            <div class="info-item" v-if="userInfo?.accountName">
              <span class="label">账户名称：</span>
              <span class="value">{{ userInfo.accountName }}</span>
            </div>
            <div class="info-item" v-if="userInfo?.currency">
              <span class="label">币种：</span>
              <span class="value">{{ userInfo.currency }}</span>
            </div>
          </div>

          <!-- 功能菜单 -->
          <div class="menu-section">
            <div class="section-title">功能菜单</div>
            <div class="menu-list">
              <div class="menu-item" @click="goToKycStatus">
                <Micon type="iconyanzhengma" :size="24" />
                <span class="menu-label">KYC状态</span>
                <Micon type="iconyou" :size="16" />
              </div>
              <div class="menu-item" @click="goToAccountInfo">
                <Micon type="iconzhanghuxinxi1" :size="24" />
                <span class="menu-label">账户信息</span>
                <Micon type="iconyou" :size="16" />
              </div>
              <div class="menu-item" @click="goToAccountBalance">
                <Micon type="iconzichan" :size="24" />
                <span class="menu-label">账户余额</span>
                <Micon type="iconyou" :size="16" />
              </div>
              <div class="menu-item" @click="goToAccountTransactions">
                <Micon type="iconjiaoyi" :size="24" />
                <span class="menu-label">交易记录</span>
                <Micon type="iconyou" :size="16" />
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="action-section">
            <Mbutton
              :value="'退出登录'"
              type="danger"
              @submit="handleLogout"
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
import { useUserStore } from '@/store/modules/user'
import { useUser } from '@/composables/useUser'
import TopNav from '@/components/common/TopNav.vue'
import Micon from '@/components/common/Micon.vue'
import Mbutton from '@/components/common/Mbutton.vue'

const router = useRouter()
const { isMobile, isPc } = useResponsive()
const userStore = useUserStore()
const { logout, fetchAndSaveUserInfo } = useUser()

const loading = ref(false)

const userInfo = computed(() => {
  return userStore.info as any
})

onMounted(() => {
  // 如果用户信息不存在，尝试获取
  if (!userInfo.value) {
    fetchAndSaveUserInfo()
  }
})

const goToKycStatus = () => {
  router.push('/user/kyc/status')
}

const goToAccountInfo = () => {
  router.push('/user/account')
}

const goToAccountBalance = () => {
  router.push('/user/account/balance')
}

const goToAccountTransactions = () => {
  router.push('/user/account/transactions')
}

const handleLogout = () => {
  logout()
}
</script>

<style lang="scss" scoped>
.user-profile {
  min-height: 100vh;
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

// 使用全局样式 .page-content-container，无需重复定义

.profile-card {
  background: rgba(255, 255, 255, 0.04);
  border-radius: 20px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);

  .mobile & {
    padding: 24px 16px;
    border-radius: 12px;
  }
}

.profile-header {
  margin-bottom: 32px;

  .title {
    font-size: 24px;
    font-weight: 700;
    color: #f5f7ff;

    .mobile & {
      font-size: 20px;
    }
  }
}

.profile-content {
  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #f5f7ff;
    margin-bottom: 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .info-section {
    margin-bottom: 32px;

    .info-item {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);

      &:last-child {
        border-bottom: none;
      }

      .label {
        font-size: 14px;
        color: #9fb2d6;
        white-space: nowrap;
      }

      .value {
        font-size: 14px;
        color: #f5f7ff;
        font-weight: 600;
        text-align: right;
      }
    }
  }

  .menu-section {
    margin-bottom: 32px;

    .menu-list {
      .menu-item {
        display: flex;
        align-items: center;
        padding: 16px;
        background: rgba(255, 255, 255, 0.03);
        border-radius: 8px;
        margin-bottom: 12px;
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
          background: rgba(255, 255, 255, 0.06);
        }

        &:active {
          opacity: 0.7;
        }

        .menu-icon {
          margin-right: 12px;

          :deep(i) {
            color: #1890ff;
          }
        }

        .menu-label {
          flex: 1;
          font-size: 14px;
          color: #f5f7ff;
          margin-left: 12px;
        }

        :deep(i:last-child) {
          color: #9fb2d6;
        }
      }
    }
  }

  .action-section {
    margin-top: 32px;

    :deep(.mbutton) {
      width: 100%;
    }
  }
}
</style>


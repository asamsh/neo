<template>
  <div class="top-nav-bar" v-if="isPc" :style="{ left: leftOffset }">
    <div class="nav-left">
      <div class="logo">
        <img :src="logo" alt="Neo Bank" class="logo-img" />
        <span class="logo-text" v-if="!currentPageTitle">Neo Bank</span>
        <span class="page-title" v-else>{{ currentPageTitle }}</span>
      </div>
    </div>

    <div class="nav-center">
      <!-- 可以添加搜索框或其他功能 -->
    </div>

    <div class="nav-right">
      <div class="user-info" v-if="userStore.info">
        <span class="user-name">{{ getUserName() }}</span>
      </div>
      <div class="nav-actions">
        <div class="action-item" @click="handleLogout" title="退出登录">
          <Micon type="icontuichu" :size="20" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import logo from '@/assets/img/neologo.png'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { useUserStore } from '@/store/modules/user'
import { useUser } from '@/composables/useUser'
import Micon from '@/components/common/Micon.vue'

interface Props {
  sidebarCollapsed?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  sidebarCollapsed: false
})

const route = useRoute()
const router = useRouter()
const { isPc } = useResponsive()
const userStore = useUserStore()
const { logout } = useUser()

// 获取当前页面标题
const currentPageTitle = computed(() => {
  // 优先使用路由 meta 中的 title
  if (route.meta?.title) {
    return route.meta.title as string
  }
  // 如果没有，尝试使用路由名称
  if (route.name) {
    return String(route.name)
  }
  return ''
})

// 根据侧边栏折叠状态计算左侧偏移
const leftOffset = computed(() => {
  const offset = props.sidebarCollapsed ? 64 : 240
  return `${offset}px`
})

// 获取用户名
const getUserName = () => {
  const info = userStore.info as any
  if (info?.accountName) return info.accountName
  if (info?.accountNumber) return info.accountNumber
  return '用户'
}

// 处理退出登录
const handleLogout = () => {
  logout()
}
</script>

<style lang="scss" scoped>
.top-nav-bar {
  height: 72px;
  background: linear-gradient(120deg, rgba(10, 14, 28, 0.92), rgba(10, 14, 28, 0.82));
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  position: fixed;
  top: 0;
  right: 0;
  z-index: 99;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  transition: left 0.3s;
  backdrop-filter: blur(12px);

  .nav-left {
    .logo {
      display: flex;
      align-items: center;
      gap: 10px;

      .logo-img {
        height: 30px;
        width: auto;
        object-fit: contain;
        filter: drop-shadow(0 10px 24px rgba(0, 0, 0, 0.35));
      }

      .logo-text {
        font-size: 20px;
        font-weight: 700;
        color: #e7ecff;
        letter-spacing: 0.6px;
      }

      .page-title {
        font-size: 18px;
        font-weight: 600;
        color: #e7ecff;
      }
    }
  }

  .nav-center {
    flex: 1;
    display: flex;
    justify-content: center;
  }

  .nav-right {
    display: flex;
    align-items: center;
    gap: 16px;

    .user-info {
      .user-name {
        font-size: 14px;
        color: #cfd6ea;
        font-weight: 600;
      }
    }

    .nav-actions {
      display: flex;
      gap: 8px;

      .action-item {
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.3s;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.06);

        &:hover {
          background: rgba(255, 255, 255, 0.08);
          transform: translateY(-1px);
        }

        :deep(i) {
          color: #e7ecff;
        }
      }
    }
  }
}
</style>


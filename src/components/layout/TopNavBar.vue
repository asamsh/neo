<template>
  <div class="top-nav-bar" v-if="isPc" :style="{ left: leftOffset }">
    <div class="nav-left">
      <div class="logo">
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
  height: 64px;
  background: #fff;
  border-bottom: 1px solid #e5e5e5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: fixed;
  top: 0;
  right: 0;
  z-index: 99;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: left 0.3s;

  .nav-left {
    .logo {
      .logo-text {
        font-size: 20px;
        font-weight: 600;
        color: #1890ff;
      }

      .page-title {
        font-size: 18px;
        font-weight: 500;
        color: #333;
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
        color: #333;
        font-weight: 500;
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
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
          background: #f5f5f5;
        }

        :deep(i) {
          color: #666;
        }
      }
    }
  }
}
</style>


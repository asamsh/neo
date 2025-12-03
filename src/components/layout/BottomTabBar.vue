<template>
  <div class="bottom-tab-bar" v-if="isMobile">
    <div
      v-for="item in tabs"
      :key="item.path"
      class="tab-item"
      :class="{ active: isActive(item.path) }"
      @click="handleTabClick(item.path)"
    >
      <Micon :type="item.icon" :size="24" />
      <span class="tab-label">{{ item.label }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import Micon from '@/components/common/Micon.vue'

const route = useRoute()
const router = useRouter()
const { isMobile } = useResponsive()

interface TabItem {
  path: string
  label: string
  icon: string
  exact?: boolean // 是否精确匹配
}

const tabs: TabItem[] = [
  {
    path: '/index',
    label: '首页',
    icon: 'iconshouye',
    exact: true
  },
  {
    path: '/cards',
    label: '卡片',
    icon: 'iconline-105'
  },
  {
    path: '/user/profile',
    label: '我的',
    icon: 'iconwode'
  }
]

// 判断当前路由是否激活
const isActive = (path: string) => {
  const currentPath = route.path
  const tab = tabs.find(t => t.path === path)
  
  if (tab?.exact) {
    return currentPath === path
  }
  
  // 对于"我的"标签，需要匹配个人中心相关的所有路径
  if (path === '/user/profile') {
    return currentPath === '/user/profile' || 
           currentPath.startsWith('/user/account') || 
           currentPath.startsWith('/user/kyc')
  }
  
  // 非精确匹配：检查路径是否以该路径开头
  return currentPath.startsWith(path)
}

// 处理 Tab 点击
const handleTabClick = (path: string) => {
  if (route.path !== path) {
    router.push(path)
  }
}
</script>

<style lang="scss" scoped>
.bottom-tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 56px;
  background: #fff;
  border-top: 1px solid #e5e5e5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  z-index: 1000;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
  padding-bottom: env(safe-area-inset-bottom); // 适配 iPhone X 等底部安全区域

  .tab-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s;
    padding: 4px 0;

    .tab-label {
      font-size: 12px;
      margin-top: 4px;
      color: #666;
      transition: color 0.3s;
    }

    :deep(i) {
      color: #666;
      transition: color 0.3s;
    }

    &.active {
      .tab-label {
        color: #1890ff;
        font-weight: 500;
      }

      :deep(i) {
        color: #1890ff;
      }
    }

    &:active {
      opacity: 0.7;
    }
  }
}
</style>


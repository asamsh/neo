<template>
  <div class="sidebar" v-if="isPc" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <div class="logo">
       <img :src="logo" alt="Neo Bank" class="logo-img">
       <span class="logo-text">Neo Bank</span>
      </div>
      <div class="collapse-btn" @click="toggleCollapse">
        <Micon :rotate="isCollapsed ? 180 : 0" type="iconfanhui1" :size="20" />
      </div>
    </div>

    <div class="sidebar-menu">
      <div
        v-for="group in menuGroups"
        :key="group.key"
        class="menu-group"
      >
        <div class="menu-group-title">
          {{ group.title }}
        </div>
        <template v-for="item in group.items" :key="item.path">
          <div
            class="menu-item"
            :class="{ active: isActive(item.path, !!item.children), 'has-children': item.children }"
            @click="handleMenuClick(item)"
          >
            <Micon :type="item.icon" :size="20" class="menu-icon" />
            <span class="menu-label">{{ item.label }}</span>
            <Micon
              v-if="item.children"
              :rotate="item.expanded ? 90 : 0"
              type="iconjinru"
              :size="16"
              class="menu-arrow"
            />
          </div>
          
          <!-- 子菜单 -->
          <div
            v-if="item.children && item.expanded"
            :key="`${item.path}-children`"
            class="submenu"
          >
            <div
              v-for="child in item.children"
              :key="child.path"
              class="submenu-item"
              :class="{ active: isActive(child.path, false) }"
              @click.stop="handleMenuClick(child)"
            >
              <span class="submenu-label">{{ child.label }}</span>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import logo from '@/assets/img/neologo.png'
import { ref, computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import Micon from '@/components/common/Micon.vue'

const route = useRoute()
const router = useRouter()
const { isPc } = useResponsive()

const isCollapsed = ref(false)

// 不再需要 currentPageTitle，侧边栏始终显示 logo

interface MenuItem {
  path: string
  label: string
  icon: string
  children?: MenuItem[]
  expanded?: boolean
}

interface MenuGroup {
  key: string
  title: string
  items: MenuItem[]
}

const menuGroups = reactive<MenuGroup[]>([
  {
    key: 'main',
    title: '主要功能',
    items: [
      {
        path: '/index',
        label: '首页',
        icon: 'iconshouye',
        expanded: false
      }
    ]
  },
  {
    key: 'cards',
    title: '卡片管理',
    items: [
      {
        path: '/cards',
        label: '卡片列表',
        icon: 'iconline-105',
        expanded: false,
        children: [
          {
            path: '/cards',
            label: '卡片列表',
            icon: 'iconkapian'
          },
          {
            path: '/cards/order/virtual',
            label: '订购虚拟卡',
            icon: 'icondinggou'
          },
          // {
          //   path: '/cards/refill',
          //   label: '卡片充值',
          //   icon: 'iconchongzhi'
          // }
        ]
      }
    ]
  },
  {
    key: 'user',
    title: '个人中心',
    items: [
      {
        path: '/user/profile',
        label: '个人中心',
        icon: 'iconwode',
        expanded: false,
        children: [
          {
            path: '/user/profile',
            label: '个人中心',
            icon: 'iconwode'
          },
          {
            path: '/user/account',
            label: '账户信息',
            icon: 'iconzhanghu'
          },
          {
            path: '/user/account/balance',
            label: '账户余额',
            icon: 'iconyue'
          },
          {
            path: '/user/account/transactions',
            label: '交易记录',
            icon: 'iconjiaoyi'
          },
          {
            path: '/user/kyc/status',
            label: 'KYC状态',
            icon: 'iconrenzheng'
          }
        ]
      }
    ]
  }
])

// 判断菜单项是否激活（只激活最精确匹配的菜单项）
const isActive = (path: string, isParent: boolean = false) => {
  const currentPath = route.path
  
  // 精确匹配首页
  if (path === '/index') {
    return currentPath === path
  }
  
  // 如果是父菜单项，永远不激活（只激活子菜单项）
  if (isParent) {
    return false
  }
  
  // 子菜单项：精确匹配或当前路径以子菜单路径开头
  // 但需要确保这是最精确的匹配（避免多个子菜单同时激活）
  if (currentPath === path) {
    return true
  }
  
  // 对于路径匹配，需要检查是否有更精确的子菜单项
  if (currentPath.startsWith(path + '/')) {
    // 查找是否有其他子菜单项更精确匹配
    for (const group of menuGroups) {
      for (const item of group.items) {
        if (item.children) {
          // 检查是否有其他子菜单项更精确匹配
          const hasMoreSpecific = item.children.some(child => {
            if (child.path === path) return false // 跳过自己
            if (child.path === '/index') return false
            // 如果其他子菜单项更精确匹配（路径更长），当前项不激活
            if (currentPath === child.path) return true
            if (currentPath.startsWith(child.path + '/') && child.path.length > path.length) {
              return true
            }
            return false
          })
          if (hasMoreSpecific) {
            return false
          }
        }
      }
    }
    return true
  }
  
  return false
}

// 处理菜单点击
const handleMenuClick = (item: MenuItem) => {
  // 如果有子菜单，切换展开状态
  if (item.children && item.children.length > 0) {
    // 查找对应的菜单项并切换展开状态
    for (const group of menuGroups) {
      const menuItem = group.items.find(i => i.path === item.path)
      if (menuItem) {
        menuItem.expanded = !menuItem.expanded
        break
      }
    }
    // 如果已折叠，点击父菜单也跳转
    if (isCollapsed.value && item.path) {
      router.push(item.path)
    }
  } else if (item.path) {
    router.push(item.path)
  }
}

// 定义事件
const emit = defineEmits<{
  collapseChange: [collapsed: boolean]
}>()

// 切换侧边栏折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
  emit('collapseChange', isCollapsed.value)
}

// 监听折叠状态变化并通知父组件
watch(isCollapsed, (newValue) => {
  emit('collapseChange', newValue)
}, { immediate: true })

// 暴露折叠状态给父组件
defineExpose({
  isCollapsed
})

// 根据当前路由自动展开对应的父菜单
const autoExpandMenu = () => {
  const currentPath = route.path
  for (const group of menuGroups) {
    for (const item of group.items) {
      if (item.children) {
        // 检查是否有子菜单项匹配当前路径
        const hasActiveChild = item.children.some(child => {
          if (child.path === '/index') {
            return currentPath === child.path
          }
          return currentPath === child.path || currentPath.startsWith(child.path + '/')
        })
        // 如果有匹配的子菜单，展开父菜单
        if (hasActiveChild) {
          item.expanded = true
        }
      }
    }
  }
}

// 监听路由变化，自动展开菜单（在 menuGroups 定义之后）
watch(() => route.path, () => {
  autoExpandMenu()
}, { immediate: true })
</script>

<style lang="scss" scoped>
.sidebar {
  width: 240px;
  height: 100vh;
  background: radial-gradient(120% 120% at 20% 10%, rgba(34, 211, 238, 0.12), transparent 40%),
              linear-gradient(180deg, rgba(10, 14, 28, 0.9), rgba(7, 10, 20, 0.94));
  backdrop-filter: blur(14px);
  border-right: 1px solid var(--neo-line);
  display: flex;
  flex-direction: column;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: fixed;
  left: 0;
  top: 0;
  z-index: 100;
  overflow: hidden;
  box-shadow: 8px 0 32px rgba(0, 0, 0, 0.35);

  &.collapsed {
    width: 64px;

    .sidebar-menu {
      overflow: hidden;
    }

    .sidebar-header {
      padding: 0 8px;
      justify-content: center;
      
      .logo {
        justify-content: center;
        flex: 0;
        
        .logo-text {
          opacity: 0;
          width: 0;
          margin-left: 0;
          overflow: hidden;
        }
        
        img {
          width: 40px;
          height: 40px;
          transform: scale(1);
        }
      }
      
      .collapse-btn {
        position: absolute;
        right: 8px;
      }
    }

    .menu-label,
    .menu-group-title,
    .submenu {
      display: none;
    }

    .menu-item {
      justify-content: center;
      padding: 12px;
      
      .menu-icon {
        margin-right: 0;
      }
    }
  }

  .sidebar-header {
    height: 72px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    position: relative;

    .logo {
      flex: 1;
      display: flex;
      overflow: hidden;
      align-items: center;
      
      img {
        width: 42px;
        height: 42px;
        object-fit: contain;
        flex-shrink: 0;
        filter: drop-shadow(0 10px 24px rgba(0, 0, 0, 0.35));
        transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                    height 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                    transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }
      
      .logo-text {
        font-size: 18px;
        font-weight: 700;
        color: #e7ecff;
        white-space: nowrap;
        margin-left: 12px;
        opacity: 1;
        width: auto;
        letter-spacing: 0.2px;
        transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                    width 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                    margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }
    }

    .logo-collapsed {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;

      .logo-text-collapsed {
        font-size: 16px;
        font-weight: 600;
        color: #1890ff;
      }
    }

    .collapse-btn {
      cursor: pointer;
      padding: 8px;
      border-radius: 4px;
      transition: background 0.3s, transform 0.2s;
      background: rgba(255, 255, 255, 0.04);

      &:hover {
        background: rgba(255, 255, 255, 0.08);
        transform: translateX(2px);
      }

      :deep(i) {
        color: #e7ecff;
      }
    }
  }

  .sidebar-menu {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 0;
    // 优化滚动条样式，使其更细且延迟显示
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.15) transparent;
    
    // 延迟显示滚动条，避免展开瞬间出现
    &::-webkit-scrollbar {
      width: 6px;
      opacity: 0;
      transition: opacity 0.3s ease-in-out;
    }
    
    &:hover::-webkit-scrollbar {
      opacity: 1;
    }
    
    &::-webkit-scrollbar-track {
      background: transparent;
    }
    
    &::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.12);
      border-radius: 3px;
      transition: background 0.2s ease;
      
      &:hover {
        background: rgba(255, 255, 255, 0.2);
      }
    }

    .menu-group {
      margin-bottom: 24px;

    .menu-group-title {
      padding: 0 16px 8px;
      font-size: 12px;
      color: var(--neo-muted);
      font-weight: 500;
      text-transform: uppercase;
      white-space: nowrap;
      overflow: hidden;
      opacity: 1;
      visibility: visible;
      width: auto;
      transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                  visibility 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                  width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

      .menu-item {
        display: flex;
        align-items: center;
        padding: 12px 16px;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;

        .menu-icon {
          flex-shrink: 0;

          :deep(i) {
            color: #c9d4ef;
            text-shadow: 0 8px 16px rgba(0, 0, 0, 0.35);
          }
        }

        .menu-label {
          margin-left: 12px;
          flex: 1;
          font-size: 14px;
          color: #e7ecff;
          white-space: nowrap;
          overflow: hidden;
          opacity: 1;
          visibility: visible;
          width: auto;
          transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                      visibility 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                      width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .menu-arrow {
          flex-shrink: 0;
          margin-left: 8px;
          opacity: 1;
          visibility: visible;
          transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                      visibility 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                      transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);

          :deep(i) {
            color: #999;
            transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
        }

        &:hover {
          background: rgba(255, 255, 255, 0.06);
          box-shadow: inset 2px 0 0 #22d3ee;
        }

        &.active {
          background: linear-gradient(90deg, rgba(14, 165, 233, 0.24), rgba(14, 165, 233, 0));
          border-right: 3px solid #22d3ee;

          .menu-icon :deep(i),
          .menu-label {
            color: #22d3ee;
          }
        }
      }

      .submenu {
        background: rgba(255, 255, 255, 0.03);
        padding: 8px 0;
        transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1), 
                    visibility 0.25s cubic-bezier(0.4, 0, 0.2, 1),
                    width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        overflow: hidden;

        .submenu-item {
          padding: 8px 16px 8px 48px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

          .submenu-label {
            font-size: 13px;
            color: #c9d4ef;
          }

          &:hover {
            background: rgba(255, 255, 255, 0.05);

            .submenu-label {
              color: #22d3ee;
            }
          }

          &.active {
            background: rgba(34, 211, 238, 0.14);

            .submenu-label {
              color: #22d3ee;
              font-weight: 500;
            }
          }
        }
      }
    }
  }
}
</style>


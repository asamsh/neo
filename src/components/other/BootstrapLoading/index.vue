<template>
  <div v-if="visible" id="bootstrap-loading" class="loading-overlay">
    <div class="loading-container">
      <!-- 加载图标 - 始终显示 -->
      <div class="loading-spinner"></div>
      <!-- 文字提示 - 可单独控制 -->
      <template v-if="showText">
        <div class="loading-text">{{ message }}</div>
      <div class="loading-subtitle">{{ subtitle }}</div>
      </template>
      <!-- 进度条 - 可单独控制 -->
      <div class="loading-progress" v-if="showProgress">
        <div class="loading-progress-bar" :style="{ width: progress + '%' }"></div>
      </div>
      <!-- 详细信息 - 可单独控制 -->
      <div class="loading-details" v-if="showDetails">
        <div class="loading-detail-item">
          <span class="detail-label">启动耗时:</span>
          <span class="detail-value">{{ duration }}ms</span>
        </div>
        <div class="loading-detail-item">
          <span class="detail-label">当前步骤:</span>
          <span class="detail-value">{{ currentStep }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

interface Props {
  visible?: boolean
  message?: string
  subtitle?: string
  progress?: number
  showText?: boolean
  showProgress?: boolean
  showDetails?: boolean
  currentStep?: string
  startTime?: number
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  message: '正在初始化应用...',
  subtitle: '请耐心等待...',
  progress: 0,
  showText: false,
  showProgress: false,
  showDetails: false,
  currentStep: '准备中',
  startTime: 0
})

const emit = defineEmits<{
  close: []
  retry: []
}>()

// 计算启动耗时
const duration = computed(() => {
  return props.startTime ? Date.now() - props.startTime : 0
})

// 暴露方法给父组件
defineExpose({
  show: () => {
    // 可以通过 ref 调用
  },
  hide: () => {
    // 可以通过 ref 调用
  },
  updateProgress: (progress: number) => {
    // 可以通过 ref 调用
  },
  updateMessage: (message: string) => {
    // 可以通过 ref 调用
  }
})
</script>

<style scoped>
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(90% 90% at 20% 20%, rgba(34, 211, 238, 0.12), transparent 40%),
              radial-gradient(70% 90% at 80% 0%, rgba(249, 115, 22, 0.12), transparent 38%),
              #040710;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  font-family: 'Futura', 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.loading-container {
  text-align: center;
  color: #e7ecff;
  max-width: 400px;
  padding: 24px;
}

.loading-spinner {
  width: 60px;
  height: 60px;
  border: 4px solid rgba(255, 255, 255, 0.08);
  border-top: 4px solid #22d3ee;
  border-right: 4px solid #f97316;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.35);
}

.loading-text {
  font-size: 18px;
  color: #e7ecff;
  margin-bottom: 10px;
  font-weight: 500;
  line-height: 1.4;
}

.loading-subtitle {
  font-size: 14px;
  color: #9fb2d6;
  margin-bottom: 20px;
}

.loading-progress {
  width: 100%;
  height: 4px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 2px;
  margin: 20px auto;
  overflow: hidden;
}

.loading-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #22d3ee, #f97316);
  transition: width 0.3s ease;
  border-radius: 2px;
}

.loading-details {
  background: rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  padding: 15px;
  margin-top: 20px;
  font-size: 12px;
}

.loading-detail-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.loading-detail-item:last-child {
  margin-bottom: 0;
}

.detail-label {
  color: #8ea2c9;
}

.detail-value {
  color: #22d3ee;
  font-weight: 500;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 480px) {
  .loading-container {
    padding: 15px;
  }
  
  .loading-spinner {
    width: 50px;
    height: 50px;
  }
  
  .loading-text {
    font-size: 16px;
  }
  
  .loading-subtitle {
    font-size: 13px;
  }
}
</style>

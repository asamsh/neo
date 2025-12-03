<template>
  <div v-if="visible" class="approval-modal">
    <div class="modal-overlay" @click="handleClose"></div>
    <div class="modal-content">
      <div class="modal-icon">
        <div class="icon-wrapper" :class="{ spinning: status === 'pending' }">
          <Micon v-if="status === 'pending'" type="iconjiazai--xian" :size="32" class="loading-icon" />
          <Micon v-else-if="status === 'success'" type="iconqujinggou-yizhongqian" :size="32" class="success-icon" />
          <Micon v-else-if="status === 'error'" type="iconguanbi" :size="20" color="#ff5252" />
        </div>
      </div>

      <div class="modal-text">
        <p class="modal-title">{{ title }}</p>
        <p v-if="message" class="modal-message">{{ message }}</p>
      </div>
      <button v-if="status === 'success' || status === 'error'" @click="handleClose" class="close-btn">
        确定
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">

interface Props {
  visible?: boolean
  status?: 'pending' | 'success' | 'error'
  tokenName?: string
  message?: string
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  status: 'pending',
  tokenName: 'Token',
  message: ''
})

const emit = defineEmits(['close'])

const title = computed(() => {
  if (props.status === 'pending') {
    return `正在请求授权 ${props.tokenName}...`
  } else if (props.status === 'success') {
    return '授权成功'
  } else if (props.status === 'error') {
    return '授权失败'
  }
  return ''
})

const handleClose = () => {
  if (props.status !== 'pending') {
    emit('close')
  }
}
</script>

<style lang="scss" scoped>
.approval-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 99999999 !important;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: 1;
}

.modal-content {
  position: relative;
  background: white;
  border-radius: 16px;
  padding: 32px 24px;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  animation: modalSlideIn 0.3s ease;
  z-index: 2;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-icon {
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;

  .icon-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: rgba(33, 150, 243, 0.1);

    &.spinning {
      animation: spin 1s linear infinite;
    }
  }

  .loading-icon {
    color: #2196F3;
  }

  .success-icon {
    color: #4CAF50;
  }

  .error-icon {
    font-size: 32px;
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.modal-text {
  text-align: center;

  .modal-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0;
    margin-bottom: 8px;
  }

  .modal-message {
    font-size: 14px;
    color: #666;
    margin: 0;
    line-height: 1.5;
  }
}

.close-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(33, 150, 243, 0.4);
  }

  &:active {
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .modal-content {
    padding: 24px 20px;
    max-width: 340px;
  }

  .modal-icon {
    width: 56px;
    height: 56px;
  }

  .modal-text {
    .modal-title {
      font-size: 15px;
    }

    .modal-message {
      font-size: 13px;
    }
  }
}
</style>

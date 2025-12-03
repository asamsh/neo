<template>
  <Transition name="fade">
    <div class="confirm-box" v-if="showMessage" @click.self="cancel">
      <div class="confirm">
        <div v-if="confirmObj.title" class="title">
          {{ confirmObj.title }}
        </div>
        <div class="content">
          {{ confirmObj.content }}
        </div>
        <div v-if="confirmObj.description" class="description">
          {{ confirmObj.description }}
        </div>
        <div class="confirm-btn">
          <div class="btn cancel-btn" @click="cancel" v-if="confirmObj.cancelText">
            {{ confirmObj.cancelText }}
          </div>
          <div
            class="btn primary-btn"
            :class="{ 'has-cancel': confirmObj.cancelText, 'block-btn': !confirmObj.cancelText }"
            @click="sure"
          >
            {{ confirmObj.confirmText || '确定' }}
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script>
export default {
  name: "messageBox"
}
</script>

<script setup >
import { ref, onMounted } from 'vue'

// 接收props（可选，用于兼容旧版本）
const props = defineProps({
  myProvide: {
    type: Function,
    required: false,
    default: () => {}
  },
})
const showMessage = ref(false)  // 控制弹窗显示/隐藏
const confirmObj = ref({})  // 弹窗内容接收对象
let callback = () => {} // 存储resolve

const show = (obj) => {
  confirmObj.value = obj
  showMessage.value = true
  return new Promise((resolve) => {
    callback = resolve
  })
}

const showConfirm = (obj) => {
  return show(obj)
}

const cancel = () => {
  showMessage.value = false
  // 调用传入的 onCancel 回调（这会触发 plugin.ts 中的 resolve(false)）
  if (confirmObj.value?.onCancel) {
    confirmObj.value.onCancel()
  }
  confirmObj.value = {}
  callback = () => {} // 重置 callback
}

const sure = () => {
  showMessage.value = false
  // 调用传入的 onConfirm 回调（这会触发 plugin.ts 中的 resolve(true)）
  if (confirmObj.value?.onConfirm) {
    confirmObj.value.onConfirm()
  }
  confirmObj.value = {}
  callback = () => {} // 重置 callback
}

// 暴露方法供外部调用
defineExpose({
  show,
  showConfirm
})

onMounted(() => {
  // 兼容旧版本的 myProvide 方式（如果存在）
  if (props.myProvide && typeof props.myProvide === 'function') {
    try {
      props.myProvide('$confirm', showConfirm)  // confirm前加$标记全局变量
    } catch (error) {
      console.warn('myProvide 调用失败:', error)
    }
  }
})

</script>

<style lang="scss">
.pop-mask-overflow {
  overflow: hidden;
}

.confirm-box {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10000000;
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(2px);
  
  .confirm {
    width: 90%;
    max-width: 420px;
    padding: 24px;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .title {
    font-size: 18px;
    font-weight: 600;
    color: #333;
    margin-bottom: 16px;
    line-height: 1.5;
  }
  
  .content {
    font-size: 15px;
    line-height: 1.6;
    color: #666;
    margin-bottom: 8px;
  }
  
  .description {
    margin-top: 8px;
    font-size: 13px;
    font-weight: 400;
    color: #999;
    line-height: 1.5;
  }
  
  .confirm-btn {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid #f0f0f0;
    
    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 36px;
      padding: 0 20px;
      font-size: 14px;
      font-weight: 500;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s ease;
      min-width: 80px;
      
      &.cancel-btn {
        color: #666;
        background: #f5f5f5;
        border: 1px solid #e0e0e0;
        
        &:hover {
          background: #e8e8e8;
          border-color: #d0d0d0;
        }
        
        &:active {
          background: #e0e0e0;
        }
      }
      
      &.primary-btn {
        background: #1890ff;
        color: #fff;
        border: 1px solid #1890ff;
        
        &:hover {
          background: #40a9ff;
          border-color: #40a9ff;
        }
        
        &:active {
          background: #096dd9;
          border-color: #096dd9;
        }
        
        &.has-cancel {
          margin-left: 0;
        }
      }
      
      &.block-btn {
        width: 100%;
      }
    }
  }
}

// 动画效果
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

// PC端优化
@media (min-width: 769px) {
  .confirm-box {
    .confirm {
      padding: 28px;
    }
    
    .title {
      font-size: 20px;
      margin-bottom: 20px;
    }
    
    .content {
      font-size: 16px;
      margin-bottom: 12px;
    }
    
    .confirm-btn {
      margin-top: 28px;
      padding-top: 24px;
      
      .btn {
        height: 40px;
        padding: 0 24px;
        font-size: 15px;
        min-width: 100px;
      }
    }
  }
}
</style>
<template>
  <!-- 余额弹框 -->
  <Teleport to="body">
    <Transition :name="isMobile ? 'bottom-sheet' : 'modal'">
      <div v-if="modelValue" class="balance-modal-overlay" :class="{ 'pc-overlay': isPc }" @click="handleClose">
        <div class="balance-modal-container" :class="{ 'pc-container': isPc }" @click.stop>
          <!-- 标题栏 -->
          <div class="balance-modal-header">
            <h3 class="balance-modal-title">卡片余额</h3>
            <button class="close-btn" @click="handleClose">
              <Micon type="iconguanbi" :size="20" />
            </button>
          </div>

          <!-- 内容区域 -->
          <div class="balance-modal-content">
            <div v-if="loading" class="balance-loading">
              <div class="loading-text">加载中...</div>
            </div>

            <div v-else-if="balanceData" class="balance-info">
              <div class="balance-main">
                <div class="balance-amount">
                  <div class="amount-label">可用余额</div>
                  <div class="amount-value">
                    {{ formatAmount(balanceData.availableBalance || balanceData.currentBalance?.amount) }}
                  </div>
                  <div class="amount-currency">
                    {{ balanceData.currentBalance?.currencyCode || balanceData.currentBalance?.currency || 'USD' }}
                  </div>
                </div>

                <div class="balance-details">
                  <div class="detail-card">
                    <div class="detail-label">当前余额</div>
                    <div class="detail-value">
                      {{ formatAmount(balanceData.currentBalance?.amount) || '-' }}
                    </div>
                  </div>
                  <div class="detail-card" v-if="balanceData.accountState">
                    <div class="detail-label">账户状态</div>
                    <div class="detail-value status">
                      {{ balanceData.accountState }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="balance-error">
              <div class="error-text">获取余额失败，请重试</div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useResponsive } from '@/composables'
import { Balance } from '@/api'
import { useMessage } from '@/plugins/message'
import Micon from '@/components/common/Micon.vue'

interface Props {
  modelValue: boolean
  cardUuid: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)
const balanceData = ref<any>(null)

// 格式化金额
const formatAmount = (amount: string | number | null | undefined) => {
  if (amount === null || amount === undefined || amount === '') return '0.00'
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount
  if (isNaN(numAmount)) return '0.00'
  return numAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// 加载余额数据
const loadBalance = async () => {
  if (!props.cardUuid) return

  loading.value = true
  balanceData.value = null
  
  try {
    const res = await Balance({ uuid: props.cardUuid })
    if (res?.success && res?.data) {
      balanceData.value = res.data
    } else {
      message.error(res?.msg || res?.message || '获取余额失败')
    }
  } catch (error: any) {
    console.error('加载余额失败:', error)
    message.error(error.message || '获取余额失败')
  } finally {
    loading.value = false
  }
}

// 关闭弹框
const handleClose = () => {
  emit('update:modelValue', false)
}

// 监听 ESC 键关闭弹框
const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.modelValue) {
    handleClose()
  }
}

// 监听 modelValue 变化，打开时加载数据
watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    // 锁定 body 滚动
    document.body.style.overflow = 'hidden'
    // 加载余额数据
    loadBalance()
  } else {
    // 恢复 body 滚动
    document.body.style.overflow = ''
    // 清空数据
    balanceData.value = null
  }
})

onMounted(() => {
  document.addEventListener('keydown', handleEscape)
  if (props.modelValue) {
    document.body.style.overflow = 'hidden'
    loadBalance()
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleEscape)
  // 确保恢复 body 滚动
  document.body.style.overflow = ''
})
</script>

<style lang="scss">
// 余额弹框全局样式（使用 Teleport 渲染到 body）
.balance-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  justify-content: center;

  // PC模式：居中显示
  &.pc-overlay {
    align-items: center;
  }
}

.balance-modal-container {
  width: 100%;
  max-width: 100%;
  background: #fff;
  border-radius: 20px 20px 0 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
  position: relative;
  max-height: 80vh;

  // PC模式：居中弹窗样式
  &.pc-container {
    width: 90%;
    max-width: 500px;
    max-height: 80vh;
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    height: auto;
    min-height: 300px;
  }

  .balance-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 16px;
    border-bottom: 1px solid #f0f0f0;
    flex-shrink: 0;

    .balance-modal-title {
      font-size: 18px;
      font-weight: 600;
      color: #333;
      margin: 0;
    }

    .close-btn {
      background: none;
      border: none;
      padding: 4px;
      cursor: pointer;
      color: #666;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.3s;

      &:hover {
        color: #333;
      }
    }
  }

  .balance-modal-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px 16px;

    .balance-loading,
    .balance-error {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      min-height: 200px;

      .loading-text,
      .error-text {
        font-size: 14px;
        color: #999;
      }

      .error-text {
        color: #ff4d4f;
      }
    }

    .balance-info {
      .balance-main {
        .balance-amount {
          text-align: center;
          padding: 32px 0;
          margin-bottom: 24px;

          .amount-label {
            font-size: 14px;
            color: #666;
            margin-bottom: 12px;
          }

          .amount-value {
            font-size: 36px;
            font-weight: 600;
            color: #333;
            margin-bottom: 8px;
            line-height: 1.2;
          }

          .amount-currency {
            font-size: 16px;
            color: #999;
          }
        }

        .balance-details {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 16px;

          .detail-card {
            background: #fafafa;
            border-radius: 8px;
            padding: 16px;
            text-align: center;

            .detail-label {
              font-size: 12px;
              color: #666;
              margin-bottom: 8px;
            }

            .detail-value {
              font-size: 18px;
              font-weight: 600;
              color: #333;
              word-break: break-word;

              &.status {
                font-size: 14px;
                font-weight: 500;
                padding: 4px 12px;
                border-radius: 12px;
                display: inline-block;
                background: #e6f7ff;
                color: #1890ff;
              }
            }
          }
        }
      }
    }
  }
}

// 移动端：底部弹出动画
.bottom-sheet-enter-active,
.bottom-sheet-leave-active {
  transition: opacity 0.3s ease;

  .balance-modal-container:not(.pc-container) {
    transition: transform 0.3s ease;
  }
}

.bottom-sheet-enter-from,
.bottom-sheet-leave-to {
  opacity: 0;

  .balance-modal-container:not(.pc-container) {
    transform: translateY(100%);
  }
}

// PC模式：居中弹窗动画
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;

  .balance-modal-container.pc-container {
    transition: transform 0.3s ease, opacity 0.3s ease;
  }
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;

  .balance-modal-container.pc-container {
    transform: scale(0.9);
    opacity: 0;
  }
}

// 移动端适配
@media (max-width: 768px) {
  .balance-modal-container {
    max-height: 85vh;
    border-radius: 16px 16px 0 0;
  }
}
</style>

<template>
  <!-- 卡片充值弹框 -->
  <Teleport to="body">
    <Transition :name="isMobile ? 'bottom-sheet' : 'modal'">
      <div v-if="modelValue" class="refill-modal-overlay" :class="{ 'pc-overlay': isPc }" @click="handleClose">
        <div class="refill-modal-container" :class="{ 'pc-container': isPc }" @click.stop>
          <!-- 标题栏 -->
          <div class="refill-modal-header">
            <h3 class="refill-modal-title">卡片充值</h3>
            <button class="close-btn" @click="handleClose">
              <Micon type="iconguanbi" :size="20" />
            </button>
          </div>

          <!-- 内容区域 -->
          <div class="refill-modal-content">
            <!-- 步骤1: 输入充值金额 -->
            <div v-if="step === 'input'" class="refill-step-input">
              <div class="form-section">
                <label class="form-label">充值金额</label>
                <div class="amount-input-wrapper">
                  <span class="currency-symbol">$</span>
                  <input
                    v-model.number="amount"
                    type="number"
                    class="amount-input"
                    placeholder="请输入充值金额"
                    :disabled="loading"
                    min="0"
                    step="0.01"
                    @input="validateAmount"
                  />
                </div>
                <div v-if="amountError" class="error-message">{{ amountError }}</div>
              </div>

              <div class="quick-amounts">
                <div class="quick-amount-label">快速选择</div>
                <div class="quick-amount-buttons">
                  <button
                    v-for="quickAmount in quickAmounts"
                    :key="quickAmount"
                    class="quick-amount-btn"
                    :class="{ active: amount === quickAmount }"
                    @click="selectQuickAmount(quickAmount)"
                  >
                    ${{ quickAmount }}
                  </button>
                </div>
              </div>

              <div class="form-actions">
                <Mbutton
                  :value="'取消'"
                  type="hollow"
                  size="medium"
                  @submit="handleClose"
                />
                <Mbutton
                  :value="'下一步'"
                  type="primary"
                  size="medium"
                  :disabled="!canProceed || loading"
                  :loading="loading"
                  @submit="handleNext"
                />
              </div>
            </div>

            <!-- 步骤2: 确认充值信息 -->
            <div v-if="step === 'confirm'" class="refill-step-confirm">
              <div v-if="loading" class="refill-loading">
                <div class="loading-text">加载中...</div>
              </div>

              <div v-else-if="refillData" class="refill-info">
                <div class="info-card">
                  <div class="info-item">
                    <span class="info-label">充值金额</span>
                    <span class="info-value highlight">
                      {{ formatAmount(refillData.paymentAmount?.amount) }}
                      {{ refillData.paymentAmount?.currencyCode || 'USD' }}
                    </span>
                  </div>
                  <div class="info-item" v-if="refillData.feeAmount">
                    <span class="info-label">手续费</span>
                    <span class="info-value">
                      {{ formatAmount(refillData.feeAmount?.amount) }}
                      {{ refillData.feeAmount?.currencyCode || 'USD' }}
                    </span>
                  </div>
                  <div class="info-item" v-if="refillData.rate">
                    <span class="info-label">汇率</span>
                    <span class="info-value">{{ refillData.rate }}</span>
                  </div>
                  <div class="info-item total">
                    <span class="info-label">总计</span>
                    <span class="info-value highlight">
                      {{ formatAmount(totalAmount) }}
                      {{ refillData.paymentAmount?.currencyCode || 'USD' }}
                    </span>
                  </div>
                </div>

                <div class="confirm-actions">
                  <Mbutton
                    :value="'返回'"
                    type="hollow"
                    size="medium"
                    @submit="handleBack"
                  />
                  <Mbutton
                    :value="'确认充值'"
                    type="primary"
                    size="medium"
                    :loading="confirmLoading"
                    :disabled="confirmLoading"
                    @submit="handleConfirm"
                  />
                </div>
              </div>

              <div v-else class="refill-error">
                <div class="error-text">获取充值信息失败，请重试</div>
              </div>
            </div>

            <!-- 步骤3: 充值成功 -->
            <div v-if="step === 'success'" class="refill-step-success">
              <div class="success-icon">✓</div>
              <div class="success-title">充值成功</div>
              <div class="success-message">您的充值已成功完成</div>
              <div class="success-actions">
                <Mbutton
                  :value="'完成'"
                  type="primary"
                  size="small"
                  @submit="handleComplete"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useResponsive } from '@/composables'
import { Refill, RefillConfirm } from '@/api'
import { useMessage } from '@/plugins/message'
import type { RefillData } from '@/types'
import Micon from '@/components/common/Micon.vue'
import Mbutton from '@/components/common/Mbutton.vue'

interface Props {
  modelValue: boolean
  cardUuid: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'success': [] // 充值成功事件
}>()

const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)
const confirmLoading = ref(false)
const step = ref<'input' | 'confirm' | 'success'>('input')
const amount = ref<number>(0)
const amountError = ref('')
const refillData = ref<RefillData | null>(null)
const paymentId = ref<number | null>(null)

// 快速选择金额
const quickAmounts = [10, 50, 100, 200, 500, 1000]

// 格式化金额
const formatAmount = (amount: number | null | undefined) => {
  if (amount === null || amount === undefined || amount === 0) return '0.00'
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// 验证金额
const validateAmount = () => {
  amountError.value = ''
  if (!amount.value || amount.value <= 0) {
    amountError.value = '请输入有效的充值金额'
    return false
  }
  if (amount.value < 0.01) {
    amountError.value = '充值金额不能少于 0.01'
    return false
  }
  return true
}

// 是否可以进行下一步
const canProceed = computed(() => {
  return amount.value > 0 && !amountError.value && validateAmount()
})

// 总金额（充值金额 + 手续费）
const totalAmount = computed(() => {
  if (!refillData.value) return 0
  const payment = refillData.value.paymentAmount?.amount || 0
  const fee = refillData.value.feeAmount?.amount || 0
  return payment + fee
})

// 选择快速金额
const selectQuickAmount = (quickAmount: number) => {
  amount.value = quickAmount
  validateAmount()
}

// 下一步 - 获取充值信息
const handleNext = async () => {
  if (!validateAmount()) return

  loading.value = true
  refillData.value = null

  try {
    const res = await Refill({
      uuid: props.cardUuid,
      amount: amount.value
    })

    if (res?.success && res?.data) {
      const data = res.data as any // res.data 是 DataRes<RefillData>，实际数据在 res.data 中
      refillData.value = data as RefillData
      paymentId.value = data?.id || null
      step.value = 'confirm'
    } else {
      message.error(res?.msg || res?.message || '获取充值信息失败')
    }
  } catch (error: any) {
    console.error('获取充值信息失败:', error)
    message.error(error?.message || '获取充值信息失败，请重试')
  } finally {
    loading.value = false
  }
}

// 返回上一步
const handleBack = () => {
  step.value = 'input'
  refillData.value = null
  paymentId.value = null
}

// 确认充值
const handleConfirm = async () => {
  if (!paymentId.value) {
    message.error('充值信息异常，请重试')
    return
  }

  confirmLoading.value = true

  try {
    const res = await RefillConfirm({
      paymentid: paymentId.value
    })

    if (res?.success) {
      step.value = 'success'
      emit('success')
    } else {
      message.error(res?.msg || res?.message || '充值失败')
    }
  } catch (error: any) {
    console.error('充值失败:', error)
    message.error(error?.message || '充值失败，请重试')
  } finally {
    confirmLoading.value = false
  }
}

// 完成
const handleComplete = () => {
  handleClose()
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

// 监听 modelValue 变化，重置状态
watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    // 锁定 body 滚动
    document.body.style.overflow = 'hidden'
    // 重置状态
    step.value = 'input'
    amount.value = 0
    amountError.value = ''
    refillData.value = null
    paymentId.value = null
    loading.value = false
    confirmLoading.value = false
    // 添加 ESC 键监听
    document.addEventListener('keydown', handleEscape)
  } else {
    // 恢复 body 滚动
    document.body.style.overflow = ''
    // 移除 ESC 键监听
    document.removeEventListener('keydown', handleEscape)
  }
})
</script>

<style scoped lang="scss">
.refill-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
  overflow: hidden;

  &.pc-overlay {
    align-items: center;
  }
}

.refill-modal-container {
  width: 100%;
  max-width: 500px;
  background: #fff;
  border-radius: 16px 16px 0 0;
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  overflow: hidden;

  &.pc-container {
    border-radius: 16px;
    max-height: 80vh;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  }

  .refill-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 16px;
    border-bottom: 1px solid #f0f0f0;
    flex-shrink: 0;

    .refill-modal-title {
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

  .refill-modal-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px 16px;
    min-height: 0;

    // 步骤1: 输入充值金额
    .refill-step-input {
      .form-section {
        margin-bottom: 24px;

        .form-label {
          display: block;
          font-size: 14px;
          color: #666;
          margin-bottom: 8px;
        }

        .amount-input-wrapper {
          display: flex;
          align-items: center;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 0 12px;
          background: #fff;
          transition: border-color 0.3s;

          &:focus-within {
            border-color: #1890ff;
          }

          .currency-symbol {
            font-size: 18px;
            font-weight: 600;
            color: #333;
            margin-right: 8px;
          }

          .amount-input {
            flex: 1;
            border: none;
            outline: none;
            padding: 16px 0;
            font-size: 24px;
            font-weight: 600;
            color: #333;
            background: transparent;

            &::placeholder {
              color: #ccc;
              font-size: 18px;
            }
          }
        }

        .error-message {
          margin-top: 8px;
          font-size: 12px;
          color: #ff4d4f;
        }
      }

      .quick-amounts {
        margin-bottom: 32px;

        .quick-amount-label {
          font-size: 14px;
          color: #666;
          margin-bottom: 12px;
        }

        .quick-amount-buttons {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;

          .quick-amount-btn {
            padding: 12px;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            background: #fff;
            font-size: 14px;
            color: #333;
            cursor: pointer;
            transition: all 0.3s;

            &:hover {
              border-color: #1890ff;
              color: #1890ff;
            }

            &.active {
              border-color: #1890ff;
              background: #e6f7ff;
              color: #1890ff;
            }
          }
        }
      }

      .form-actions {
        display: flex;
        gap: 12px;

        :deep(.mbutton) {
          flex: 1;
        }
      }
    }

    // 步骤2: 确认充值信息
    .refill-step-confirm {
      .refill-loading,
      .refill-error {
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

      .refill-info {
        .info-card {
          background: #fafafa;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 24px;

          .info-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 0;
            border-bottom: 1px solid #f0f0f0;

            &:last-child {
              border-bottom: none;
            }

            &.total {
              margin-top: 8px;
              padding-top: 16px;
              border-top: 2px solid #e0e0e0;

              .info-label,
              .info-value {
                font-weight: 600;
              }
            }

            .info-label {
              font-size: 14px;
              color: #666;
            }

            .info-value {
              font-size: 16px;
              color: #333;
              font-weight: 500;

              &.highlight {
                font-size: 20px;
                font-weight: 600;
                color: #1890ff;
              }
            }
          }
        }

        .confirm-actions {
          display: flex;
          gap: 12px;

          :deep(.mbutton) {
            flex: 1;
          }
        }
      }
    }

    // 步骤3: 充值成功
    .refill-step-success {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      min-height: 300px;

      .success-icon {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: #52c41a;
        color: #fff;
        font-size: 48px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 24px;
      }

      .success-title {
        font-size: 20px;
        font-weight: 600;
        color: #333;
        margin-bottom: 8px;
      }

      .success-message {
        font-size: 14px;
        color: #666;
        margin-bottom: 32px;
      }

      .success-actions {
        width: 100%;
        max-width: 200px;

        :deep(.mbutton) {
          width: 100%;
        }
      }
    }
  }
}

// 移动端：底部弹出动画
.bottom-sheet-enter-active,
.bottom-sheet-leave-active {
  transition: opacity 0.3s ease;

  .refill-modal-container:not(.pc-container) {
    transition: transform 0.3s ease;
  }
}

.bottom-sheet-enter-from,
.bottom-sheet-leave-to {
  opacity: 0;

  .refill-modal-container:not(.pc-container) {
    transform: translateY(100%);
  }
}

// PC模式：居中弹窗动画
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;

  .refill-modal-container.pc-container {
    transition: transform 0.3s ease, opacity 0.3s ease;
  }
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;

  .refill-modal-container.pc-container {
    transform: scale(0.9);
    opacity: 0;
  }
}

// 移动端适配
@media (max-width: 768px) {
  .refill-modal-container {
    max-height: 90vh;
    border-radius: 16px 16px 0 0;
  }
}
</style>


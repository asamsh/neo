<template>
  <!-- BTCD充值弹框 -->
  <Teleport to="body">
    <Transition :name="isMobile ? 'bottom-sheet' : 'modal'">
      <div v-if="modelValue" class="topup-modal-overlay" :class="{ 'pc-overlay': isPc }" @click="handleClose">
        <div class="topup-modal-container" :class="{ 'pc-container': isPc }" @click.stop>
          <!-- 标题栏 -->
          <div class="topup-modal-header">
            <h3 class="topup-modal-title">BTCD 充值</h3>
            <button class="close-btn" @click="handleClose">
              <Micon type="iconguanbi" :size="20" />
            </button>
          </div>

          <!-- 内容区域 -->
          <div class="topup-modal-content">
            <!-- 步骤1: 输入充值信息 -->
            <div v-if="step === 'input'" class="topup-step-input">
              <div class="form-section">
                <label class="form-label">链 (Chain)</label>
                <input
                  v-model="formData.chain"
                  type="text"
                  class="form-input"
                  placeholder="例如: ethereum"
                  disabled="true"
                />
              </div>

              <div class="form-section">
                <label class="form-label">网络 (Network)</label>
                <input
                  v-model="formData.network"
                  type="text"
                  class="form-input"
                  placeholder="例如: mainnet"
                   disabled="true"
                />
              </div>

              <div class="form-section">
                <label class="form-label">币种 (Currency)</label>
                <input
                  v-model="formData.currency"
                  type="text"
                  class="form-input"
                  placeholder="例如: BTCD"
                  disabled="true"
                />
              </div>

              <div class="form-section">
                <label class="form-label">充值金额</label>
                <div class="amount-input-wrapper">
                  <input
                    v-model="formData.amount"
                    type="number"
                    class="amount-input"
                    placeholder="请输入充值金额"
                    :disabled="loading"
                    min="0"
                    step="0.01"
                  />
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
                  :value="'生成充值地址'"
                  type="primary"
                  size="medium"
                  :disabled="!canProceed || loading"
                  :loading="loading"
                  @submit="handleSubmit"
                />
              </div>
            </div>

            <!-- 步骤2: 显示充值信息 -->
            <div v-if="step === 'result'" class="topup-step-result">
              <div v-if="topupData" class="topup-info">
                <div class="info-card">
                  <div class="info-section-title">充值地址</div>
                  <div class="deposit-address-box">
                    <div class="address-text">{{ topupData.deposit_address || '-' }}</div>
                    <Mcopy 
                      v-if="topupData.deposit_address" 
                      :value="topupData.deposit_address"
                      :showText="false"
                    />
                  </div>

                  <div class="info-divider"></div>

                  <div class="info-item">
                    <span class="info-label">链</span>
                    <span class="info-value">{{ topupData.chain || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">网络</span>
                    <span class="info-value">{{ topupData.network || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">币种</span>
                    <span class="info-value">{{ topupData.currency || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">充值金额</span>
                    <span class="info-value highlight">{{ topupData.amount_plain || topupData.expected_amount || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">所需确认数</span>
                    <span class="info-value">{{ topupData.confirmations_required || 0 }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">当前确认数</span>
                    <span class="info-value">{{ topupData.confirmations || 0 }}</span>
                  </div>
                  <div class="info-item" v-if="topupData.expiry_at">
                    <span class="info-label">过期时间</span>
                    <span class="info-value">{{ formatDate(topupData.expiry_at) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">状态</span>
                    <span class="info-value status" :class="getStatusClass(topupData.status)">
                      {{ topupData.status || '-' }}
                    </span>
                  </div>
                  <div class="info-item" v-if="topupData.id">
                    <span class="info-label">充值ID</span>
                    <span class="info-value">{{ topupData.id }}</span>
                  </div>
                </div>

                <div class="warning-box">
                  <div class="warning-icon">⚠️</div>
                  <div class="warning-text">
                    <p>请将 <strong>{{ topupData.amount_plain || topupData.expected_amount }}</strong> {{ topupData.currency }} 转入上述地址</p>
                    <p>请确保转账的链和网络与上述信息一致，否则资产可能丢失</p>
                    <p v-if="topupData.expiry_at">充值地址将在 {{ formatDate(topupData.expiry_at) }} 过期</p>
                  </div>
                </div>

                <div class="result-actions">
                  <Mbutton
                    :value="'查看充值状态'"
                    type="hollow"
                    size="medium"
                    :disabled="!topupData.id || checkLoading"
                    :loading="checkLoading"
                    @submit="handleCheckStatus"
                  />
                  <Mbutton
                    :value="'完成'"
                    type="primary"
                    size="medium"
                    @submit="handleComplete"
                  />
                </div>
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
import { AccountsTopupCrypto, AccountsTopupCryptoById } from '@/api'
import { useMessage } from '@/plugins/message'
import type { CardsaccountsTopupCrypto } from '@/types'
import Micon from '@/components/common/Micon.vue'
import Mbutton from '@/components/common/Mbutton.vue'
import Mcopy from '@/components/common/Mcopy.vue'

interface Props {
  modelValue: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'success': []
}>()

const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)
const checkLoading = ref(false)
const step = ref<'input' | 'result'>('input')
const topupData = ref<CardsaccountsTopupCrypto | null>(null)

const formData = ref({
  chain: 'eco',
  network: 'mainnet',
  currency: 'BTCD',
  amount: ''
})

// 是否可以提交
const canProceed = computed(() => {
  return formData.value.amount && parseFloat(formData.value.amount) > 0
})

// 格式化日期
const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    return date.toLocaleString('zh-CN')
  } catch {
    return dateStr
  }
}

// 获取状态样式类
const getStatusClass = (status: string | undefined) => {
  if (!status) return ''
  const statusLower = status.toLowerCase()
  if (statusLower.includes('pending') || statusLower.includes('waiting')) return 'status-pending'
  if (statusLower.includes('confirmed') || statusLower.includes('success') || statusLower.includes('completed')) return 'status-success'
  if (statusLower.includes('failed') || statusLower.includes('error')) return 'status-error'
  return ''
}

// 提交表单
const handleSubmit = async () => {
  loading.value = true
  topupData.value = null

  try {
    const res = await AccountsTopupCrypto({
      chain: formData.value.chain,
      network: formData.value.network,
      currency: formData.value.currency,
      amount: formData.value.amount.toString()
    })

    if (res?.success && res?.data) {
      topupData.value = res.data as unknown as CardsaccountsTopupCrypto
      step.value = 'result'
      message.success('充值地址生成成功')
    } else {
      message.error(res?.msg || '生成充值地址失败')
    }
  } catch (error: any) {
    console.error('生成充值地址失败:', error)
    message.error(error?.message || '生成充值地址失败，请重试')
  } finally {
    loading.value = false
  }
}

// 查看充值状态
const handleCheckStatus = async () => {
  if (!topupData.value?.id) return

  checkLoading.value = true

  try {
    const res = await AccountsTopupCryptoById({
      id: topupData.value.id
    })

    if (res?.success && res?.data) {
      const newData = res.data as unknown as CardsaccountsTopupCrypto
      topupData.value = newData
      message.success('状态已更新')
      
      // 如果充值成功，触发成功事件
      const status = newData.status?.toLowerCase()
      if (status?.includes('confirmed') || status?.includes('success') || status?.includes('completed')) {
        emit('success')
      }
    } else {
      message.error(res?.msg || '获取充值状态失败')
    }
  } catch (error: any) {
    console.error('获取充值状态失败:', error)
    message.error(error?.message || '获取充值状态失败，请重试')
  } finally {
    checkLoading.value = false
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
    formData.value = {
      chain: 'eco',
      network: 'mainnet',
      currency: 'BTCD',
      amount: ''
    }
    topupData.value = null
    loading.value = false
    checkLoading.value = false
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
.topup-modal-overlay {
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

.topup-modal-container {
  width: 100%;
  max-width: 600px;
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

  .topup-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 16px;
    border-bottom: 1px solid #f0f0f0;
    flex-shrink: 0;

    .topup-modal-title {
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

  .topup-modal-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px 16px;
    min-height: 0;

    // 步骤1: 输入充值信息
    .topup-step-input {
      .form-section {
        margin-bottom: 20px;

        .form-label {
          display: block;
          font-size: 14px;
          color: #666;
          margin-bottom: 8px;
          font-weight: 500;
        }

        .form-input {
          width: 100%;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 12px 16px;
          font-size: 14px;
          color: #333;
          transition: border-color 0.3s;
          box-sizing: border-box;

          &:focus {
            outline: none;
            border-color: #1890ff;
          }

          &::placeholder {
            color: #ccc;
          }
        }

        .amount-input-wrapper {
          .amount-input {
            width: 100%;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            padding: 16px;
            font-size: 18px;
            font-weight: 600;
            color: #333;
            transition: border-color 0.3s;
            box-sizing: border-box;

            &:focus {
              outline: none;
              border-color: #1890ff;
            }

            &::placeholder {
              color: #ccc;
              font-size: 16px;
            }
          }
        }
      }

      .form-actions {
        display: flex;
        gap: 12px;
        margin-top: 32px;

        :deep(.mbutton) {
          flex: 1;
        }
      }
    }

    // 步骤2: 显示充值信息
    .topup-step-result {
      .topup-info {
        .info-card {
          background: #fafafa;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 16px;

          .info-section-title {
            font-size: 16px;
            font-weight: 600;
            color: #333;
            margin-bottom: 12px;
          }

          .deposit-address-box {
            background: #fff;
            border: 2px solid #1890ff;
            border-radius: 8px;
            padding: 12px;
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 16px;

            .address-text {
              flex: 1;
              font-size: 13px;
              color: #333;
              word-break: break-all;
              font-family: monospace;
              font-weight: 500;
            }
          }

          .info-divider {
            height: 1px;
            background: #e0e0e0;
            margin: 16px 0;
          }

          .info-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid #f0f0f0;

            &:last-child {
              border-bottom: none;
            }

            .info-label {
              font-size: 14px;
              color: #666;
            }

            .info-value {
              font-size: 14px;
              color: #333;
              font-weight: 500;
              text-align: right;

              &.highlight {
                font-size: 18px;
                font-weight: 600;
                color: #1890ff;
              }

              &.status {
                padding: 4px 12px;
                border-radius: 4px;
                font-size: 12px;

                &.status-pending {
                  background: #fffbe6;
                  color: #faad14;
                }

                &.status-success {
                  background: #f6ffed;
                  color: #52c41a;
                }

                &.status-error {
                  background: #fff2f0;
                  color: #ff4d4f;
                }
              }
            }
          }
        }

        .warning-box {
          background: #fffbe6;
          border: 1px solid #ffe58f;
          border-radius: 8px;
          padding: 16px;
          display: flex;
          gap: 12px;
          margin-bottom: 24px;

          .warning-icon {
            font-size: 24px;
            flex-shrink: 0;
          }

          .warning-text {
            flex: 1;
            font-size: 13px;
            color: #666;
            line-height: 1.6;

            p {
              margin: 0 0 8px 0;

              &:last-child {
                margin-bottom: 0;
              }
            }

            strong {
              color: #333;
              font-weight: 600;
            }
          }
        }

        .result-actions {
          display: flex;
          gap: 12px;

          :deep(.mbutton) {
            flex: 1;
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

  .topup-modal-container:not(.pc-container) {
    transition: transform 0.3s ease;
  }
}

.bottom-sheet-enter-from,
.bottom-sheet-leave-to {
  opacity: 0;

  .topup-modal-container:not(.pc-container) {
    transform: translateY(100%);
  }
}

// PC模式：居中弹窗动画
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;

  .topup-modal-container.pc-container {
    transition: transform 0.3s ease, opacity 0.3s ease;
  }
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;

  .topup-modal-container.pc-container {
    transform: scale(0.9);
    opacity: 0;
  }
}

// 移动端适配
@media (max-width: 768px) {
  .topup-modal-container {
    max-height: 90vh;
    border-radius: 16px 16px 0 0;
  }
}
</style>


<template>
  <!-- 交易记录弹框 -->
  <Teleport to="body">
    <Transition :name="isMobile ? 'bottom-sheet' : 'modal'">
      <div v-if="modelValue" class="transaction-modal-overlay" :class="{ 'pc-overlay': isPc }" @click="handleClose">
        <div class="transaction-modal-container" :class="{ 'pc-container': isPc }" @click.stop>
          <!-- 标题栏 -->
          <div class="transaction-modal-header">
            <h3 class="transaction-modal-title">交易记录</h3>
            <button class="close-btn" @click="handleClose">
              <Micon type="iconguanbi" :size="20" />
            </button>
          </div>

          <!-- 内容区域 -->
          <div class="transaction-modal-content">
            <!-- 筛选器 -->
            <div class="filter-section">
              <div class="filter-row" :class="{ 'mobile-row': isMobile }">
                <div class="filter-item">
                  <label class="filter-label">开始时间</label>
                  <input
                    v-model="filters.stime"
                    type="date"
                    class="filter-input"
                  />
                </div>
                <div class="filter-item">
                  <label class="filter-label">结束时间</label>
                  <input
                    v-model="filters.etime"
                    type="date"
                    class="filter-input"
                  />
                </div>
              </div>
              <div class="filter-actions">
                <Mbutton
                  :value="'查询'"
                  type="primary"
                  size="small"
                  @submit="handleSearch"
                />
                <Mbutton
                  :value="'重置'"
                  type="hollow"
                  size="small"
                  @submit="handleReset"
                />
              </div>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading && transactions.length === 0" class="transaction-loading">
              <div class="loading-text">加载中...</div>
            </div>

            <!-- 交易列表 -->
            <div v-else-if="transactions.length > 0" class="transaction-list-wrapper">
              <!-- 移动端：卡片列表 -->
              <div v-if="isMobile" class="transaction-cards">
                <div
                  v-for="(item, index) in transactions"
                  :key="index"
                  class="transaction-card"
                >
                  <div class="card-header">
                    <div class="transaction-id">{{ item.id || `交易 #${index + 1}` }}</div>
                    <div class="transaction-status" :class="getStatusClass(item.paymentState || item.status)">
                      {{ getStatusText(item.paymentState || item.state) }}
                    </div>
                  </div>
                  <div class="card-body">
                    <div class="transaction-item">
                      <span class="item-label">金额：</span>
                      <span class="item-value">{{ formatAmount(item.amount.amount) }}</span>
                    </div>
                    <div class="transaction-item" v-if="item.description || item.merchant">
                      <span class="item-label">描述：</span>
                      <span class="item-value">{{ item.description || item.merchant || '-' }}</span>
                    </div>
                    <div class="transaction-item" v-if="item.accountCurrency">
                      <span class="item-label">币种：</span>
                      <span class="item-value">{{ item.accountCurrency || '-' }}</span>
                    </div>
                    <div class="transaction-item">
                      <span class="item-label">时间：</span>
                      <span class="item-value">{{ formatDate(item.createdAt || item.date || item.createTime) }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- PC端：表格 -->
              <div v-else class="transaction-table">
                <table>
                  <thead>
                    <tr>
                      <th>交易ID</th>
                      <th>金额</th>
                      <th>币种</th>
                      <th>状态</th>
                      <th>时间</th>
                      <th>描述</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, index) in transactions" :key="index">
                      <td>{{ item.id || `#${index + 1}` }}</td>
                      <td>{{ formatAmount(item.amount.amount) }}</td>
                      <td>{{ item.accountCurrency }}</td>
                      <td>
                        <span class="status-badge" :class="getStatusClass(item.paymentState || item.status)">
                          {{ getStatusText(item.paymentState || item.state) }}
                        </span>
                      </td>
                      <td>{{ formatDate(item.createdAt || item.date || item.createTime) }}</td>
                      <td>{{ item.description || item.merchant || '-' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- 分页 -->
              <Pagination
                :current="currentPage"
                :total="totalCount || transactions.length"
                :hasMore="hasMore"
                @change="handlePageChange"
              />
            </div>

            <!-- 空状态 -->
            <div v-else class="transaction-error">
              <div class="error-text">暂无交易记录</div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, onBeforeUnmount } from 'vue'
import { useResponsive } from '@/composables'
import { History, type HistoryData } from '@/api'
import { useMessage } from '@/plugins/message'
import Micon from '@/components/common/Micon.vue'
import Mbutton from '@/components/common/Mbutton.vue'
import Pagination from '@/components/other/Pagination/index.vue'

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
const transactions = ref<any[]>([])
const totalCount = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const hasMore = ref(true)

const filters = reactive<HistoryData>({
  pageIndex: 1,
  pageSize: 10,
  uuid: '',
  stime: '',
  etime: ''
})

// 格式化金额
const formatAmount = (amount: any) => {
  if (amount === null || amount === undefined) return '0.00'
  if (typeof amount === 'number') {
    return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  if (typeof amount === 'string') {
    const num = parseFloat(amount)
    return isNaN(num) ? '0.00' : num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  return '0.00'
}

// 格式化日期
const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  try {
    return new Date(dateStr).toLocaleString('zh-CN')
  } catch {
    return dateStr
  }
}

// 获取状态样式类
const getStatusClass = (state?: string) => {
  if (!state) return ''
  const stateUpper = state.toUpperCase()
  if (stateUpper === 'EXECUTED' || stateUpper.includes('成功') || stateUpper === 'SUCCESS') return 'status-success'
  if (stateUpper === 'PROCESSING' || stateUpper.includes('处理')) return 'status-processing'
  if (stateUpper === 'REJECTED' || stateUpper.includes('拒绝') || stateUpper === 'FAILED') return 'status-rejected'
  return ''
}

// 获取状态文本
const getStatusText = (state?: string) => {
  if (!state) return '未知'
  const stateUpper = state.toUpperCase()
  if (stateUpper === 'EXECUTED') return '已执行'
  if (stateUpper === 'PROCESSING') return '处理中'
  if (stateUpper === 'REJECTED') return '已拒绝'
  if (stateUpper === 'SUCCESS') return '成功'
  if (stateUpper === 'FAILED') return '失败'
  return state
}

// 加载交易记录
const loadTransactions = async () => {
  if (!props.cardUuid) return

  loading.value = true
  
  try {
    const params: HistoryData = {
      ...filters,
      uuid: props.cardUuid,
      pageIndex: currentPage.value,
      pageSize: pageSize.value
    }
    
    const res = await History(params)
    if (res?.success && res?.data) {
      const data = res.data as any
      // 根据实际返回的数据结构处理
      if (Array.isArray(data)) {
        transactions.value = data
        totalCount.value = data.length
      } else if (data.list) {
        transactions.value = data.list
        totalCount.value = data.totalCount || data.list.length
      } else if (data.data && Array.isArray(data.data)) {
        transactions.value = data.data
        totalCount.value = data.totalCount || data.data.length
      } else {
        transactions.value = []
        totalCount.value = 0
      }
      hasMore.value = transactions.value.length >= pageSize.value
    } else {
      message.error(res?.msg || res?.message || '获取交易记录失败')
      transactions.value = []
      totalCount.value = 0
    }
  } catch (error: any) {
    console.error('加载交易记录失败:', error)
    message.error(error.message || '获取交易记录失败')
    transactions.value = []
    totalCount.value = 0
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  loadTransactions()
}

// 重置
const handleReset = () => {
  filters.stime = ''
  filters.etime = ''
  currentPage.value = 1
  loadTransactions()
}

// 页码改变
const handlePageChange = (page: number) => {
  currentPage.value = page
  loadTransactions()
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
    // 重置分页和筛选
    currentPage.value = 1
    // 加载交易记录数据
    loadTransactions()
  } else {
    // 恢复 body 滚动
    document.body.style.overflow = ''
    // 清空数据
    transactions.value = []
    totalCount.value = 0
  }
})

onMounted(() => {
  document.addEventListener('keydown', handleEscape)
  if (props.modelValue) {
    document.body.style.overflow = 'hidden'
    loadTransactions()
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleEscape)
  // 确保恢复 body 滚动
  document.body.style.overflow = ''
})
</script>

<style lang="scss">
// 交易记录弹框全局样式（使用 Teleport 渲染到 body）
.transaction-modal-overlay {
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

.transaction-modal-container {
  width: 100%;
  max-width: 100%;
  background: #fff;
  border-radius: 20px 20px 0 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
  position: relative;
  max-height: 90vh;
  min-height: 85vh;

  // PC模式：居中弹窗样式
  &.pc-container {
    width: 95%;
    max-width: 900px;
    max-height: 90vh;
    min-height: 85vh;
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    height: auto;
  }

  .transaction-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 16px;
    border-bottom: 1px solid #f0f0f0;
    flex-shrink: 0;

    .transaction-modal-title {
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

  .transaction-modal-content {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    display: flex;
    flex-direction: column;
    min-height: 0;

    .filter-section {
      background: #fafafa;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 16px;
      flex-shrink: 0;

      .filter-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-bottom: 12px;

        &.mobile-row {
          grid-template-columns: 1fr;
        }
      }

      .filter-item {
        .filter-label {
          display: block;
          font-size: 12px;
          color: #666;
          margin-bottom: 6px;
        }

        .filter-input {
          width: 100%;
          height: 36px;
          padding: 0 12px;
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          font-size: 14px;
          box-sizing: border-box;

          &:focus {
            outline: none;
            border-color: #1890ff;
          }
        }
      }

      .filter-actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
      }
    }

    .transaction-loading,
    .transaction-error {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      min-height: 200px;
      flex: 1;

      .loading-text,
      .error-text {
        font-size: 14px;
        color: #999;
      }

      .error-text {
        color: #ff4d4f;
      }
    }

    .transaction-list-wrapper {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;

      .transaction-cards {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-bottom: 16px;
        overflow-y: auto;
        flex: 1;

        .transaction-card {
          background: #fafafa;
          border-radius: 8px;
          padding: 12px;
          border: 1px solid #f0f0f0;

          .card-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;

            .transaction-id {
              font-size: 13px;
              font-weight: 500;
              color: #333;
            }

            .transaction-status {
              padding: 3px 10px;
              border-radius: 4px;
              font-size: 11px;

              &.status-success {
                background: #f6ffed;
                color: #52c41a;
              }

              &.status-processing {
                background: #e6f7ff;
                color: #1890ff;
              }

              &.status-rejected {
                background: #fff2f0;
                color: #ff4d4f;
              }
            }
          }

          .card-body {
            .transaction-item {
              display: flex;
              justify-content: space-between;
              padding: 6px 0;
              font-size: 13px;

              .item-label {
                color: #666;
              }

              .item-value {
                color: #333;
                font-weight: 500;
              }
            }
          }
        }
      }

      .transaction-table {
        overflow-x: auto;
        overflow-y: auto;
        flex: 1;
        margin-bottom: 16px;

        table {
          width: 100%;
          min-width: 600px;
          border-collapse: collapse;

          thead {
            background: #fafafa;
            position: sticky;
            top: 0;
            z-index: 1;

            th {
              padding: 10px 12px;
              text-align: left;
              font-size: 13px;
              font-weight: 600;
              color: #333;
              border-bottom: 2px solid #f0f0f0;
            }
          }

          tbody {
            tr {
              border-bottom: 1px solid #f0f0f0;

              &:hover {
                background: #fafafa;
              }

              td {
                padding: 10px 12px;
                font-size: 13px;
                color: #666;

                .status-badge {
                  padding: 3px 10px;
                  border-radius: 4px;
                  font-size: 11px;

                  &.status-success {
                    background: #f6ffed;
                    color: #52c41a;
                  }

                  &.status-processing {
                    background: #e6f7ff;
                    color: #1890ff;
                  }

                  &.status-rejected {
                    background: #fff2f0;
                    color: #ff4d4f;
                  }
                }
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

  .transaction-modal-container:not(.pc-container) {
    transition: transform 0.3s ease;
  }
}

.bottom-sheet-enter-from,
.bottom-sheet-leave-to {
  opacity: 0;

  .transaction-modal-container:not(.pc-container) {
    transform: translateY(100%);
  }
}

// PC模式：居中弹窗动画
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;

  .transaction-modal-container.pc-container {
    transition: transform 0.3s ease, opacity 0.3s ease;
  }
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;

  .transaction-modal-container.pc-container {
    transform: scale(0.9);
    opacity: 0;
  }
}

// 移动端适配
@media (max-width: 768px) {
  .transaction-modal-container {
    max-height: 90vh;
    min-height: 85vh;
    border-radius: 16px 16px 0 0;
  }
}
</style>

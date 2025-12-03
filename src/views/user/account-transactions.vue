<template>
  <div class="account-transactions">
    <TopNav v-if="isMobile" :title="'交易记录'" />
    
    <div class="page-content-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="transactions-card">
        <div class="transactions-header">
          <h2 class="title">账户交易记录</h2>
          <Mbutton :value="'刷新'" :loading="loading" type="hollow" size="small" @submit="loadTransactions" />
        </div>

        <!-- 筛选器 -->
        <div class="filter-section">
          <div class="filter-row" :class="{ 'mobile-row': isMobile }">
            <!-- <div class="filter-item">
              <label class="filter-label">账户号码</label>
              <input v-model="filters.accountNumber" type="text" class="filter-input" placeholder="请输入账户号码" />
            </div> -->
            <div class="filter-item">
              <label class="filter-label">交易状态</label>
              <select v-model="filters.paymentState" class="filter-input">
                <option value="">全部</option>
                <option value="PROCESSING">处理中</option>
                <option value="REJECTED">已拒绝</option>
                <option value="EXECUTED">已执行</option>
              </select>
            </div>
          </div>
          <div class="filter-row" :class="{ 'mobile-row': isMobile }">
            <div class="filter-item">
              <label class="filter-label">开始时间</label>
              <input v-model="filters.stime" type="date" class="filter-input" />
            </div>
            <div class="filter-item">
              <label class="filter-label">结束时间</label>
              <input v-model="filters.etime" type="date" class="filter-input" />
            </div>
          </div>
          <div class="filter-actions">
            <Mbutton :value="'查询'" type="primary" size="small" @submit="handleSearch" />
            <Mbutton :value="'重置'" type="hollow" size="small" @submit="handleReset" />
          </div>
        </div>
        <!-- 交易列表 -->
        <div v-if="loading && transactions.length === 0" class="loading-wrapper">
          <Loading :type="false" />
        </div>

        <div v-else-if="transactions.length > 0" class="transactions-list">
          <!-- 移动端：卡片列表 -->
          <div v-if="isMobile" class="transaction-cards">
            <div v-for="(item, index) in transactions" :key="index" class="transaction-card">
              <div class="card-header">
                <div class="transaction-id">{{ `#${item.id}` }}</div>
                <div class="transaction-status" :class="getStatusClass(item.paymentState)">
                  {{ getStatusText(item.paymentState) }}
                </div>
              </div>
              <div class="card-body">
                <div class="transaction-item">
                  <span class="item-label">金额：</span>
                  <span class="item-value">{{ formatAmount(item.paymentAmount.amount) }}</span>
                </div>
                <div class="transaction-item">
                  <span class="item-label">账户：</span>
                  <span class="item-value">{{ item.senderName || '-' }}</span>
                </div>
                <div class="transaction-item">
                  <span class="item-label">描述：</span>
                  <span class="item-value">{{ item.narrative }}</span>
                </div>
                <div class="transaction-item">
                  <span class="item-label">时间：</span>
                  <span class="item-value">{{ formatDate(item.createTime || item.date) }}</span>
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
                  <th>账户号码</th>
                  <th>金额</th>
                  <th>状态</th>
                  <th>时间</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in transactions" :key="index">
                  <td>{{ item.id || `#${index + 1}` }}</td>
                  <td>{{ item.senderName || '-' }}</td>
                  <td>{{ formatAmount(item.paymentAmount.amount) }}</td>
                  <td>
                    <span class="status-badge" :class="getStatusClass(item.paymentState)">
                      {{ getStatusText(item.paymentState) }}
                    </span>
                  </td>
                  <td>{{ formatDate(item.createTime || item.date) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 分页 -->
          <Pagination 
            :current="currentPage" 
            :total="totalCount" 
            :pageSize="pageSize" 
            mode="normal"
            :loading="loading"
            @change="handlePageChange" 
          />
        </div>

        <div v-else class="empty-wrapper">
          <Empty :dataArr="transactions" description="暂无交易记录" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { AccountsTransactions, type AccountsTransactionsData } from '@/api'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'
import Pagination from '@/components/other/Pagination/index.vue'
import Loading from '@/components/common/Loading.vue'
import Empty from '@/components/common/Empty.vue'
import { useMessage } from '@/plugins/message'

const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)
const transactions = ref<any[]>([])
const totalCount = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const hasMore = ref(true)

const filters = reactive<AccountsTransactionsData>({
  pageIndex: currentPage.value,
  pageSize: pageSize.value,
  accountNumber: '',
  paymentState: '',
  stime: '',
  etime: ''
})

const loadTransactions = async () => {
  loading.value = true
  try {
    const params = {
      ...filters,
      pageIndex: currentPage.value,
      pageSize: pageSize.value
    }
    const res = await AccountsTransactions(params)
    if (res?.success && res?.data) {
      const data = res.data as any
      // 根据实际返回的数据结构处理
      if (Array.isArray(data.records)) {
        transactions.value = data.records
      } else {
        transactions.value = []
      }
      totalCount.value = data.meta.totalRecords || data.records.length
      // 判断是否还有更多数据：当前页返回的记录数等于 pageSize，说明可能还有下一页
      hasMore.value = transactions.value.length >= pageSize.value
    }
  } catch (error: any) {
    console.error('加载交易记录失败:', error)
    message.error(error?.message || '加载交易记录失败')
  } finally {
    loading.value = false
    } 
}

const handleSearch = () => {
  currentPage.value = 1
  loadTransactions()
}

const handleReset = () => {
  filters.accountNumber = ''
  filters.paymentState = ''
  filters.stime = ''
  filters.etime = ''
  currentPage.value = 1
  loadTransactions()
}

// 页码改变
const handlePageChange = (page: number) => {
  console.log(page, 'page')
  currentPage.value = page
    loadTransactions()
}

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

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  try {
    return new Date(dateStr).toLocaleString('zh-CN')
  } catch {
    return dateStr
  }
}

const getStatusClass = (state?: string) => {
  if (!state) return ''
  const stateUpper = state.toUpperCase()
  if (stateUpper === 'EXECUTED' || stateUpper.includes('成功')) return 'status-success'
  if (stateUpper === 'PROCESSING' || stateUpper.includes('处理')) return 'status-processing'
  if (stateUpper === 'REJECTED' || stateUpper.includes('拒绝')) return 'status-rejected'
  return ''
}

const getStatusText = (state?: string) => {
  if (!state) return '未知'
  const stateUpper = state.toUpperCase()
  if (stateUpper === 'EXECUTED') return '已执行'
  if (stateUpper === 'PROCESSING') return '处理中'
  if (stateUpper === 'REJECTED') return '已拒绝'
  return state
}

onMounted(() => {
  loadTransactions()
})
</script>

<style lang="scss" scoped>
.account-transactions {
  width: 100%;
  min-height: 100%;
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

// 使用全局样式 .page-content-container，无需重复定义

.transactions-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  width: 100%;
  box-sizing: border-box;
  
  .mobile & {
    padding: 24px 16px;
    border-radius: 12px;
  }
}

.transactions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  
  .title {
    font-size: 24px;
    font-weight: 600;
    color: #333;
    
    .mobile & {
      font-size: 20px;
    }
  }
}

.filter-section {
  background: #fafafa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 24px;
  
  .filter-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 16px;
    
    &.mobile-row {
      grid-template-columns: 1fr;
    }
  }
  
  .filter-item {
    .filter-label {
      display: block;
      font-size: 14px;
      color: #666;
      margin-bottom: 8px;
    }
    
    .filter-input {
      width: 100%;
      height: 40px;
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
    gap: 12px;
    justify-content: flex-end;
  }
}

.loading-wrapper,
.empty-wrapper {
  text-align: center;
  padding: 60px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.transactions-list {
  .transaction-cards {
    display: flex;
    flex-direction: column;
    gap: 12px;
    
    .transaction-card {
      background: #fafafa;
      border-radius: 8px;
      padding: 16px;
      border: 1px solid #f0f0f0;
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        
        .transaction-id {
          font-size: 14px;
          font-weight: 500;
          color: #333;
        }
        
        .transaction-status {
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 12px;
          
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
          padding: 8px 0;
          font-size: 14px;
          
          .item-label {
            color: #666;
            white-space: nowrap;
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
    overflow-y: visible;
    width: 100%;
    
    table {
      width: 100%;
      min-width: 600px;
      border-collapse: collapse;
      
      thead {
        background: #fafafa;
        
        th {
          padding: 12px;
          text-align: left;
          font-size: 14px;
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
            padding: 12px;
            font-size: 14px;
            color: #666;
            
            .status-badge {
              padding: 4px 12px;
              border-radius: 4px;
              font-size: 12px;
              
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

// 使用全局样式，无需重复定义</style>

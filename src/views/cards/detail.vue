<template>
  <div class="card-detail-page">
    <TopNav v-if="isMobile" :title="'卡片详情'" />

    <div class="detail-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div v-if="loading && !cardData" class="loading-wrapper">
        <div class="loading-text">加载中...</div>
      </div>

      <div v-else-if="cardData" class="detail-card">
        <div class="card-header">
          <div>
            <div class="eyebrow">CARD DETAIL</div>
            <h2 class="title">卡片详情</h2>
            <p class="subtitle">核心信息与实时状态，一屏尽览。</p>
          </div>
          <Mbutton :value="'刷新'" :loading="loading" type="hollow" size="small" @submit="loadCardDetail" />
        </div>

        <div class="card-content">
          <div class="card-preview">
            <div class="card-top">
              <span class="tag">{{ cardData.type || 'Virtual' }}</span>
              <span class="status-pill" :class="getStatusClass(cardData.status)">
                {{ getStatusText(cardData.status) }}
              </span>
            </div>
            <div class="card-pan">{{ cardData.pan || formatPan(cardData.uuid) }}</div>
            <div class="card-meta">
              <div class="meta-item">
                <span>有效期</span>
                <strong>{{ cardData.expiryDate || '-- / --' }}</strong>
              </div>
              <div class="meta-item">
                <span>CVC</span>
                <strong>{{ cardData.cvc2 || '***' }}</strong>
              </div>
            </div>
          </div>

          <div class="info-section">
            <div class="info-grid">
              <div class="info-item">
                <span class="label">卡片ID</span>
                <span class="value">{{ cardData.uuid || '-' }}</span>
              </div>
              <div class="info-item">
                <span class="label">卡片类型</span>
                <span class="value">{{ cardData.type || '-' }}</span>
              </div>
              <div class="info-item">
                <span class="label">卡片状态</span>
                <span class="value status" :class="getStatusClass(cardData.status)">
                  {{ getStatusText(cardData.status) }}
                </span>
              </div>
              <div class="info-item" v-if="cardData.pan">
                <span class="label">卡号</span>
                <p class="flex value">
                  <span>{{ cardData.pan }}</span>
                  <Mcopy class="ml-4" :value="cardData.pan" :show-icon="false" />
                </p>
              </div>
              <div class="info-item" v-if="cardData.created_at">
                <span class="label">创建时间</span>
                <span class="value">{{ cardData.created_at }}</span>
              </div>
            </div>

            <div class="action-section">
              <Mbutton :value="'查看余额'" type="primary" @submit="openBalanceModal" />
              <Mbutton :value="'交易记录'" type="hollow" @submit="openTransactionModal" />
              <Mbutton :value="'卡片充值'" type="hollow" @submit="openRefillModal" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 余额弹框组件 -->
    <CardBalanceModal v-if="cardUuid" v-model="showBalanceModal" :card-uuid="cardUuid" />
    <!-- 交易记录弹框组件 -->
    <CardTransactionModal v-if="cardUuid" v-model="showTransactionModal" :card-uuid="cardUuid" />
    <!-- 卡片充值弹框组件 -->
    <CardRefillModal v-if="cardUuid" v-model="showRefillModal" :card-uuid="cardUuid" @success="handleRefillSuccess" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { Details } from '@/api'
import type { CardsDataItem } from '@/types'
import { formatCardPan, getCardStatusClass, getCardStatusText } from '@/composables/useCard'
import { useMessage } from '@/plugins/message'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'
import CardBalanceModal from './CardBalanceModal.vue'
import CardTransactionModal from './CardTransactionModal.vue'
import CardRefillModal from './CardRefillModal.vue'
import { useUserStore } from '@/store/modules/user'

const route = useRoute()
const router = useRouter()
const { isMobile, isPc } = useResponsive()

const loading = ref(false)
// 使用 CardsDataItem 类型，它包含了所有卡片相关的属性
const cardData = ref<CardsDataItem | null>(null)

const cardUuid = computed(() => route.params.uuid as string | undefined)

// 余额弹框显示状态
const showBalanceModal = ref(false)
// 交易记录弹框显示状态
const showTransactionModal = ref(false)
// 卡片充值弹框显示状态
const showRefillModal = ref(false)

const cardInfo = computed(() => useUserStore().cardInfo);
onMounted(() => {
  if (cardUuid.value) {
    loadCardDetail()
  }
})

const loadCardDetail = async () => {
  if (!cardUuid.value) return

  loading.value = true
  try {
    const res = await Details({ uuid: cardUuid.value })
    if (res?.success && res?.data) {
      const detailsData = res.data as any
      const data = {
        pan: detailsData?.pan?.pan || null,
        cvc2: detailsData?.cvc2 || null,
        expiryDate: detailsData?.expiryDate || null
      }
      cardData.value = {...cardInfo.value, ...data} as CardsDataItem;
      console.log('cardData',cardData.value)
    }
  } catch (error: any) {
    console.error('加载卡片详情失败:', error)
  } finally {
    loading.value = false
  }
}

const formatPan = formatCardPan
const getStatusClass = getCardStatusClass
const getStatusText = getCardStatusText

// 打开余额弹框
const openBalanceModal = () => {
  showBalanceModal.value = true
}

// 打开交易记录弹框
const openTransactionModal = () => {
  showTransactionModal.value = true
}

// 打开卡片充值弹框
const openRefillModal = () => {
  showRefillModal.value = true
}

// 充值成功回调
const handleRefillSuccess = () => {
  // 可以在这里刷新卡片详情或余额信息
  loadCardDetail()
}
</script>

<style lang="scss" scoped>
.card-detail-page {
  min-height: calc(100vh - 105px);
}

.detail-container {
  padding: 20px;

  &.mobile {
    padding: 12px;
    padding-bottom: 76px;
  }

  &.pc {
    margin: 0 auto;
  }
}

.loading-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;

  .loading-text {
    font-size: 14px;
    color: #999;
  }
}

.detail-card {
  background: rgba(255, 255, 255, 0.04);
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.08);
  overflow: hidden;

  .mobile & {
    padding: 20px 14px;
    border-radius: 16px;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
  gap: 12px;

  .eyebrow {
    color: #9fb2d6;
    font-size: 12px;
    letter-spacing: 0.3px;
  }

  .title {
    font-size: 24px;
    font-weight: 800;
    color: #f5f7ff;

    .mobile & {
      font-size: 20px;
    }
  }

  .subtitle {
    color: #9fb2d6;
    font-size: 13px;
    margin-top: 4px;
  }
}

.card-content {
  display: grid;
  gap: 18px;

  .card-preview {
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.28), rgba(4, 7, 16, 0.9)),
                linear-gradient(120deg, rgba(249, 115, 22, 0.24), rgba(14, 165, 233, 0.05));
    border-radius: 16px;
    padding: 20px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    position: relative;
    overflow: hidden;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);

    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      .tag {
        padding: 6px 12px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.08);
        color: #f5f7ff;
        font-size: 12px;
        letter-spacing: 0.3px;
      }

      .status-pill {
        padding: 6px 12px;
        border-radius: 12px;
        font-size: 12px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.12);

        &.active {
          background: rgba(52, 211, 153, 0.2);
          color: #34d399;
          border-color: rgba(52, 211, 153, 0.4);
        }

        &.blocked {
          background: rgba(248, 113, 113, 0.2);
          color: #fca5a5;
          border-color: rgba(248, 113, 113, 0.35);
        }

        &.closed {
          background: rgba(148, 163, 184, 0.2);
          color: #cbd5e1;
          border-color: rgba(148, 163, 184, 0.35);
        }
      }
    }

    .card-pan {
      font-size: 22px;
      letter-spacing: 2px;
      font-weight: 700;
      margin-bottom: 14px;
      color: #f8fbff;
    }

    .card-meta {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      color: #d7deef;

      .meta-item {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 12px;

        strong {
          color: #f8fbff;
          font-size: 14px;
          letter-spacing: 0.2px;
        }
      }
    }
  }

  .info-section {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 18px;

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
    }

    .info-item {
      background: rgba(255, 255, 255, 0.02);
      border-radius: 12px;
      padding: 12px 12px;
      border: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      flex-direction: column;
      gap: 6px;

      .label {
        color: #9fb2d6;
        font-size: 12px;
        white-space: nowrap;
      }

      .value {
        font-size: 14px;
        color: #f5f7ff;
        font-weight: 700;
        word-break: break-all;

        &.status {
          padding: 4px 10px;
          border-radius: 10px;
          font-size: 12px;
          width: fit-content;

          &.active {
            background: rgba(52, 211, 153, 0.2);
            color: #34d399;
          }

          &.blocked {
            background: rgba(248, 113, 113, 0.2);
            color: #fca5a5;
          }

          &.closed {
            background: rgba(148, 163, 184, 0.2);
            color: #cbd5e1;
          }
        }
      }
    }

    .action-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 12px;

      :deep(.mbutton) {
        width: 100%;
      }
    }
  }
}

@media (min-width: 769px) {
  .detail-container {
    padding: 32px;
  }
}
</style>

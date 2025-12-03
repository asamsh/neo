<template>
  <div class="card-detail-page">
    <TopNav v-if="isMobile" :title="'卡片详情'" />

    <div class="detail-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div v-if="loading && !cardData" class="loading-wrapper">
        <div class="loading-text">加载中...</div>
      </div>

      <div v-else-if="cardData" class="detail-card">
        <div class="card-header">
          <h2 class="title">卡片详情</h2>
          <Mbutton :value="'刷新'" :loading="loading" type="hollow" size="small" @submit="loadCardDetail" />
        </div>

        <div class="card-content">
          <div class="info-section">
            <div class="info-item">
              <span class="label">卡片ID：</span>
              <span class="value">{{ cardData.uuid || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="label">卡片类型：</span>
              <span class="value">{{ cardData.type || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="label">卡片状态：</span>
              <span class="value status" :class="getStatusClass(cardData.status)">
                {{ getStatusText(cardData.status) }}
              </span>
            </div>
            <div class="info-item" v-if="cardData.pan">
              <span class="label">卡号：</span>
              <p class="flex">
                <span class="value">{{ cardData.pan }}</span>
                <Mcopy class="ml-4" :value="cardData.pan" :show-icon="false" />
              </p>
            </div>
            <div class="info-item" v-if="cardData.pan">
              <span class="label">CVC2:
              </span>
              <p class="flex">
                <span class="value">{{ cardData.cvc2 }}</span>
              </p>
            </div>
            <div class="info-item" v-if="cardData.expiryDate">
              <span class="label">有效期：</span>
              <span class="value">{{ cardData.expiryDate }}</span>
            </div>
            <div class="info-item" v-if="cardData.created_at">
              <span class="label">创建时间：</span>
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
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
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
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

  .mobile & {
    padding: 24px 16px;
    border-radius: 12px;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;

  .title {
    font-size: 24px;
    font-weight: 600;
    color: #333;

    .mobile & {
      font-size: 20px;
    }
  }
}

.card-content {
  .info-section {
    margin-bottom: 32px;

    .info-item {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid #f5f5f5;
      align-items: baseline;

      &:last-child {
        border-bottom: none;
      }

      .label {
        white-space: nowrap;
        font-size: 14px;
        color: #666;
      }

      .value {
        font-size: 14px;
        color: #333;
        font-weight: 500;
        text-align: right;

        &.status {
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;

          &.active {
            background: #e6f7ff;
            color: #1890ff;
          }

          &.blocked {
            background: #fff1f0;
            color: #ff4d4f;
          }

          &.closed {
            background: #f5f5f5;
            color: #999;
          }
        }
      }
    }
  }

  .action-section {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .mobile & {
      gap: 12px;
    }

    .pc & {
      flex-direction: row;
      gap: 16px;
    }

    :deep(.mbutton) {
      .mobile & {
        width: 100%;
      }

      .pc & {
        flex: 1;
      }
    }
  }
}
</style>

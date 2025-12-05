<template>
  <div class="cards-page">
    <TopNav v-if="isMobile" :title="'卡片列表'" :showLogo="true" :backShow="false" />

    <div class="page-content-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="cards-header">
        <div class="header-text">
          <div class="eyebrow">CARD STACK</div>
          <h2 class="title">我的卡片</h2>
          <p class="subtitle">虚拟/实体卡在这里集结，随时查看状态、余额与交易。</p>
        </div>
        <Mbutton class="order-btn" :value="'订购虚拟卡'" type="primary" size="small" @submit="goToOrderVirtual" />
      </div>

      <div v-if="loading && !cardsList.length" class="loading-wrapper">
        <div class="loading-text">加载中...</div>
      </div>

      <div v-else-if="cardsList.length === 0" class="empty-wrapper">
        <div class="empty-text">暂无卡片</div>
        <Mbutton class="order-btn" :value="'订购虚拟卡'" type="primary" @submit="goToOrderVirtual" />
      </div>

      <div v-else class="cards-list">
        <div v-for="card in cardsList" :key="card.uuid" class="card-item" @click="goToCardDetail(card)">
          <div class="card-header">
            <div class="card-type">{{ card.type || '虚拟卡' }}</div>
            <div class="card-status" :class="getStatusClass(card.status)">
              {{ getStatusText(card.status) }}
            </div>
          </div>
          <div class="card-body">
            <div class="card-pan">{{ formatPan(card.pan) }}</div>
            <div class="card-info flex-between">
              <span v-if="card.expiryDate">有效期：{{ card.expiryDate }}</span>
              <span>CVR2/{{ card.cvc2 }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { Cards } from '@/api'
import type { CardsDataItem } from '@/types'
import { useUserStore } from '@/store/modules/user'
import { formatCardPan, getCardStatusClass, getCardStatusText } from '@/composables/useCard'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'

const router = useRouter()
const { isMobile, isPc } = useResponsive()

const loading = ref(false)
const cardsList = ref<CardsDataItem[]>([])

onMounted(() => {
  loadCards()
})

const loadCards = async () => {
  loading.value = true
  try {
    const res = await Cards()
    if (res?.success && res?.data) {
      const data = res.data
      if (Array.isArray(data)) {
        cardsList.value = data
      } else {
        cardsList.value = []
      }
    } else {
      cardsList.value = []
    }
  } catch (error: any) {
    console.error('加载卡片列表失败:', error)
    cardsList.value = []
  } finally {
    loading.value = false
  }
}

const formatPan = formatCardPan
const getStatusClass = getCardStatusClass
const getStatusText = getCardStatusText

const goToCardDetail = (card: CardsDataItem) => {
  if (card.uuid) {
    useUserStore().updateCardInfo({ ...card })
    router.push(`/cards/${card.uuid}`)
  }
}

const goToOrderVirtual = () => {
  router.push('/cards/order/virtual')
}
</script>

<style lang="scss" scoped>
.cards-page {
  min-height: calc(100vh - 105px);
}

// 使用全局样式 .page-content-container，无需重复定义

.cards-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;

  .header-text {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .eyebrow {
    font-size: 12px;
    letter-spacing: 0.2px;
    color: #9fb2d6;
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
    max-width: 520px;
  }
}

.order-btn {
  :deep(.mbutton) {
    min-width: 118px;
    height: 40px;
    padding: 0 16px;
    border-radius: 999px;
    background: linear-gradient(120deg, #22d3ee, #8b5cf6);
    border: 1px solid rgba(255, 255, 255, 0.28);
    box-shadow: 0 16px 30px rgba(139, 92, 246, 0.35), 0 10px 24px rgba(34, 211, 238, 0.28);
    color: #f9fbff;
    font-weight: 700;
    letter-spacing: 0.2px;
    backdrop-filter: blur(10px);
    transition: transform 0.25s ease, box-shadow 0.25s ease, opacity 0.25s ease;
    
    span {
      white-space: nowrap;
    }

    &:hover {
      transform: translateY(-2px) scale(1.02);
      box-shadow: 0 20px 36px rgba(139, 92, 246, 0.4), 0 12px 26px rgba(34, 211, 238, 0.32);
      opacity: 0.95;
    }

    &:active {
      transform: translateY(0);
      box-shadow: 0 10px 18px rgba(34, 211, 238, 0.25);
      opacity: 0.9;
    }
  }

  .mobile & :deep(.mbutton) {
    height: 38px;
    min-width: 108px;
    padding: 0 14px;
    font-size: 14px;
  }
}

.loading-wrapper,
.empty-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;

  .loading-text,
  .empty-text {
    font-size: 14px;
    color: #999;
    margin-bottom: 24px;
  }
}

.cards-list {
  display: grid;
  gap: 16px;

  .mobile & {
    grid-template-columns: 1fr;
  }

  .pc & {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  }
}

.card-item {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.22), rgba(15, 23, 42, 0.8)),
              linear-gradient(135deg, rgba(249, 115, 22, 0.18), rgba(14, 165, 233, 0.05));
  border-radius: 18px;
  padding: 20px;
  color: #f5f7ff;
  cursor: pointer;
  transition: all 0.35s;
  box-shadow: 0 20px 32px rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
  overflow: hidden;

  &:hover {
    transform: translateY(-4px) scale(1.01);
    box-shadow: 0 26px 40px rgba(0, 0, 0, 0.45);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;

    .card-type {
      font-size: 13px;
      opacity: 0.9;
      letter-spacing: 0.4px;
      color: #d7deef;
    }

    .card-status {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.14);
      text-transform: uppercase;

      &.active {
        background: rgba(52, 211, 153, 0.2);
        color: #34d399;
        border-color: rgba(52, 211, 153, 0.4);
      }

      &.blocked {
        background: rgba(248, 113, 113, 0.22);
        color: #fca5a5;
        border-color: rgba(248, 113, 113, 0.4);
      }

      &.closed {
        background: rgba(148, 163, 184, 0.24);
        color: #cbd5e1;
        border-color: rgba(148, 163, 184, 0.4);
      }
    }
  }

  .card-body {
    .card-pan {
      font-size: 22px;
      font-weight: 600;
      letter-spacing: 2px;
      margin-bottom: 12px;
      font-family: 'Futura', 'Courier New', monospace;
    }

    .card-info {
      font-size: 12px;
      opacity: 0.85;
      color: #cfd6ea;
    }
  }
}
</style>

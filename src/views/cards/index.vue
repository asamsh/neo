<template>
  <div class="cards-page">
    <TopNav v-if="isMobile" :title="'卡片列表'" :showLogo="true" :backShow="false" />

    <div class="page-content-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="cards-header">
        <h2 class="title">我的卡片</h2>
        <Mbutton :value="'订购虚拟卡'" type="primary" size="small" @submit="goToOrderVirtual" />
      </div>

      <div v-if="loading && !cardsList.length" class="loading-wrapper">
        <div class="loading-text">加载中...</div>
      </div>

      <div v-else-if="cardsList.length === 0" class="empty-wrapper">
        <div class="empty-text">暂无卡片</div>
        <Mbutton :value="'订购虚拟卡'" type="primary" @submit="goToOrderVirtual" />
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
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

// 使用全局样式 .page-content-container，无需重复定义

.cards-header {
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 24px;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    .card-type {
      font-size: 14px;
      opacity: 0.9;
    }

    .card-status {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      background: rgba(255, 255, 255, 0.2);

      &.active {
        background: rgba(76, 175, 80, 0.8);
      }

      &.blocked {
        background: rgba(244, 67, 54, 0.8);
      }

      &.closed {
        background: rgba(158, 158, 158, 0.8);
      }
    }
  }

  .card-body {
    .card-pan {
      font-size: 24px;
      font-weight: 600;
      letter-spacing: 2px;
      margin-bottom: 16px;
      font-family: 'Courier New', monospace;
    }

    .card-info {
      font-size: 12px;
      opacity: 0.8;
    }
  }
}
</style>

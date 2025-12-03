<template>
  <div class="order-virtual-page">
    <TopNav v-if="isMobile" :title="'订购虚拟卡'" />

    <div class="order-container" :class="{ 'mobile': isMobile, 'pc': isPc }">
      <div class="order-card">
        <div class="order-header">
          <h2 class="title">订购虚拟卡</h2>
        </div>

        <div class="order-content">
          <div class="info-tip">
            <p>订购虚拟卡后，您将获得一张可用于在线支付的虚拟卡片。</p>
          </div>

          <div class="form-section">
            <Mbutton :value="'确认订购'" :loading="loading" type="primary" @submit="handleOrder" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useResponsive } from '@/composables'
import { OrderVirtual } from '@/api'
import { useMessage } from '@/plugins/message'
import TopNav from '@/components/common/TopNav.vue'
import Mbutton from '@/components/common/Mbutton.vue'

const router = useRouter()
const { isMobile, isPc } = useResponsive()
const message = useMessage()

const loading = ref(false)

const handleOrder = async () => {
  if (loading.value) return

  loading.value = true
  try {
    const res = await OrderVirtual()
    if (res?.success) {
      message.success('订购成功！')
      // 跳转到卡片列表
      router.push('/cards')
    } else {
      message.error(res?.msg || '订购失败，请重试')
    }
  } catch (error: any) {
    message.error(error.message || '订购失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.order-virtual-page {
  min-height: calc(100vh - 105px);
  // background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.order-container {
  padding: 20px;

  &.mobile {
    padding: 12px;
    padding-bottom: 76px;
  }

  &.pc {
    // max-width: 600px;
    margin: 0 auto;
  }
}

.order-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

  .mobile & {
    padding: 24px 16px;
    border-radius: 12px;
  }
}

.order-header {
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

.order-content {
  .info-tip {
    background: #e6f7ff;
    border: 1px solid #91d5ff;
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 32px;

    p {
      font-size: 14px;
      color: #1890ff;
      line-height: 1.6;
      margin: 0;
    }
  }

  .form-section {
    :deep(.mbutton) {
      width: 100%;
    }
  }
}
</style>

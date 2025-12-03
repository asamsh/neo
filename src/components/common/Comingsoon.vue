<template>
  <div class="comingsoon">
    <p v-if="type === 1">
      <img src="@/assets/img/default/coming.png" alt="">
      <span>{{ displayMsg }}</span>
    </p>
    <p v-if="type === 2" class="mend">
      <img src="@/assets/img/default/mend-bg.png" alt="">
      <span>系统维护中</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

interface Props {
  type?: number
  msg?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 1,
  msg: ''
})

const { t } = useI18n()

const displayMsg = computed(() => {
  return props.msg || t('lang.即将开放')
})
</script>
<style lang='scss' scoped>

.comingsoon {
  &>p {
    display: flex;
    flex-direction: column;
    padding: 0px 0px 30px;

    img {
      width: 200px;
    }

    span {
      margin-top: 20px;
      color: rgba($color: #fff, $alpha: 0.7);
      font-size: 14px;
    }
  }
}

.mend {
  min-height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;

  img {
    margin: 15px 0px 30px;
    width: 80px !important;
    height: 80px !important;
    -webkit-animation: rotation 15s linear infinite;
    animation: rotation 15s linear infinite;
  }
}

@keyframes rotation {
  0% {
    -webkit-transform: rotate(0deg);
  }

  100% {
    -webkit-transform: rotate(360deg);
  }
}
</style>
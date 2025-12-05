<template>
  <div class="top-nav flex" :style="{ background: bgColor, color: color }">
    <div class="nav-left">
      <!-- Tab 页面显示 Logo -->
      <div v-if="showLogo" class="logo flex jc-center ai-center">
        <img :src="logo" alt="Neo Bank" class="logo-img" />
      </div>
      <!-- 非 Tab 页面显示返回按钮 -->
      <div v-else-if="backShow" class="goback flex jc-center" @click="isBack">
        <Micon type="iconfanhui2" :size="24" />
      </div>
      <slot name="goback"></slot>
    </div>
    <div class="nav-center flex-1 flex jc-center ai-center">
      <Micon v-if="iconShow && icon" :type="icon" :size="iconSize" class="nav-icon" />
      <span v-if="titleShow">
        {{ $route.meta.lang ? $t($route.meta.lang) : $route.meta.title }}
      </span>
      <slot name="title"></slot>
    </div>
    <div class="nav-right">
      <template v-if="langShow">
        <Language />
      </template>
      <slot name="right"> </slot>
    </div>
  </div>
</template>
<script>
import logo from '@/assets/img/neologo.png'

export default {
  name: "TopNav",
  props: {
    bgColor: {
      type: String,
      reqire: false,
      default: ''
    },
    color: {
      type: String,
      reqire: false,
      default: '#333'
    },
    titleShow: {
      type: Boolean,
      reqire: false,
      default: () => (true)
    },
    backShow: {
      type: Boolean,
      reqire: false,
      default: () => (true)
    },
    langShow: {
      type: Boolean,
      reqire: false,
      default: false
    },
    icon: {
      type: String,
      reqire: false,
      default: ''
    },
    iconShow: {
      type: Boolean,
      reqire: false,
      default: false
    },
    iconSize: {
      type: [Number, Array],
      reqire: false,
      default: 24
    },
    showLogo: {
      type: Boolean,
      reqire: false,
      default: false
    }
  },
  data() {
    return {
      logo
    }
  },
  methods: {
    isBack() {
      this.$router.go(-1);
    }
  }
}
</script>
<style scoped lang="scss">
.top-nav {
  width: 100%;
  box-sizing: border-box;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: 56px;
  background: linear-gradient(120deg, rgba(10, 14, 28, 0.9), rgba(10, 14, 28, 0.82));
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(12px);

  .nav-left {
    position: absolute;

    .goback {
      width: 70px;
      height: 56px;

      i {
        font-size: 16px;
      }

      img {
        width: 28px;
      }
    }

    .logo {
      min-width: 70px;
      height: 56px;
      padding-left: 12px;
      padding-right: 8px;

      .logo-img {
        height: 28px;
        width: auto;
        object-fit: contain;
        filter: drop-shadow(0 6px 16px rgba(0, 0, 0, 0.35));
      }
    }
  }

  .nav-center {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);

    &>span {
      font-size: 15px;
      font-weight: 600;
      color: #e7ecff;
    }

    .nav-icon {
      margin-right: 8px;
    }
  }

  .nav-right {
    position: absolute;
    right: 12px;
  }
}
</style>

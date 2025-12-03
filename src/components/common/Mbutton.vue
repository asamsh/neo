<template>
  <div 
    @click="clickHandle" 
    @mousedown="handleMouseDown"
    class="mbutton" 
    :style="style"
    :class="[
      `mbutton__${size}`, 
      `mbutton__${type}`, 
      { 
        'mbutton__loading': loading, 
        'mbutton__disabled': disabled,
        'mbutton__effect-ripple': enableEffect && effectType === 'ripple',
        'mbutton__effect-scale': enableEffect && effectType === 'scale',
        'mbutton__effect-glow': enableEffect && effectType === 'glow',
        'mbutton__effect-shrink': enableEffect && effectType === 'shrink',
        'mbutton__effect-bounce': enableEffect && effectType === 'bounce'
      }
    ]">
    <img v-if="loading" class="mbutton_loading"  src="@/assets/img/default/btn-spin.png" />
    <span v-else>{{ value || this.$t('lang.提交') }}</span>
    <slot class="btn-title"></slot>
    <!-- 波纹动效 -->
    <span 
      v-if="enableEffect && effectType === 'ripple'"
      v-for="(ripple, index) in ripples" 
      :key="index"
      class="ripple" 
      :style="{
        left: ripple.x + 'px',
        top: ripple.y + 'px',
        width: ripple.size + 'px',
        height: ripple.size + 'px'
      }"
    ></span>
  </div>
</template>

<script>
/**
 * 使用：<mbutton :loading="rechargeLoading" @click="handleSubmit()" />
 */
export default {
  name: "MButton",
  props: {
    value: {
      type: String,
      default: () => { }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: "primary" //  default（默认） |  primary（次重要） | none关闭背景  | hollow空心 | falls灰色(会强制设置颜色)
    },
    size: {
      type: String,
      default: "middel" // small | default | small
    },
    boxShadow: {

    },
    borderColor: {
      type: String,
      default: 'var(--similar-color)'
    },
    // 是否启用点击动效（默认开启）
    enableEffect: {
      type: Boolean,
      default: true
    },
    // 点击动效类型：ripple（波纹，默认）| scale（缩放）| glow（发光）| shrink（收缩）| bounce（弹跳）
    effectType: {
      type: String,
      default: 'ripple' // ripple | scale | glow | shrink | bounce
    }
  },
  computed: {
    style() {
      // const mar = this.mar.split(" ").filter(x => x);
      // const pad = this.pad.split(" ").filter(x => x);
      // const radius = this.radius.split(" ").filter(x => x);
      let style = {
        // padding: pad.map(n => px2rem(`${n}px`)).join(' '),
        // margin: mar.map(n => px2rem(`${n}px`)).join(' '),
        margin: '10rpx',
      }
      return style
    },
  },
  data() {
    return {
      ripples: [] // 波纹数组
    };
  },
  methods: {
    clickHandle() {
      if (!this.disabled && !this.loading) {
        this.$emit("submit");
      } else {
        console.log("操作太快");
      }
    },
    handleMouseDown(event) {
      if (!this.enableEffect || this.disabled || this.loading) return;
      
      // 根据动效类型执行不同的处理
      if (this.effectType === 'ripple') {
        this.createRipple(event);
      }
      // 其他动效类型通过 CSS 类实现，不需要 JS 处理
    },
    createRipple(event) {
      const button = event.currentTarget;
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = event.clientX - rect.left - size / 2;
      const y = event.clientY - rect.top - size / 2;
      
      const ripple = {
        x,
        y,
        size: size
      };
      
      this.ripples.push(ripple);
      
      // 动画结束后移除波纹
      setTimeout(() => {
        const index = this.ripples.indexOf(ripple);
        if (index > -1) {
          this.ripples.splice(index, 1);
        }
      }, 600);
    }
  }
};
</script>

<style lang="scss" >
@use '@/assets/styles/base.scss' as *;

.mbutton {
  box-sizing: border-box;
  padding: 0 28px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: linear-gradient(120deg, rgba(14, 165, 233, 0.85), rgba(34, 211, 238, 0.9));
  box-shadow: 0 12px 30px rgba(34, 211, 238, 0.25), 0 10px 25px rgba(0, 0, 0, 0.45);
  border-radius: 16px;
  font-size: 14px;
  color: #f8fbff;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  line-height: 1;
  position: relative;
  overflow: hidden; // 确保波纹不会溢出
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover:not(&__disabled):not(&__loading) {
    transform: translateY(-1px) scale(1.01);
    box-shadow: 0 18px 40px rgba(34, 211, 238, 0.35), 0 10px 30px rgba(0, 0, 0, 0.5);
    opacity: 0.97;
  }
  
  &:active:not(&__disabled):not(&__loading) {
    transform: translateY(0px) scale(0.99);
    box-shadow: 0 12px 24px rgba(34, 211, 238, 0.2);
  }
  
  // 波纹动效（默认）- 通过 JS 创建的 ripple 元素实现，无需额外 CSS
  
  // 缩放动效
  &__effect-scale {
    &:active:not(&__disabled):not(&__loading) {
      transform: scale(0.95);
      transition: transform 0.1s ease;
    }
  }
  
  // 发光动效
  &__effect-glow {
    &:active:not(&__disabled):not(&__loading) {
      box-shadow: 0px 0px 20px 5px rgba(35, 97, 254, 0.6);
      transition: box-shadow 0.2s ease;
    }
  }
  
  // 收缩动效
  &__effect-shrink {
    &:active:not(&__disabled):not(&__loading) {
      transform: scale(0.92) translateY(1px);
      transition: transform 0.15s ease;
    }
  }
  
  // 弹跳动效
  &__effect-bounce {
    &:active:not(&__disabled):not(&__loading) {
      animation: bounce-effect 0.4s ease;
    }
  }

  &__primary,
  &__default {
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.95), rgba(34, 211, 238, 0.9));
    color: #f8fbff;
  }

  &__hollow {
    border: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.04);
    white-space: nowrap;
    color:  var(--font-color1);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  }

  &__danger {
    background: linear-gradient(135deg, rgba(248, 113, 113, 0.95), rgba(239, 68, 68, 0.9));
    border-color: rgba(248, 113, 113, 0.45);
    box-shadow: 0 12px 30px rgba(248, 113, 113, 0.25), 0 10px 25px rgba(0, 0, 0, 0.45);
  }

  &__small {
    height: 36px;
    padding: 0 16px;
    font-size: 12px;
  }

  &__middel {
    height: 48px;
  }

  &__warn {
    background: #e4ac28;
  }

  &__disabled {
    -webkit-filter: grayscale(95%);
    filter: grayscale(95%);
    cursor: not-allowed !important;
    pointer-events: none;
  }

  &__loading {
    filter: grayscale(0.5);
  }

  &_loading {
    position: relative;
    top: 0px;
    left: 0px;
    height: 16px;
    width: 16px;
    display: inline-block;
    padding: 2px;
    animation: rotate360 1s infinite linear;
  }

  span {
    display: inline-block;
    line-height: 1;
  }
  
  // 波纹动效
  .ripple {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.6);
    transform: scale(0);
    animation: ripple-animation 0.6s ease-out;
    pointer-events: none;
  }
}

@keyframes ripple-animation {
  to {
    transform: scale(4);
    opacity: 0;
  }
}

@keyframes rotate360 {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes bounce-effect {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(0.9);
  }
  100% {
    transform: scale(1);
  }
}
</style>

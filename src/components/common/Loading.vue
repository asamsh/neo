<template>
  <div :class="[type ? 'global' : 'part']">
    <!-- 引入 vue loaders -->
    <!-- <vue-loaders class="load" :name="loadersType[1]" :color="color"></vue-loaders> -->
    <vue-loaders-ball-beat class="load" :color="color"></vue-loaders-ball-beat>
  </div>
</template>

<script>
export default {
  name: "AppLoading",
  data() {
    return {
      color: 'var(--similar-color)',
      loadersType: [
        "ball-beat",
        "ball-clip-rotate-multiple",
        "ball-clip-rotate-pulse",
        "ball-clip-rotate",
        "ball-grid-beat",
        "ball-grid-pulse",
        "ball-pulse-rise",
        "ball-pulse-sync",
        "ball-pulse",
        "ball-rotate",
        "ball-scale-multiple",
        "ball-scale-ripple-multiple",
        "ball-scale-ripple",
        "ball-scale",
        "ball-spin-fade-loader",
        "ball-triangle-path",
        "ball-zig-zag-deflect",
        "ball-zig-zag",
        "cube-transition",
        "line-scale-party",
        "line-scale-pulse-out-rapid",
        "line-scale-pulse-out",
        "line-scale",
        "line-spin-fade-loader",
        "pacman",
        "semi-circle-spin",
        "square-spin",
        "triangle-skew-spin"
      ],

    };
  },
  props: {
    type: {
      type: Boolean,
      default: () => {
        return true; //  true 全局   false 局部
      },
    }
  }
};
</script>

<style scoped lang="scss">
.global {
  position: fixed;
  top: 0px;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 100;

  /*background: linear-gradient(top,#230672, #0a0b52 );*/
  /*background: -webkit-linear-gradient(top,#230672, #0a0b52); !* Safari 5.1 - 6.0 *!*/
  /*background: -o-linear-gradient(top,#230672, #0a0b52); !* Opera 11.1 - 12.0 *!*/
  /*background: -moz-linear-gradient(top,#230672, #0a0b52); !* Firefox 3.6 - 15 *!*/
  /*background: linear-gradient(top,#230672, #0a0b52); !* 标准的语法 *!*/
  .load {
    position: relative;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(0.8);
    text-align: center;
    display: block !important;
  }

  .load>p>img {
    width: 100px;
    /*flex: 1;*/
  }

  .load>span {
    position: relative;
    top: -25px;
    color: #4671ea;
    left: -10px;
  }


}

.part {
  padding: 30px 0px;
}

:deep(.ball-beat) {
  &>div {
    width: 12px;
    height: 12px;
  }
}
</style>

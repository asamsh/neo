<template>
  <div class="part">
    <vue-loaders-ball-beat class="load" :name="loadersType[3]" :color="color" scale="0.8"></vue-loaders-ball-beat>
    <!-- <vue-loaders class="load" :name="loadersType[3]" :color="color"></vue-loaders> -->
  </div>
</template>

<script>
export default {
  name: "LoadingSmall",
  data() {
    return {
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
    color: {
      type: String,
      default: 'var(--similar-color)'
    },
  }
};
</script>

<style scoped lang="scss">
.part {
  display: inline-block;
  .load {
    ::v-deep() div {
      width: 10px !important;
      height: 10px !important;
    }
  }
}
</style>

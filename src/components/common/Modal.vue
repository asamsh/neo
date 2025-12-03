<template>
    <Transition name="fade">
      <div id="model" v-show="show" @click="close" class="model_01">
        <transition :name="transitionname">
          <div :class="classes" v-show="show" @click.stop="">
            <div :class="className">
              <slot></slot>
            </div>
          </div>
        </transition>
      </div>
    </Transition>
</template>

<script>
export default {
  name: "modal",
  computed: {
    transitionname() {
      let names;
      if (this.direction == "bottom") names = "listFade";
      if (this.direction == "middle") names = "model";
      return names;
    },
    classes() {
      return {
        "bottom-box": this.direction == "bottom",
        "middle-box": this.direction == "middle",
        "top-box": this.direction == "top"
      };
    }
  },
  watch: {
    show(val) {
      return;
      if (val) {
        document.addEventListener("backbutton", this.close(), false);//绑定退出事件
      } else {
        document.removeEventListener("backbutton", this.close(), true);//绑定退出事件
      }
    },
  },
  props: {
    direction: {
      type: String,
      default: "middle"
      //  top  bottom  left right  middle
    },
    show: {
      type: Boolean,
      default: false
    },
    className: {
      type: String,
      default: ""
    }
  },
  mounted() {
  },
  methods: {
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>

<style lang="scss">
/*遮罩*/
.model_01 {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, .5);
  z-index: 2000;
  /* 使用 CSS 阻止滚动，避免被动事件监听器警告 */
  overscroll-behavior: contain;
  touch-action: none;
}
/*顶部弹出*/
.top-box {
  width: 100%;
  box-sizing: border-box;
  background: #fff;
  position: absolute;
  top: 0;
  transition: all 0.4s;
  z-index: 99999;
  // @include borderRadius(18px);
  overflow: hidden;
}
/*底部弹出*/
.bottom-box {
  width: 100%;
  box-sizing: border-box;
  background: #0e0e0e;
  position: fixed;
  bottom: 0;
  transition: all 0.4s;
  z-index: 99999;
  // @include borderRadius(18px 18px 0 0);
  overflow: hidden;
}
/*中部*/
.middle-box {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 85%;
  background-color: #fff;
  text-align: center;
  border-radius: 8px;
  font-size: 18px;
  color: #606266;
  // @include borderRadius(10px);
  overflow: hidden;
}

</style>

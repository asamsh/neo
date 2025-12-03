<template>
  <transition name="slide-top">
    <section id="message" v-if="msgOueue.length > 0">
      <transition-group name="slide-top">
        <div class="message" v-for="item in msgOueue" :key="item.uid" :style="'color:' +
          item.config.color +
          ';background:' +
          item.config.background +
          ';border:1px solid ' +
          item.config.borderColor +
          ';'
          ">
          <span class="message-icons" :class="item.config.icon"></span>
          <div class="messagebox">{{ item.config.content }}</div>
        </div>
      </transition-group>
    </section>
  </transition>
</template>

<script>
export default {
  name: 'message',
  data() {
    return {
      cont: '',
      msgOueue: [],
      config: {
        uid: "",
        content: "内容", // 内容
        background: "#909399",
        color: "#303133",
        borderColor: "#303133",
        icon: "el-icon-info",
      },
    };
  },
  methods: {
    // 关闭方法 - 移除指定 UID 的消息，如果不指定则移除第一个
    onClose(uid) {
      if (!this.msgOueue || this.msgOueue.length === 0) return
      
      if (uid !== undefined && uid !== null) {
        // 移除指定 UID 的消息（支持字符串和数字类型）
        const index = this.msgOueue.findIndex(item => {
          // 支持字符串和数字类型的比较
          return String(item.uid) === String(uid) || Number(item.uid) === Number(uid)
        })
        if (index > -1) {
          this.msgOueue.splice(index, 1)
        }
      } else {
        // 移除第一个消息
        this.msgOueue.shift()
      }
    },
  },
};
</script>

<style scoped>
#message {
  width: 100%;
  position: fixed;
  top: 40px;
  left: 0px;
  height: auto;
  z-index: 9999;
  pointer-events: none;
  /* 允许点击穿透 */
  /* will-change: transform; */
}

.message {
  margin: 0 auto;
  width: 88%;
  max-width: 500px; /* PC模式下最大宽度 */
  min-height: 30px;
  box-sizing: border-box;
  padding: 8px 12px;
  border-radius: 10px;
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  pointer-events: auto;
  /* 恢复点击事件 */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  /* 添加阴影，增强可见性 */
}

.message-icons {
  display: inline-block;
  font-size: 14px;
}

.messagebox {
  width: 100%;
  height: 100%;
  display: inline-block;
  margin-left: 24px;
  font-size: 14px;
  line-height: 40px;
}

.slide-top-enter-active,
.slide-top-leave-active {
  /* will-change: transform; */
  transition: all 0.8s;
}

.slide-top-enter {
  overflow: hidden;
  opacity: 0;
  transform: translateY(-100%);
  height: 0;
  margin-bottom: 0;
  padding: 0;
  width: 0;
}

.slide-top-leave-to {
  overflow: hidden;
  opacity: 0;
  transform: translateY(-100%);
  height: 0;
  margin-bottom: 0;
  padding: 0;
  width: 0;
}
</style>
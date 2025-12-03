<template>
  <div class="wait" :class="{ model: model }">
    <!-- 样式一      -->
    <section v-if="type == 1" class="waitStyle01">
      <div class="spinner">
        <div class="spinner-container container1">
          <div class="circle1"></div>
          <div class="circle2"></div>
          <div class="circle3"></div>
          <div class="circle4"></div>
        </div>
        <div class="spinner-container container2">
          <div class="circle1"></div>
          <div class="circle2"></div>
          <div class="circle3"></div>
          <div class="circle4"></div>
        </div>
        <div class="spinner-container container3">
          <div class="circle1"></div>
          <div class="circle2"></div>
          <div class="circle3"></div>
          <div class="circle4"></div>
        </div>
      </div>
      <p>
        {{ $t("lang.正在等待链上确认") }}
      </p>
    </section>
    <!-- 样式二 -->
    <section v-if="type == 2" class="waitStyle02">
      <div>
        <img src="@/assets/img/default/shalou.png" alt="" />
        <p>{{ $t("lang.正在等待链上确认") }}...</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
defineProps({
  model: {
    type: Boolean,
    require: false,
    default: true,
  }
})
const type = ref(1)
</script>
<style lang='scss' scoped>
.wait {
  position: fixed;
  top: 0px;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 98999999;
  transition: all 0.4s;
}

.model {
  background-color: rgba(0, 0, 0, 0.5);
}

.waitStyle02 {
  margin: 0 auto;
  width: 85%;
  display: flex;
  display: -o-flex;
  display: -ms-flex;
  display: -moz-flex;
  display: -webkit-flex;
  align-items: center;
  background-color: #fff;
  background-size: 100% 100%;
  background-repeat: no-repeat;
  position: relative;
  border-radius: 30px;
  top: 30%;

  &>div {
    flex: 1;
    display: flex;
    display: -o-flex;
    display: -ms-flex;
    display: -moz-flex;
    display: -webkit-flex;
    align-items: center;
    padding: 40px 0px;
    flex-direction: column;

    &>img {
      width: 200px;
      height: 200px;
      margin-top: 40px;
      margin-bottom: 0px;
    }

    &>p {
      padding-top: 20px;
      font-size: 13px;
      color: rgb(66, 66, 66);
    }
  }
}

.waitStyle01 {
  width: 95%;
  box-sizing: border-box;
  max-width: 600px;
  margin: 50px auto;
  border-radius: 8px;
  padding: 18px 30px;
  background-color: #fff;
  display: flex;
  display: -o-flex;
  display: -ms-flex;
  display: -moz-flex;
  display: -webkit-flex;
  align-items: center;

  //   justify-content: center;
  &>p {
    padding-left: 16px;
    font-size: 14px;
  }
}

// 样式1111111 start
.spinner {
  width: 15px;
  height: 15px;
  position: relative;
}

.container1>div,
.container2>div,
.container3>div {
  width: 3px;
  height: 3px;
  background-color: rgb(33, 138, 224);
  border-radius: 100%;
  position: absolute;
  -webkit-animation: bouncedelay 1.2s infinite ease-in-out;
  animation: bouncedelay 1.2s infinite ease-in-out;
  -webkit-animation-fill-mode: both;
  animation-fill-mode: both;
}

.spinner .spinner-container {
  position: absolute;
  width: 100%;
  height: 100%;
}

.container2 {
  -webkit-transform: rotateZ(45deg);
  transform: rotateZ(45deg);
}

.container3 {
  -webkit-transform: rotateZ(90deg);
  transform: rotateZ(90deg);
}

.circle1 {
  top: 0;
  left: 0;
}

.circle2 {
  top: 0;
  right: 0;
}

.circle3 {
  right: 0;
  bottom: 0;
}

.circle4 {
  left: 0;
  bottom: 0;
}

.container2 .circle1 {
  -webkit-animation-delay: -1.1s;
  animation-delay: -1.1s;
}

.container3 .circle1 {
  -webkit-animation-delay: -1s;
  animation-delay: -1s;
}

.container1 .circle2 {
  -webkit-animation-delay: -0.9s;
  animation-delay: -0.9s;
}

.container2 .circle2 {
  -webkit-animation-delay: -0.8s;
  animation-delay: -0.8s;
}

.container3 .circle2 {
  -webkit-animation-delay: -0.7s;
  animation-delay: -0.7s;
}

.container1 .circle3 {
  -webkit-animation-delay: -0.6s;
  animation-delay: -0.6s;
}

.container2 .circle3 {
  -webkit-animation-delay: -0.5s;
  animation-delay: -0.5s;
}

.container3 .circle3 {
  -webkit-animation-delay: -0.4s;
  animation-delay: -0.4s;
}

.container1 .circle4 {
  -webkit-animation-delay: -0.3s;
  animation-delay: -0.3s;
}

.container2 .circle4 {
  -webkit-animation-delay: -0.2s;
  animation-delay: -0.2s;
}

.container3 .circle4 {
  -webkit-animation-delay: -0.1s;
  animation-delay: -0.1s;
}

@-webkit-keyframes bouncedelay {

  0%,
  80%,
  100% {
    -webkit-transform: scale(0);
  }

  40% {
    -webkit-transform: scale(1);
  }
}

@keyframes bouncedelay {

  0%,
  80%,
  100% {
    transform: scale(0);
    -webkit-transform: scale(0);
  }

  40% {
    transform: scale(1);
    -webkit-transform: scale(1);
  }
}

// 样式1111111 end
</style>
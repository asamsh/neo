<template>
  <div class="actionbar">
    <a href="" v-for="(item,index) in routerArr" :key="index" @click="$goNext(item.name)">
      <dl>
        <dt>
          <img v-if="$route.name == item.name" :src="item.img_01" />
          <img v-else :src="item.img_02" />
        </dt>
        <dd :class="{ active: $route.name == item.name }">
          {{ item.title_zhcn }}
        </dd>
      </dl>
    </a>
  </div>
</template>

<script>
export default {
  name: "actionbar",
  data() {
    return {
      routerArr: [
        {
          name: "home",
          title_zhcn: "首页",
          title_en: "Home",
          img_01: require(""),
          img_02: require("")
        },
        {
          name: "mine",
          title_zhcn: "我的",
          title_en: "my",
          img_01: require(""),
          img_02: require("")
        }
      ]
    };
  },
  computed: {},
  watch: {},
  methods: {}
};
</script>

<style lang='scss' scoped>
.actionbar {
  display: flex;
  width: 100%;
  height: 113px;
  /*position: fixed;*/
  left: 0;
  bottom: 0;
  z-index: 99;
  background: #333e46;
  -webkit-border-radius: 3px 3px 0 0;
  -moz-border-radius: 3px 3px 0 0;
  border-radius: 3px 3px 0 0;
  box-shadow: 0 0 10px 0 hsla(0, 6%, 58%, 0.6);

  .active {
    color: #28d0fe !important;
  }

  a {
    height: 100%;
    flex: 1;
    text-decoration: none;
    color: #b7c2cb;

    dl {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      position: relative;

      dt {
       display: flex;
        justify-content: center;
        flex-direction: column;
        flex: 1.5;

        i {
          margin-top: 12px;
          font-size: 46px;
        }
      }

      dd {
        flex: 1;
        font-size: 24px;
        -webkit-font-smoothing: none;
      }

      img {
        width: 42px;
        height: 42px;
      }
    }

    .vipenjoy_bg {
      position: absolute;
      top: -26px;
      height: 26px;
      overflow: hidden;

      span {
        display: block;
        width: 120px;
        height: 120px;
        background: #fff;
        box-shadow: 0 0 4px 0 rgba(154, 141, 141, 0.6);
        border-radius: 200px;
        position: relative;
        top: 2px;
      }
    }
  }
}
</style>

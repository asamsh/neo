<template>
  <div class="langBox flex">
    <!-- 点击切换 -->
    <template v-if="langType == 1">
      <div v-for="item in langArr" :key="item.lang">
        <p v-if="item.lang != locales" class="languageBox flex jc-flex-end" @click.stop="cueLocale(item.lang)">
          <span style="display: contents;">{{ item.name }}</span>
          <Micon type="iconyuyan" class="ml-4" />
        </p>
      </div>
    </template>
    <!-- 底部弹出框切换 -->
    <template v-if="langType == 2">
      <span class="languagetip flex-1 flex-between" @click="languageShow = true">
        {{ locales == "en-US" ? "English" : locales == "zh-CN" ? "简体中文" : '繁体中文' }}
        <i class="iconfont iconjinru ml-12" :class="languageShow == true ? 'arrow_up' : ''"></i>
      </span>
      <Modal class="language" v-model:show="languageShow" direction="bottom">
        <transition name="listFade">
          <ul v-show="languageShow">
            <template v-for="item in langArr" :key="item.lang">
              <li @click="cueLocale(item.lang)" :class="locales == item.lang ? 'active' : ''">
                {{ item.name }}
              </li>
            </template>
          </ul>
        </transition>
        <transition name="listFade" enter-active-class="animated fadeInUp">
          <p v-show="languageShow" @click="languageShow = false">
            {{ $t('lang.取消') }}
          </p>
        </transition>
      </Modal>
    </template>
    <!-- 中间弹框切换 -->
    <template v-if="langType == 3">
      <p class="langType3 flex jc-center ai-center" @click="languageShow = true">
        <Micon src="lang" :size="20" />
      </p>
      <Modal class="language" v-model:show="languageShow" direction="center">
        <ul v-show="languageShow" class="langType3Box">
          <template v-for="item in langArr" :key="item.lang">
            <li @click="cueLocale(item.lang)" :class="locales == item.lang ? 'active' : ''">
              {{ item.name }}
            </li>
          </template>
        </ul>
      </Modal>
    </template>
  </div>
</template>
<script lang="ts">
import { defineComponent, inject } from 'vue'
import { storeToRefs } from 'pinia';
import { setLocale } from "@/i18n/index"
import type { Language } from '@/store/modules/app/helper'
import { useAppStore } from "@/store/modules/app"
const AppStore = useAppStore()
const { setLanguage } = AppStore
const { language } = storeToRefs(AppStore)
type item = {
  name: string;
  lang: Language;
};
// const props = defineProps({
//   langType: {
//     type: Number,
//     default: 1
//   },
//   langArr: {
//     type: Array as unknown as PropType<item[]>,
//     default: () => [{ name: "中文", lang: "zh-CN" }],
//   },
// })
export default defineComponent({
  name: 'language',
  props: {
    langType: {
      type: Number,
      default: 1, // 1 点击切换（两种语言）     2  下拉选择切换 方式
    },
    color: {
      type: String,
      default: '$theme-color'
    }
  },
  setup(props) {
    const reload: any = inject('reload')
    const langArr = reactive<item[]>([
      // {
      //   name: '简体中文',
      //   lang: 'zh-CN'
      // },
      {
        name: '繁体中文',
        lang: 'zh-TW'
      },
      {
        name: 'English',
        lang: 'en-US'
      },
    ])
    const languageShow = ref(false)
    const locales = computed(() => {
      return language.value;
    })
    const cueLocale = (str: Language) => {
      console.log('langType,str', props.langType, str)
      reload()
      setLocale(str)
      setLanguage(str)
      languageShow.value = false
    }
    return { languageShow, reload, locales, cueLocale, langArr, ...props }
  }
})
</script>



<style scoped lang="scss">
.langBox {
  min-width: 60px;
}

.languagetip {
  font-size: 14px;
  font-family: PingFang SC;
  color: rgb(213, 204, 204);
  border: 1px solid rgba(255, 255, 255, 0.5);
  padding: 10px 20px;
  border-radius: 12px;

  .iconjinru {
    color: rgb(213, 204, 204);
    display: inline-block;
    transform: rotate(90deg);
    position: relative;
    bottom: 2px;
  }

  .arrow_up {
    transform: rotate(-90deg);
  }
}

.language {


  ul {
    transition: all 0.5s;
    width: 100%;
    margin: 0 auto;
    // @include borderRadius(18px);
    overflow: hidden;
    background-color: #0e0e0e !important;

    li {
      padding: 15px 0;
      text-align: center;
      font-size: 14px;
      color: #dcdcdc;
      line-height: initial;
    }

    li+li {
      border-top: 1px solid #302f2f;
    }

    .active {
      color: var(--similar-color);
    }
  }

  .fadeInUp {
    animation-duration: 0.65s;
  }

  p {
    transition: all 0.6s;
    width: 100%;
    // @include borderRadius(18px);
    padding: 15px 0;
    text-align: center;
    font-size: 14px;
    color: #ff3838;
    background-color: #0e0e0e !important;
    line-height: initial;
  }
}

.languageBox {
  height: 100%;

  span {
    font-size: 12px;
  }

  img {
    width: 18px;
    margin-left: 4px;
  }
}

.langType3 {
  width: 80px;
  height: 40px;
  background: #241507;
  border-radius: 21px;
  border: 1px solid #E79A3D;
  cursor: pointer;
}

.langType3Box {
  max-width: 600px;
  width: 120px;
  background-color: #0e0e0e !important;
  border: 2px solid rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);

  li {
    font-size: 14px;
    padding: 12px 0;

    &:hover {
      // background: #292933;
      cursor: pointer;
    }
  }
}
</style>

<template>
    <div class="mtb">
        <ul class="tabType1" v-if="tabType == 1">
            <li class=" ff-Futura" v-for="(item, index) in tabList" :key="index" :class="{ active: item.hasOwnProperty('idx') ? tabIdx == item.idx : index == tabIdx }" @click="changeIndex(index, item)">
                {{ item.name }}
            </li>
        </ul>
        <ul class="tabType2" v-if="tabType == 2">
            <li v-for="(item, index) in tabList" :key="index" :class="{ active: item.hasOwnProperty('idx') ? tabIdx == item.idx : index == tabIdx }" @click="changeIndex(index, item)">
                {{ item.name }}
            </li>
        </ul>
        <ul class="tabType3" v-if="tabType == 3">
            <li v-for="(item, index) in tabList" :key="index" :class="{ active: item.hasOwnProperty('idx') ? tabIdx == item.idx : index == tabIdx }" @click="changeIndex(index, item)">
                {{ item.name }}
            </li>
        </ul>
        <ul class="tabType4" v-if="tabType == 4">
            <li class=" ff-PingFangSC" v-for="(item, index) in tabList" :key="index" :class="{ active: item.hasOwnProperty('idx') ? tabIdx == item.idx : index == tabIdx }" @click="changeIndex(index, item)">
                {{ item.name }}
            </li>
        </ul>
    </div>
</template>
<script>
/**
 * 使用： <Mtab :tabList='tabList' :tabIdx='tabIdx' @change="tabIdx = $event" />
   data() {
      return {
        tabList: [
          {
            idx:1,
            name:''
          },
          {
            idx:2,
            name:''
          },
        ],
        tabIdx: 1,
      };
    },
 */
export default {
    name: 'Mttb',
    components: {},
    data() {
        return {};
    },
    props: {
        tabIdx: {
            default: 0,
            type: Number,
        },
        tabList: {
            default: [],
            type: Array,
        },
        tabType: {
            default: 1,
            type: Number,
        },
        fontSize: {
            default: '0',
            type: String,
        },
    },
    computed: {
        style() {
            return style;
        },
    },
    watch: {},
    methods: {
        changeIndex(index, item) {
            this.$emit('change', item.hasOwnProperty('idx') ? item.idx : index);
        },
    },
    created() {},
    mounted() {},
};
</script>
<style lang="scss" scoped>
/* 引入公共css类  */
// @import url()
.mtb {
    .tabType1 {
        display: flex;
        padding-bottom: 10px;
        li {
            margin: 0px 30px 0px 0px;
            padding-bottom: 5px;
            color: #f0f0f0;
            font-size: 18px;
            position: relative;
            text-align: center;
        }

        .active {
            color: var(--active-color) !important;
        }

        .active::after {
            position: absolute;
            content: '';
            width: 50%;
            height: 2px;
            bottom: 0px;
            left: 50%;
            transform: translate(-50%);
            background-color: var(--active-color);
        }
    }

    .tabType2 {
       display: flex;

        li {
            font-size: 14px;
            font-weight: bold;
            position: relative;
            background: #f3f7ff;
            border-radius: 50px;
            padding: 16px 30px;
            color: #999999;
        }

        .active {
            background: var(--active-color) !important;
            color: #fff !important;
        }

        li + li {
            margin-left: 16px;
        }
    }

    .tabType3 {
        background: #233241;
        // background: #18181F;
        padding: 4px 6px;
        border-radius: 6px;
        display: flex;

        li {
            color: #999999;
            border-radius: 6px;
            padding: 8px 12px;
            flex: 1;
            font-size: 14px;
            text-align: center;
            font-family: 'PingFang-SC-Medium';
        }

        .active {
            background: #59F9F3 !important;
            color: #0E1018 !important;
        }
    }
    .tabType4 {
        width: 200px;
        height: 42px;
        background: rgba(255, 255, 255, 0.06);
        border-radius: 21px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        padding-left: 4px;
        padding-right: 4px;
        box-sizing: border-box;
        display: flex;
        li {
            flex: 1;
            text-align: center;
            font-size: 14px;
            color: #fff;
        }
        li.active {
            width:100%;
            height: 34px;
            line-height: 34px;
            background: linear-gradient(293deg, #1375f9 0%, #2bfdac 100%);
            border-radius: 43px;
        }
    }
}
</style>

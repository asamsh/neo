<template>
    <p class="m-number" :style="{ color: color }">
        <span :style="p2" class="mr-2">{{ unit }}</span>
        <span :style="p1">{{ numArr[0] }}</span>
        <span :style="p2" v-if="Number(fill)" class="">.{{ numArr[1] }}</span>
    </p>
</template>

<script>
import { isArray } from '@/utils/validate';
export default {
    name: 'm-number',
    data() {
        return {};
    },
    props: {
        //单位
        unit: {
            type: String,
            default: '$',
        },
        //传入的价格
        value: {
            type: [String, Number],
            default: '0.00',
        },

        //是否显示小数点  默认显示
        fill: {
            type: [String, Number],
            default: 2,
        },
        //大小比例 数组形式
        size: {
            type: [Array, String, Number],
            default: () => [16, 13],
        },
        color: {
            type: String,
            default: '#FFF',
        },
        weight: {
            type: [String, Number],
            default: '500',
        },
    },
    watch: {},
    mounted() {},
    computed: {
        numArr() {
            let a = this.value.toString().split('.')[0];
            let b = this.$integer(this.value, Number(this.fill), true).split('.')[1];
            return [a, b];
        },
        p1() {
            const size = isArray(this.size) ? this.size[0] : this.size;
            return {
                'font-weight': this.weight,
                'font-size': size + 'px',
            };
        },
        p2() {
            const size = isArray(this.size) ? this.size[1] : this.size;
            return {
                'font-size': size + 'px',
            };
        },
    },
};
</script>

<style lang="scss">
.m-number {
}
</style>

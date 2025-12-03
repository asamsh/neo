<template>
    <svg aria-hidden="true" :style="styles" class="svgBox">
        <use :xlink:href="symbolId" :fill="color" />
    </svg>
</template>

<script>
import { defineComponent, computed } from 'vue';
import { isArray } from '@/utils/validate';
export default defineComponent({
    name: 'SvgIcon',
    props: {
        prefix: {
            type: String,
            default: 'icon',
        },
        name: {
            type: String,
            required: true,
        },
        color: {
            type: String,
            default: '#333',
        },
        size: {
            type: [Number, String, Array],
            default: 20,
        },
    },
    setup(props) {
        const symbolId = computed(() => `#${props.prefix}-${props.name}`);
        const styles = computed(() => {
            let width = 20,
                height = 20;
            if (isArray(props.size)) {
                width = props.size[0];
                height = props.size[1];
            } else {
                height = width = props.size.toString();
            }
            return `width: ${width}px; height:${height}px`;
        });
        return { symbolId, styles };
    },
});
</script>

<!-- 
  使用：<SvgIcon name="vue" size="200"></SvgIcon>
 -->

<style lang="scss" scoped>
.svgBox {
    display: grid;
}
</style>

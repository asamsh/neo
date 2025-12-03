<template>
  <div class="micon" :class="positionClass" :style="divStyle || containerStyle">
    <img :src="msrc" v-if="src" :style="imgStyle || imgStyleObject" alt="" />
    <i v-else :class="['iconfont', type]" :style="iconStyleObject"></i>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { isArray } from '@/utils/validate'
import { useStyleProps, type StyleProps } from './useStyleProps'

interface Props extends StyleProps {
  imgStyle?: Record<string, any> | null
  divStyle?: Record<string, any> | null
  rotate?: number
  type?: string
  src?: string
  size?: number | number[]
  // 位置参数
  align?: 'left' | 'center' | 'right'  // 水平对齐
  verticalAlign?: 'top' | 'center' | 'bottom'  // 垂直对齐
}

const props = withDefaults(defineProps<Props>(), {
  imgStyle: null,
  divStyle: null,
  rotate: 0,
  type: '',
  src: '',
  size: 20,
  align: 'center',  // 默认水平居中
  verticalAlign: 'center'  // 默认垂直居中
})

// 使用样式 composable
const { styleObject } = useStyleProps(props)

// 位置类名
const positionClass = computed(() => {
  const classes: string[] = []
  
  // 水平对齐
  if (props.align === 'left') {
    classes.push('align-left')
  } else if (props.align === 'right') {
    classes.push('align-right')
  } else {
    classes.push('align-center')
  }
  
  // 垂直对齐
  if (props.verticalAlign === 'top') {
    classes.push('vertical-top')
  } else if (props.verticalAlign === 'bottom') {
    classes.push('vertical-bottom')
  } else {
    classes.push('vertical-center')
  }
  
  return classes.join(' ')
})

// 容器样式（合并位置样式和原有样式）
const containerStyle = computed(() => {
  const styles: Record<string, string> = { ...styleObject.value }
  
  // 根据位置参数设置对齐方式
  if (props.align === 'left') {
    styles.justifyContent = 'flex-start'
  } else if (props.align === 'right') {
    styles.justifyContent = 'flex-end'
  } else {
    styles.justifyContent = 'center'
  }
  
  if (props.verticalAlign === 'top') {
    styles.alignItems = 'flex-start'
  } else if (props.verticalAlign === 'bottom') {
    styles.alignItems = 'flex-end'
  } else {
    styles.alignItems = 'center'
  }
  
  return styles
})

// 图片地址 - 优化版：直接构建 URL，不生成 68 个小文件
const msrc = computed(() => {
  if (!props.src) return ''
  
  // 直接使用 Vite 的 new URL 语法，运行时动态解析
  // 这样既支持动态路径，又不会为每个图片生成独立的 chunk
  try {
    return new URL(`../../assets/img/icon/${props.src}.png`, import.meta.url).href
  } catch (error) {
    console.warn(`Failed to load icon: ${props.src}`, error)
    return ''
  }
})

// 图片样式（用于 img 标签：width 和 height）
const imgStyleObject = computed(() => {
  const styles: Record<string, string> = {}

  if (isArray(props.size)) {
    const [width, height] = props.size as number[]
    styles.width = `${width}px`
    styles.height = `${height}px`
  } else {
    const size = `${props.size}px`
    styles.width = size
    styles.height = size
  }
  
  if (props.rotate) {
    styles.transform = `rotate(${props.rotate}deg)`
  }

  return styles
})

// 图标样式（用于 i 标签：font-size）
const iconStyleObject = computed(() => {
  const styles: Record<string, string> = {}

  if (isArray(props.size)) {
    const [, height] = props.size as number[]
    styles.fontSize = `${height}px`
  } else {
    styles.fontSize = `${props.size}px`
  }
  
  if (props.rotate) {
    styles.transform = `rotate(${props.rotate}deg)`
  }

  return styles
})
</script>

<style lang="scss" scoped>
.micon {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  // 水平对齐
  &.align-left {
    justify-content: flex-start;
  }
  &.align-center {
    justify-content: center;
  }
  &.align-right {
    justify-content: flex-end;
  }

  // 垂直对齐
  &.vertical-top {
    align-items: flex-start;
  }
  &.vertical-center {
    align-items: center;
  }
  &.vertical-bottom {
    align-items: flex-end;
  }

  img {
    display: block;
  }

  i {
    display: inline-block;
    text-align: center;
  }
}
</style>

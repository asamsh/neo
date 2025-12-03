/**
 * 样式 Props Composable
 * 替代旧的 mixins/index.js
 * 提供统一的样式属性系统
 */

import { computed } from 'vue'

export interface StyleProps {
  padding?: string | number
  margin?: string | number
  color?: string
  fontSize?: string | number
  bgColor?: string
  boxShadow?: string
  radius?: string | number
  border?: string
  width?: string | number
  height?: string | number
  minWidth?: string | number
  minHeight?: string | number
  maxWidth?: string | number
  maxHeight?: string | number
  overflow?: string
  display?: string
  flex?: string | number
  position?: string
  zIndex?: string | number
  top?: string | number
  bottom?: string | number
  left?: string | number
  right?: string | number
  transition?: string
}

/**
 * 将数值转换为带单位的字符串
 */
const addUnit = (value?: string | number, unit = 'px'): string => {
  if (!value && value !== 0) return ''
  if (typeof value === 'string') {
    // 如果已经有单位或是百分比，直接返回
    if (/px|rem|em|%|vh|vw/.test(value)) return value
  }
  return `${value}${unit}`
}

/**
 * 处理空格分隔的值（如 padding: "10 20"）
 */
const processSpacedValue = (value?: string | number, property?: string): string => {
  if (!value) return ''
  
  const strValue = String(value)
  const values = strValue.split(' ').filter(v => v).map(v => addUnit(v))
  
  if (values.length === 0) return ''
  return `${property}: ${values.join(' ')}`
}

/**
 * 样式 Props Composable
 */
export function useStyleProps(props: StyleProps) {
  const styleObject = computed(() => {
    const styles: Record<string, string> = {}
    
    // 处理空格分隔的属性
    if (props.padding) {
      const padding = String(props.padding).split(' ').filter(v => v).map(v => addUnit(v)).join(' ')
      styles.padding = padding
    }
    if (props.margin) {
      const margin = String(props.margin).split(' ').filter(v => v).map(v => addUnit(v)).join(' ')
      styles.margin = margin
    }
    if (props.radius) {
      const radius = String(props.radius).split(' ').filter(v => v).map(v => addUnit(v)).join(' ')
      styles.borderRadius = radius
    }
    
    // 颜色相关
    if (props.color) styles.color = props.color
    if (props.bgColor) styles.background = props.bgColor
    
    // 尺寸相关
    if (props.fontSize) styles.fontSize = addUnit(props.fontSize)
    if (props.width) styles.width = addUnit(props.width)
    if (props.height) styles.height = addUnit(props.height)
    if (props.minWidth) styles.minWidth = addUnit(props.minWidth)
    if (props.minHeight) styles.minHeight = addUnit(props.minHeight)
    if (props.maxWidth) styles.maxWidth = addUnit(props.maxWidth)
    if (props.maxHeight) styles.maxHeight = addUnit(props.maxHeight)
    
    // 布局相关
    if (props.display) styles.display = props.display
    if (props.flex) styles.flex = String(props.flex)
    if (props.overflow) styles.overflow = props.overflow
    
    // 定位相关
    if (props.position) styles.position = props.position
    if (props.top) styles.top = addUnit(props.top)
    if (props.bottom) styles.bottom = addUnit(props.bottom)
    if (props.left) styles.left = addUnit(props.left)
    if (props.right) styles.right = addUnit(props.right)
    if (props.zIndex) styles.zIndex = String(props.zIndex)
    
    // 装饰相关
    if (props.border) styles.border = props.border
    if (props.boxShadow) styles.boxShadow = props.boxShadow
    if (props.transition) styles.transition = props.transition
    
    return styles
  })
  
  // 返回样式字符串（兼容旧代码）
  const styleStr = computed(() => {
    const entries = Object.entries(styleObject.value)
    return entries.map(([key, value]) => {
      // 将 camelCase 转为 kebab-case
      const cssKey = key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)
      return `${cssKey}: ${value}`
    }).join('; ')
  })
  
  return {
    styleObject,
    styleStr
  }
}

/**
 * 定义通用的样式 Props
 * 用于组件的 defineProps
 */
export const styleProps = {
  padding: [String, Number],
  margin: [String, Number],
  color: String,
  fontSize: [String, Number],
  bgColor: String,
  boxShadow: String,
  radius: [String, Number],
  border: String,
  width: [String, Number],
  height: [String, Number],
  minWidth: [String, Number],
  minHeight: [String, Number],
  maxWidth: [String, Number],
  maxHeight: [String, Number],
  overflow: String,
  display: String,
  flex: [String, Number],
  position: String,
  zIndex: [String, Number],
  top: [String, Number],
  bottom: [String, Number],
  left: [String, Number],
  right: [String, Number],
  transition: String
} as const


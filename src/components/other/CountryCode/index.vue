<template>
  <div class="country-code" :class="{ 'mobile': isMobile, 'pc': isPc }">
    <!-- 选择器模式 - 底部弹出框 -->
    <div v-if="mode === 'select'" class="country-code-selector">
      <div class="selector-trigger" @click="openBottomSheet">
        <div v-if="selectedCountry" class="selected-country-info">
          <span class="country-flag-wrapper">
            <img v-if="useImageFlag" :src="getFlagUrl(selectedCountry.isoCode, 24)" :alt="selectedCountry.name"
              class="country-flag-img" @error="handleFlagError" />
            <span v-else class="country-flag">{{ selectedCountry.flag || '🌐' }}</span>
          </span>
          <span class="country-name-text">{{ selectedCountry.name }}</span>
          <span class="country-code-text">{{ selectedCountry.code }}</span>
        </div>
        <span v-else class="code placeholder">{{ placeholder }}</span>
        <Micon type="iconxiajiantou" :size="16" />
      </div>

      <!-- 底部弹出框（移动端）/ 居中弹窗（PC端） -->
      <Teleport to="body">
        <Transition :name="isMobile ? 'bottom-sheet' : 'modal'">
          <div v-if="showSelector" class="bottom-sheet-overlay" :class="{ 'pc-overlay': isPc }"
            @click="closeBottomSheet">
            <div class="bottom-sheet-container" :class="{ 'pc-container': isPc }"
              :style="isMobile ? { height: sheetHeight, maxHeight: sheetHeight } : {}" @click.stop>
              <!-- 标题栏 -->
              <div class="bottom-sheet-header">
                <h3 class="bottom-sheet-title">选择国家或地区</h3>
                <button class="close-btn" @click="closeBottomSheet">
                  <Micon type="iconguanbi" :size="20" />
                </button>
              </div>

              <!-- 搜索框 -->
              <div class="search-box">
                <Micon type="iconsousuo" :size="18" class="search-icon" />
                <input v-model="searchQuery" type="text" class="search-input" :placeholder="'请输入国家名或者区号'"
                  @input="handleSearch" />
              </div>

              <!-- 国家列表内容区域（包含常用国家和分组列表） -->
              <div class="country-content-wrapper" ref="listWrapperRef">
                <!-- 常用国家 -->
                <div v-if="!searchQuery.trim() && commonCountries.length > 0" class="common-countries">
                  <div class="section-title">常用</div>
                  <div class="common-list">
                    <div v-for="country in commonCountries" :key="country.isoCode" class="country-item"
                      :class="{ 'selected': selectedCountry?.code === country.code }" @click="selectCountry(country)">
                      <span class="country-flag-wrapper">
                        <img v-if="useImageFlag" :src="getFlagUrl(country.isoCode, 40)" :alt="country.name"
                          class="country-flag-img" @error="handleFlagError" />
                        <span v-else class="country-flag">{{ country.flag || '🌐' }}</span>
                      </span>
                      <div class="country-info">
                        <div class="country-name-en">{{ country.enName }}</div>
                        <div class="country-name">{{ country.name }}</div>
                      </div>
                      <span class="country-code-text">{{ country.code }}</span>
                    </div>
                  </div>
                </div>
                <!-- 国家列表容器 -->
                <div class="country-list-container">
                  <div class="country-list-wrapper">
                    <!-- 按字母分组显示 -->
                    <template v-if="!searchQuery.trim()">
                      <div v-for="group in groupedCountries" :key="group.letter" class="country-group">
                        <div class="group-header" :id="`letter-${group.letter}`" :data-letter="group.letter">
                          {{ group.letter }}
                        </div>
                        <div v-for="country in group.countries" :key="country.isoCode" class="country-item"
                          :class="{ 'selected': selectedCountry?.code === country.code }"
                          @click="selectCountry(country)">
                          <span class="country-flag-wrapper">
                            <img v-if="useImageFlag" :src="getFlagUrl(country.isoCode, 40)" :alt="country.name"
                              class="country-flag-img" @error="handleFlagError" />
                            <span v-else class="country-flag">{{ country.flag || '🌐' }}</span>
                          </span>
                          <div class="country-info">
                            <div class="country-name-en">{{ country.enName }}</div>
                            <div class="country-name">{{ country.name }}</div>
                          </div>
                          <span class="country-code-text">{{ country.code }}</span>
                        </div>
                      </div>
                    </template>
                    <!-- 搜索时显示平铺列表 -->
                    <template v-else>
                      <div v-for="country in filteredCountries" :key="country.isoCode" class="country-item"
                        :class="{ 'selected': selectedCountry?.code === country.code }" @click="selectCountry(country)">
                        <span class="country-flag-wrapper">
                          <img v-if="useImageFlag" :src="getFlagUrl(country.isoCode, 40)" :alt="country.name"
                            class="country-flag-img" @error="handleFlagError" />
                          <span v-else class="country-flag">{{ country.flag || '🌐' }}</span>
                        </span>
                        <div class="country-info">
                          <div class="country-name-en">{{ country.enName }}</div>
                          <div class="country-name">{{ country.name }}</div>
                        </div>
                        <span class="country-code-text">{{ country.code }}</span>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
              <!-- 右侧字母索引（固定在滚动容器右侧） -->
              <div v-if="!searchQuery.trim() && alphabetList.length > 0" class="alphabet-index" ref="alphabetIndexRef">
                <div v-for="letter in alphabetList" :key="letter" class="alphabet-item"
                  :class="{ 'active': currentLetter === letter }" @click.stop="scrollToLetter(letter)"
                  @touchend.stop="scrollToLetter(letter)">
                  {{ letter }}
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>
    </div>

    <!-- 查询模式 -->
    <div v-else class="country-code-query">
      <div class="query-header">
        <h2 class="title">{{ $t('lang.全球国家地区代码查询') || '全球国家/地区代码查询' }}</h2>
        <div class="search-box">
          <input v-model="searchQuery" type="text" class="search-input" :placeholder="$t('lang.搜索国家或地区') || '搜索国家或地区'"
            @input="handleSearch" />
          <Micon type="iconsousuo" :size="20" />
        </div>
      </div>

      <div class="query-table">
        <table>
          <thead>
            <tr>
              <th>{{ $t('lang.国际代码') || '国际代码' }}</th>
              <th>{{ $t('lang.国家或地区') || '国家或地区' }}</th>
              <th>{{ $t('lang.英文名称') || '英文名称' }}</th>
              <th>{{ $t('lang.电话代码') || '电话代码' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="country in filteredCountries" :key="country.code" @click="selectCountry(country)">
              <td>{{ country.isoCode }}</td>
              <td>
                <span class="country-flag-wrapper">
                  <img v-if="useImageFlag" :src="getFlagUrl(country.isoCode)" :alt="country.name"
                    class="country-flag-img" @error="handleFlagError" />
                  <span v-else class="country-flag">{{ country.flag || '🌐' }}</span>
                </span>
                {{ country.name }}
              </td>
              <td>{{ country.enName }}</td>
              <td>{{ country.code }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, Teleport, Transition, nextTick } from 'vue'
import { useResponsive } from '@/composables'
import Micon from '@/components/common/Micon.vue'
import { countryCodeList } from './countryCodeData.js'
import { getCountryFlagUrl } from './utils'

interface CountryCode {
  isoCode: string
  name: string
  enName: string
  code: string
  flag?: string
}

interface Props {
  mode?: 'select' | 'query'  // 选择器模式或查询模式
  modelValue?: string  // v-model 绑定的值（国家代码，如 +86）
  placeholder?: string
  useImageFlag?: boolean  // 是否使用图片图标（默认 true，使用 CDN 图片；false 使用 emoji）
  flagSize?: number  // 国旗图标高度尺寸（默认 24）
  flagFormat?: 'height' | 'size'  // 国旗图标格式（默认 'height'，使用固定高度格式 h24 等）
  sheetHeight?: string  // 底部弹出框高度（默认 '85vh'）
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'select',
  modelValue: '',
  placeholder: '+86',
  useImageFlag: true,
  flagSize: 24,
  flagFormat: 'height',
  sheetHeight: '85vh'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'change': [country: CountryCode]
}>()

const { isMobile, isPc } = useResponsive()
const showSelector = ref(false)
const searchQuery = ref('')
const countries = ref<CountryCode[]>(countryCodeList)
const listWrapperRef = ref<HTMLElement | null>(null)
const alphabetIndexRef = ref<HTMLElement | null>(null)
const currentLetter = ref('')
const isTouching = ref(false)

// 常用国家列表
const commonCountries = computed(() => {
  const commonCodes = ['CN', 'US', 'GB', 'JP', 'KR', 'SG', 'HK', 'TW', 'TH', 'VN', 'ID', 'MY', 'PH', 'IN', 'AU', 'CA', 'DE', 'FR', 'IT', 'ES']
  return countries.value.filter(c => commonCodes.includes(c.isoCode))
})

// 当前选中的国家
const selectedCountry = computed(() => {
  if (!props.modelValue) return null
  return countries.value.find(c => c.code === props.modelValue)
})

// 过滤后的国家列表（搜索时排除常用国家，显示完整列表）
const filteredCountries = computed(() => {
  if (!searchQuery.value.trim()) {
    // 无搜索时，排除常用国家（常用国家单独显示）
    const commonCodes = ['CN', 'US', 'GB', 'JP', 'KR', 'SG', 'HK', 'TW', 'TH', 'VN', 'ID', 'MY', 'PH', 'IN', 'AU', 'CA', 'DE', 'FR', 'IT', 'ES']
    return countries.value.filter(c => !commonCodes.includes(c.isoCode))
  }

  // 有搜索时，显示所有匹配的国家
  const query = searchQuery.value.trim()
  const queryLower = query.toLowerCase()

  // 如果搜索的是纯数字（电话代码），优先完全匹配
  const isPhoneCodeSearch = /^\+?\d+$/.test(query)
  const phoneCodeQuery = query.startsWith('+') ? query : `+${query}`

  const matched = countries.value.filter(country => {
    // 如果是电话代码搜索
    if (isPhoneCodeSearch) {
      // 完全匹配的电话代码
      if (country.code === phoneCodeQuery) {
        return true
      }
      // 也匹配包含该数字的代码（去掉 + 号后匹配）
      const codeWithoutPlus = country.code.replace('+', '')
      const queryWithoutPlus = phoneCodeQuery.replace('+', '')
      return codeWithoutPlus.includes(queryWithoutPlus)
    }

    // 普通搜索：匹配名称、英文名、ISO代码、电话代码
    return (
      country.name.toLowerCase().includes(queryLower) ||
      country.enName.toLowerCase().includes(queryLower) ||
      country.code.toLowerCase().includes(queryLower) ||
      country.isoCode.toLowerCase().includes(queryLower)
    )
  })

  // 如果是电话代码搜索，将完全匹配的放在最前面，并去重（如果有多个国家使用相同代码，只显示第一个）
  if (isPhoneCodeSearch) {
    const exactMatch = matched.find(c => c.code === phoneCodeQuery)
    if (exactMatch) {
      // 如果找到完全匹配，只返回完全匹配的结果
      return [exactMatch]
    }
    // 如果没有完全匹配，返回所有包含该数字的代码，但去重（相同代码只保留第一个）
    const seen = new Set<string>()
    return matched.filter(country => {
      if (seen.has(country.code)) {
        return false
      }
      seen.add(country.code)
      return true
    }).sort((a, b) => {
      // 按代码长度排序，较短的优先（更精确的匹配）
      return a.code.length - b.code.length
    })
  }

  return matched
})

// 按字母分组的国家列表
const groupedCountries = computed(() => {
  if (searchQuery.value.trim()) {
    // 搜索时不分组
    return []
  }

  const groups: Record<string, CountryCode[]> = {}
  const commonCodes = ['CN', 'US', 'GB', 'JP', 'KR', 'SG', 'HK', 'TW', 'TH', 'VN', 'ID', 'MY', 'PH', 'IN', 'AU', 'CA', 'DE', 'FR', 'IT', 'ES']

  // 使用所有国家（排除常用国家），按字母分组
  // 注意：这里应该使用 countries.value，而不是 filteredCountries.value
  // 因为 filteredCountries 在没有搜索时已经排除了常用国家
  const countriesToGroup = countries.value.filter(c => !commonCodes.includes(c.isoCode))

  countriesToGroup.forEach(country => {
    const firstLetter = country.enName.charAt(0).toUpperCase()
    if (/[A-Z]/.test(firstLetter)) {
      if (!groups[firstLetter]) {
        groups[firstLetter] = []
      }
      groups[firstLetter].push(country)
    }
  })

  // 转换为数组并按字母排序
  return Object.keys(groups)
    .sort()
    .map(letter => ({
      letter,
      countries: groups[letter].sort((a, b) => a.enName.localeCompare(b.enName))
    }))
})

// 字母索引列表（基于分组后的字母）
const alphabetList = computed(() => {
  return groupedCountries.value.map(g => g.letter)
})

// 滚动到指定字母
let scrollTimer: ReturnType<typeof setTimeout> | null = null
let lastScrollLetter = ''
let isFixingScrollPosition = false // 标记是否正在修正滚动位置
let isSlidingByIndex = false // 标记是否正在通过字母索引滑动
let touchScrollTimer: ReturnType<typeof setTimeout> | null = null // 触摸滑动防抖定时器
let finalTouchLetter = '' // 记录触摸滑动结束时的最终字母

const scrollToLetter = (letter: string) => {
  if (!listWrapperRef.value || !letter) {
    console.warn('scrollToLetter: 容器或字母无效', { container: !!listWrapperRef.value, letter })
    return
  }

  // 查找字母标题元素（group-header）- 在整个滚动容器中查找
  const targetHeader = listWrapperRef.value.querySelector(`#letter-${letter}`) as HTMLElement

  if (!targetHeader) {
    console.warn(`scrollToLetter: 找不到字母 ${letter} 对应的元素`)
    return
  }

  // 清除之前的定时器
  if (scrollTimer) {
    clearTimeout(scrollTimer)
    scrollTimer = null
  }

  const container = listWrapperRef.value
  const currentScrollTop = container.scrollTop
  
  // 计算目标元素相对于滚动容器的准确位置
  // 使用递归方法计算 offsetTop，确保无论从哪个方向滚动都能准确计算
  const getElementOffsetTopInContainer = (element: HTMLElement, container: HTMLElement): number => {
    let offsetTop = 0
    let current: HTMLElement | null = element
    
    // 向上遍历 DOM 树，累加所有的 offsetTop，直到找到滚动容器
    while (current && current !== container) {
      offsetTop += current.offsetTop
      current = current.offsetParent as HTMLElement | null
      
      // 防止无限循环
      if (!current || current === document.body || current === document.documentElement) {
        // 如果找不到容器，使用 getBoundingClientRect 作为备用
        const containerRect = container.getBoundingClientRect()
        const elementRect = element.getBoundingClientRect()
        return elementRect.top - containerRect.top + container.scrollTop
      }
    }
    
    return offsetTop
  }
  
  // 使用递归方法计算位置（适用于从任何方向滚动）
  let targetOffsetTop = getElementOffsetTopInContainer(targetHeader, container)
  
  // 验证计算结果是否合理
  if (targetOffsetTop < 0 || targetOffsetTop > container.scrollHeight) {
    // 如果计算结果不合理，使用 getBoundingClientRect 作为备用
    const containerRect = container.getBoundingClientRect()
    const targetRect = targetHeader.getBoundingClientRect()
    targetOffsetTop = targetRect.top - containerRect.top + currentScrollTop
  }
  
  // 计算偏移量，确保目标字母标题完全显示在视口顶部
  // 由于 group-header 使用了 sticky 定位（top: 0），滚动位置应该让标题刚好在容器顶部
  const currentIndex = alphabetList.value.indexOf(letter)
  let scrollOffset = 0 // 默认不偏移，让标题刚好在顶部
  
  if (currentIndex > 0) {
    // 如果有前一个字母，需要确保前一个字母标题完全不可见
    const prevLetter = alphabetList.value[currentIndex - 1]
    const prevHeader = container.querySelector(`#letter-${prevLetter}`) as HTMLElement
    
    if (prevHeader) {
      // 使用递归方法计算前一个字母的位置（不受当前滚动位置影响，更准确）
      let prevOffsetTop = getElementOffsetTopInContainer(prevHeader, container)
      
      // 验证计算结果是否合理
      if (prevOffsetTop < 0 || prevOffsetTop > container.scrollHeight) {
        // 如果计算结果不合理，使用 getBoundingClientRect 作为备用
        const containerRect = container.getBoundingClientRect()
        const prevRect = prevHeader.getBoundingClientRect()
        prevOffsetTop = prevRect.top - containerRect.top + currentScrollTop
      }
      
      const distance = targetOffsetTop - prevOffsetTop
      
      // 如果前一个字母标题距离很近，需要稍微向上滚动一点，确保前一个标题完全不可见
      // 但偏移量要小，确保目标标题完全显示
      if (distance < 50) {
        scrollOffset = 0 // 很小的偏移量，确保前一个标题完全不可见
      } else {
        scrollOffset = 0 // 不需要偏移
      }
    }
  } else {
    // 第一个字母（A），不需要偏移
    scrollOffset = 0
  }
  
  // 计算最终滚动位置：让目标字母标题刚好在容器顶部
  const targetScrollTop = Math.max(0, targetOffsetTop - scrollOffset)
  
  // 设置当前字母高亮
  currentLetter.value = letter

  // 执行滚动
  if (isTouching.value) {
    // 触摸滑动时立即滚动
    container.scrollTop = targetScrollTop
  } else {
    // 点击时平滑滚动
    container.scrollTo({
      top: targetScrollTop,
      behavior: 'smooth'
    })
    
    // 平滑滚动完成后，确保位置准确，防止向下滑动
    // 只在滚动完全停止后修正一次，避免多次修正导致跳动
    isFixingScrollPosition = true
    
    // 检测滚动停止，只在完全停止后修正一次
    let lastScrollTop = container.scrollTop
    let scrollStopCount = 0
    const maxScrollStopChecks = 3 // 连续检测 3 次滚动停止才认为真的停止
    
    const checkScrollStopped = () => {
      const currentScrollTop = container.scrollTop
      
      // 如果滚动位置没有变化，计数增加
      if (Math.abs(currentScrollTop - lastScrollTop) < 1) {
        scrollStopCount++
        
        // 连续检测到滚动停止，执行修正
        if (scrollStopCount >= maxScrollStopChecks) {
          const diff = Math.abs(currentScrollTop - targetScrollTop)
          
          // 只有在偏差较大时才修正（超过 5px），避免小偏差导致的跳动
          if (diff > 5) {
            // 使用 requestAnimationFrame 确保在下一帧修正，减少视觉跳动
            requestAnimationFrame(() => {
              container.scrollTop = targetScrollTop
              isFixingScrollPosition = false
            })
          } else {
            isFixingScrollPosition = false
          }
          return
        }
      } else {
        // 滚动还在进行，重置计数
        scrollStopCount = 0
        lastScrollTop = currentScrollTop
      }
      
      // 继续检测（最多检测 2 秒）
      setTimeout(() => {
        if (isFixingScrollPosition) {
          checkScrollStopped()
        }
      }, 150)
    }
    
    // 等待滚动动画开始后，开始检测滚动停止（平滑滚动通常需要 300-500ms）
    setTimeout(() => {
      checkScrollStopped()
      // 设置超时，确保即使检测失败也能清除标志（最多等待 2 秒）
      setTimeout(() => {
        if (isFixingScrollPosition) {
          isFixingScrollPosition = false
        }
      }, 2000)
    }, 200)
    
    // 延迟清除高亮
    scrollTimer = setTimeout(() => {
      if (currentLetter.value === letter) {
        currentLetter.value = ''
      }
      scrollTimer = null
    }, 800)
  }

  lastScrollLetter = letter
}

// 触摸/鼠标事件处理（用于字母索引滑动）
const getLetterFromPosition = (clientY: number) => {
  if (!alphabetIndexRef.value) return null

  const rect = alphabetIndexRef.value.getBoundingClientRect()
  const y = clientY - rect.top

  // 确保 y 在有效范围内
  if (y < 0 || y > rect.height) return null

  const itemHeight = rect.height / alphabetList.value.length
  const index = Math.floor(y / itemHeight)

  if (index >= 0 && index < alphabetList.value.length) {
    return alphabetList.value[index]
  }
  return null
}

const handleTouchStart = (event: TouchEvent) => {
  // CSS touch-action: none 已经阻止了默认行为，不需要 preventDefault
  event.stopPropagation()
  isTouching.value = true
  isSlidingByIndex = true // 标记开始滑动

  const touch = event.touches?.[0]
  if (touch) {
    const letter = getLetterFromPosition(touch.clientY)
    if (letter) {
      scrollToLetter(letter)
    }
  }
}

const handleTouchMove = (event: TouchEvent) => {
  if (!isTouching.value) return

  // CSS touch-action: none 已经阻止了默认行为，不需要 preventDefault
  event.stopPropagation()

  const touch = event.touches?.[0]
  if (touch) {
    const letter = getLetterFromPosition(touch.clientY)
    // 只有当字母改变时才滚动，避免频繁滚动导致位置不稳定
    if (letter && letter !== currentLetter.value) {
      // 清除之前的防抖定时器
      if (touchScrollTimer) {
        clearTimeout(touchScrollTimer)
        touchScrollTimer = null
      }
      
      // 立即记录当前字母，防止松开时丢失
      currentLetter.value = letter
      
      // 使用防抖，避免频繁滚动导致位置不稳定（触摸事件很频繁）
      touchScrollTimer = setTimeout(() => {
        scrollToLetter(letter)
        touchScrollTimer = null
      }, 16) // 约一帧的时间，减少频繁调用
    }
  }
}

const handleTouchEnd = (event: TouchEvent) => {
  // touchend 不需要 preventDefault，触摸已经结束
  event.stopPropagation()
  
  // 清除触摸滑动防抖定时器，如果有待处理的滚动，立即执行
  if (touchScrollTimer) {
    clearTimeout(touchScrollTimer)
    touchScrollTimer = null
  }
  
  // 获取最终触摸位置的字母
  const changedTouches = event.changedTouches?.[0]
  let finalLetter = currentLetter.value || lastScrollLetter
  
  if (changedTouches && listWrapperRef.value) {
    const letterAtEnd = getLetterFromPosition(changedTouches.clientY)
    if (letterAtEnd) {
      finalLetter = letterAtEnd
    }
  }
  
  // 记录最终字母
  finalTouchLetter = finalLetter
  
  // 先保持 isSlidingByIndex，防止 handleScroll 干扰
  // 清除触摸状态
  isTouching.value = false
  
  // 立即清除所有可能导致回跳的标志
  isFixingScrollPosition = false
  
  // 如果有最终字母，确保位置正确
  if (finalLetter && listWrapperRef.value) {
    // 使用和 scrollToLetter 相同的逻辑锁定最终位置
    const targetHeader = listWrapperRef.value.querySelector(`#letter-${finalLetter}`) as HTMLElement
    if (targetHeader) {
      const container = listWrapperRef.value
      // 计算最终位置
      let targetOffsetTop = 0
      let element: HTMLElement | null = targetHeader
      while (element && element !== container) {
        targetOffsetTop += element.offsetTop
        element = element.offsetParent as HTMLElement | null
        if (!element || element === document.body || element === document.documentElement) {
          break
        }
      }
      // 立即锁定最终位置，防止回跳
      container.scrollTop = Math.max(0, targetOffsetTop)
      // 确保高亮正确
      currentLetter.value = finalLetter
    }
  }
  
  // 延迟清除标志，确保滚动完全稳定
  setTimeout(() => {
    isSlidingByIndex = false
    lastScrollLetter = ''
    finalTouchLetter = ''
    // 延迟清除高亮
    setTimeout(() => {
      currentLetter.value = ''
    }, 300)
  }, 300) // 增加延迟时间，确保滚动完全稳定
}

// 鼠标事件处理（PC 端支持）
const handleMouseDown = (event: MouseEvent) => {
  event.preventDefault()
  event.stopPropagation()
  isTouching.value = true
  isSlidingByIndex = true // 标记开始滑动
  const letter = getLetterFromPosition(event.clientY)
  if (letter) {
    scrollToLetter(letter)
  }
}

const handleMouseMove = (event: MouseEvent) => {
  if (!isTouching.value) return
  event.preventDefault()
  const letter = getLetterFromPosition(event.clientY)
  if (letter && letter !== currentLetter.value) {
    scrollToLetter(letter)
  }
}

const handleMouseUp = (event: MouseEvent) => {
  event.preventDefault()
  event.stopPropagation()
  
  // 获取最终位置的字母（使用当前高亮的字母，这是滑动过程中最后设置的）
  const finalLetter = currentLetter.value || lastScrollLetter
  
  // 清除触摸状态
  isTouching.value = false
  
  // 在滑动过程中，位置已经通过 scrollToLetter 正确设置了
  // 松开时不需要重新计算位置，只需要确保标志正确，防止 handleScroll 干扰
  
  // 立即清除所有可能导致回跳的标志
  isFixingScrollPosition = false
  
  // 保持 isSlidingByIndex 一段时间，防止 handleScroll 在松开后立即触发并导致跳回
  setTimeout(() => {
    isSlidingByIndex = false
    // 清除 lastScrollLetter，防止任何回滚
    lastScrollLetter = ''
    // 延迟清除高亮，让用户看到最终位置
    setTimeout(() => {
      currentLetter.value = ''
    }, 300)
  }, 200) // 等待滚动稳定
}

// 搜索处理
const handleSearch = () => {
  // 搜索逻辑已在 computed 中处理
}

/**
 * 获取国家国旗图标 URL（使用工具函数）
 * @param isoCode ISO 国家代码（如 'CN', 'US'）
 * @param height 可选，图标高度，默认使用 props.flagSize
 * @returns 国旗图标 URL
 */
const getFlagUrl = (isoCode: string, height?: number): string => {
  return getCountryFlagUrl(isoCode, height || props.flagSize, props.flagFormat)
}

/**
 * 国旗图片加载失败时的处理（回退到 emoji）
 */
const handleFlagError = (event: Event) => {
  const img = event.target as HTMLImageElement
  // 如果图片加载失败，隐藏图片，显示 emoji
  if (img && img.parentElement) {
    img.style.display = 'none'
    // 从图片 URL 中提取 ISO 代码（支持 h{height} 和 {width}x{height} 两种格式）
    const urlMatch = img.src.match(/(?:h\d+|(\d+)x\d+)\/([a-z]{2})\.png/)
    if (urlMatch) {
      const isoCode = urlMatch[2].toUpperCase()
      const country = countries.value.find(c => c.isoCode === isoCode)
      if (country) {
        const emojiSpan = document.createElement('span')
        emojiSpan.className = 'country-flag'
        emojiSpan.textContent = country.flag || '🌐'
        img.parentElement.appendChild(emojiSpan)
      }
    }
  }
}

// 监听滚动，更新当前可见的字母
const handleScroll = () => {
  if (!listWrapperRef.value || searchQuery.value.trim()) return
  // 只在非触摸状态时更新，避免在触摸字母索引时干扰
  if (isTouching.value) return
  // 如果正在通过字母索引滑动，不更新高亮，避免干扰
  if (isSlidingByIndex) return
  // 如果正在修正位置，不更新高亮
  if (isFixingScrollPosition) return

  // 立即清除之前点击时设置的延迟清除定时器，确保滑动时能立即更新高亮
  if (scrollTimer) {
    clearTimeout(scrollTimer)
    scrollTimer = null
  }

  const container = listWrapperRef.value
  const containerRect = container.getBoundingClientRect()
  const headers = container.querySelectorAll('.group-header')
  const scrollTop = container.scrollTop

  // 找到当前最合适的活跃字母标题
  // 策略：找到当前粘在视口顶部的字母标题（由于 group-header 使用了 sticky 定位）
  let activeHeader: HTMLElement | null = null
  const viewportTop = containerRect.top
  const stickyThreshold = 80 // sticky 标题粘在顶部时，距离视口顶部的距离（考虑标题栏和搜索框）

  // 先尝试找到当前粘在顶部的标题（最准确）
  for (let i = headers.length - 1; i >= 0; i--) {
    const header = headers[i] as HTMLElement
    const headerRect = header.getBoundingClientRect()
    const headerTop = headerRect.top
    
    // 如果标题粘在视口顶部（sticky），它的 top 应该接近容器的 top
    // 考虑标题栏和搜索框的高度
    if (Math.abs(headerTop - viewportTop) < stickyThreshold && headerTop >= viewportTop - 10) {
      activeHeader = header
      break // 找到粘在顶部的标题，直接使用它
    }
  }

  // 如果没有找到粘在顶部的标题，找最后一个已经滚动到视口顶部或上方的标题
  if (!activeHeader) {
    let maxOffsetTop = -1
    for (let i = headers.length - 1; i >= 0; i--) {
      const header = headers[i] as HTMLElement
      // 使用 getBoundingClientRect 计算标题在滚动容器中的位置
      const headerRect = header.getBoundingClientRect()
      const headerOffsetTop = headerRect.top - containerRect.top + scrollTop
      
      // 如果标题已经滚动到视口顶部或上方（已经滚动过）
      if (headerOffsetTop <= scrollTop + 50) {
        // 选择已经滚动过且最接近当前滚动位置的标题
        if (headerOffsetTop > maxOffsetTop) {
          maxOffsetTop = headerOffsetTop
          activeHeader = header
        }
      }
    }
  }

  // 立即更新高亮：只显示当前可见的字母，立即清除之前的高亮（包括之前点击的字母）
  if (activeHeader) {
    const letter = activeHeader.getAttribute('data-letter')
    if (letter) {
      // 立即更新，确保只显示当前字母，覆盖之前点击时设置的高亮
      // 这样可以立即清除之前点击的字母（如 D）的高亮
      currentLetter.value = letter
    } else {
      // 如果没有获取到字母，清除高亮
      currentLetter.value = ''
    }
  } else {
    // 如果没有找到任何标题（比如在顶部常用国家区域），清除高亮
    // 这样可以避免旧的字母一直显示（包括之前点击的字母）
    currentLetter.value = ''
  }
}

// 添加字母索引事件监听器
const setupAlphabetIndexEvents = () => {
  if (!alphabetIndexRef.value) return

  // 使用 passive: true 提高性能（CSS touch-action: none 已经阻止了默认行为）
  alphabetIndexRef.value.addEventListener('touchstart', handleTouchStart, { passive: true })
  alphabetIndexRef.value.addEventListener('touchmove', handleTouchMove, { passive: true })
  alphabetIndexRef.value.addEventListener('touchend', handleTouchEnd, { passive: true })
  alphabetIndexRef.value.addEventListener('mousedown', handleMouseDown)
  alphabetIndexRef.value.addEventListener('mousemove', handleMouseMove)
  alphabetIndexRef.value.addEventListener('mouseup', handleMouseUp)
  alphabetIndexRef.value.addEventListener('mouseleave', handleMouseUp)
}

// 移除字母索引事件监听器
const removeAlphabetIndexEvents = () => {
  if (!alphabetIndexRef.value) return

  alphabetIndexRef.value.removeEventListener('touchstart', handleTouchStart)
  alphabetIndexRef.value.removeEventListener('touchmove', handleTouchMove)
  alphabetIndexRef.value.removeEventListener('touchend', handleTouchEnd)
  alphabetIndexRef.value.removeEventListener('mousedown', handleMouseDown)
  alphabetIndexRef.value.removeEventListener('mousemove', handleMouseMove)
  alphabetIndexRef.value.removeEventListener('mouseup', handleMouseUp)
  alphabetIndexRef.value.removeEventListener('mouseleave', handleMouseUp)
}

// 打开底部弹出框
const openBottomSheet = () => {
  showSelector.value = true
  // 阻止 body 滚动
  document.body.style.overflow = 'hidden'
  // 等待 DOM 更新后添加滚动监听和字母索引事件
  setTimeout(() => {
    if (listWrapperRef.value) {
      listWrapperRef.value.addEventListener('scroll', handleScroll)
      // 不自动初始化当前字母，让用户滚动到对应位置时才高亮
    }
    // 设置字母索引事件监听器
    setupAlphabetIndexEvents()
  }, 100)
}

// 关闭底部弹出框
const closeBottomSheet = () => {
  showSelector.value = false
  searchQuery.value = ''
  currentLetter.value = ''
  // 移除滚动监听
  if (listWrapperRef.value) {
    listWrapperRef.value.removeEventListener('scroll', handleScroll)
  }
  // 移除字母索引事件监听器
  removeAlphabetIndexEvents()
  // 恢复 body 滚动
  document.body.style.overflow = ''
}

// 选择国家
const selectCountry = (country: CountryCode) => {
  emit('update:modelValue', country.code)
  emit('change', country)
  closeBottomSheet()
}

// 监听 ESC 键关闭
const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && showSelector.value) {
    closeBottomSheet()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleEscape)
  // 移除字母索引事件监听器
  removeAlphabetIndexEvents()
  // 确保恢复 body 滚动
  document.body.style.overflow = ''
})
</script>

<style lang="scss" scoped>
// 底部弹出框样式需要全局作用域，因为使用 Teleport 渲染到 body</style>

<style lang="scss">
// 底部弹出框全局样式
.bottom-sheet-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  justify-content: center;

  // PC模式：居中显示
  &.pc-overlay {
    align-items: center;
  }
}

.bottom-sheet-container {
  width: 100%;
  max-width: 100%;
  min-height: 400px;
  // 高度通过 :style 动态设置，默认 85vh
  background: #fff;
  border-radius: 20px 20px 0 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
  position: relative;

  // PC模式：居中弹窗样式
  &.pc-container {
    width: 90%;
    max-width: 600px;
    max-height: 80vh;
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    height: auto;
    min-height: 500px;
  }

  .bottom-sheet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 16px;
    border-bottom: 1px solid #f0f0f0;
    flex-shrink: 0; // 防止标题栏被压缩

    .bottom-sheet-title {
      font-size: 18px;
      font-weight: 600;
      color: #333;
      margin: 0;
    }

    .close-btn {
      background: none;
      border: none;
      padding: 4px;
      cursor: pointer;
      color: #666;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        color: #333;
      }
    }
  }

  .search-box {
    position: relative;
    padding: 16px;
    border-bottom: 1px solid #f0f0f0;
    flex-shrink: 0; // 防止搜索框被压缩
    box-sizing: border-box;
    display: flex;

    .search-icon {
      position: absolute;
      left: 28px;
      top: 50%;
      transform: translateY(-50%);
      color: #999;
      z-index: 1;
    }

    .search-input {
      flex: 1;
      height: 44px;
      padding: 0 16px 0 48px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      font-size: 14px;
      outline: none;
      background: #f5f5f5;
      transition: all 0.3s;

      &:focus {
        background: #fff;
        border-color: #2361fe;
      }

      &::placeholder {
        color: #999;
      }
    }
  }

  .country-content-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
    scroll-behavior: smooth; // 平滑滚动
    position: relative; // 为绝对定位的字母索引提供定位上下文
    min-height: 0; // 允许 flex 子元素收缩
  }

  .common-countries {
    padding: 16px;
    border-bottom: 8px solid #f5f5f5;
    flex-shrink: 0; // 防止常用国家区域被压缩
    overflow: visible; // 改为 visible，让内容正常显示

    .section-title {
      font-size: 14px;
      font-weight: 600;
      color: #666;
      margin-bottom: 12px;
    }

    .common-list {
      display: flex;
      flex-direction: column;
      gap: 0;
    }
  }

  .country-list-container {
    flex: 1;
    display: flex;
    position: relative; // 为绝对定位的字母索引提供定位上下文
    min-height: 0; // 允许 flex 子元素收缩
  }

  .country-list-wrapper {
    flex: 1;
    padding-right: 30px; // 为字母索引留出空间
    position: relative;
    min-height: 0; // 重要：允许 flex 子元素收缩

    // 优化滚动条样式
    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background: rgba(0, 0, 0, 0.2);
      border-radius: 2px;

      &:hover {
        background: rgba(0, 0, 0, 0.3);
      }
    }
  }

  // 右侧字母索引（相对于 bottom-sheet-container 绝对定位，固定在滚动容器右侧）
  .alphabet-index {
    position: absolute;
    right: 8px; // 距离右侧8px，避免紧贴边缘
    top: calc(56px + 60px + 4px); // 标题栏(56px) + 搜索框(60px) + 间距
    bottom: 8px; // 距离底部8px
    width: 30px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 8px 0;
    z-index: 1000; // 提高 z-index，确保在最上层
    pointer-events: auto;
    touch-action: none; // 防止默认触摸行为
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none; // 禁止长按菜单
    -webkit-tap-highlight-color: transparent; // 移除点击高亮
    background: rgba(255, 255, 255, 0.9); // 添加半透明背景，确保可见
    backdrop-filter: blur(4px); // 添加模糊效果

    .alphabet-item {
      font-size: 11px;
      color: #666;
      padding: 3px 6px;
      cursor: pointer;
      user-select: none;
      transition: all 0.15s;
      min-height: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      flex: 0 0 auto;
      pointer-events: auto; // 允许点击事件
      -webkit-tap-highlight-color: transparent;
      touch-action: none;

      &:hover,
      &.active {
        color: #2361fe;
        font-weight: 600;
        transform: scale(1.3);
        background: rgba(35, 97, 254, 0.1);
        border-radius: 4px;
      }

      &:active {
        color: #2361fe;
        background: rgba(35, 97, 254, 0.15);
      }
    }
  }

  .country-group {
    .group-header {
      position: sticky;
      top: 0;
      background: #f5f5f5;
      padding: 8px 16px;
      font-size: 14px;
      font-weight: 600;
      color: #666;
      z-index: 10;
      border-bottom: 1px solid #e0e0e0;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }
  }

  .country-item {
    display: flex;
    align-items: center;
    padding: 16px;
    cursor: pointer;
    transition: background 0.2s;
    border-bottom: 1px solid #f5f5f5;

    &:hover {
      background: #f5f5f5;
    }

    &:active {
      background: #e8e8e8;
    }

    &.selected {
      background: #e6f2ff;
    }

    .country-flag-wrapper {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;
      flex-shrink: 0;
    }

    .country-flag {
      font-size: 24px;
      line-height: 1;
    }

    .country-flag-img {
      width: 32px;
      height: 32px;
      object-fit: cover;
      border-radius: 50%;
      display: block;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    }

    .country-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;

      .country-name-en {
        font-size: 14px;
        color: #333;
        font-weight: 500;
      }

      .country-name {
        font-size: 12px;
        color: #999;
      }
    }

    .country-code-text {
      font-size: 14px;
      color: #666;
      font-weight: 500;
      margin-left: 8px;
    }
  }
}

// 移动端：底部弹出动画
.bottom-sheet-enter-active,
.bottom-sheet-leave-active {
  transition: opacity 0.3s ease;

  .bottom-sheet-container:not(.pc-container) {
    transition: transform 0.3s ease;
  }
}

.bottom-sheet-enter-from,
.bottom-sheet-leave-to {
  opacity: 0;

  .bottom-sheet-container:not(.pc-container) {
    transform: translateY(100%);
  }
}

// PC模式：居中弹窗动画
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;

  .bottom-sheet-container.pc-container {
    transition: transform 0.3s ease, opacity 0.3s ease;
  }
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;

  .bottom-sheet-container.pc-container {
    transform: scale(0.9);
    opacity: 0;
  }
}

// 移动端适配
@media (max-width: 768px) {
  .bottom-sheet-container {
    max-height: 85vh;
    border-radius: 16px 16px 0 0;
  }
}
</style>

<style lang="scss" scoped>
.country-code {
  position: relative;
  width: 100%;

  // 选择器模式
  .country-code-selector {
    position: relative;

    .selector-trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      background: #fff;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        border-color: var(--similar-color, #2361fe);
      }

      .code {
        font-size: 14px;
        color: #333;

        &.placeholder {
          color: #999;
        }
      }

      .selected-country-info {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: 1;
        min-width: 0; // 允许内容收缩

        .country-flag-wrapper {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .country-flag {
          font-size: 18px;
          line-height: 1;
        }

        .country-flag-img {
          width: 24px;
          height: 24px;
          object-fit: cover;
          border-radius: 50%;
          display: block;
        }

        .country-name-text {
          font-size: 14px;
          color: #333;
          flex: 1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .country-code-text {
          font-size: 14px;
          color: #666;
          font-weight: 500;
          flex-shrink: 0;
        }
      }
    }


    .selector-dropdown {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      margin-top: 4px;
      background: #fff;
      border: 1px solid #ddd;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      z-index: 1000;
      max-height: 300px;
      overflow: hidden;
      display: flex;
      flex-direction: column;

      .search-box {
        position: relative;
        padding: 12px;
        border-bottom: 1px solid #eee;

        .search-input {
          width: 100%;
          padding: 8px 32px 8px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
          outline: none;

          &:focus {
            border-color: var(--similar-color, #2361fe);
          }
        }

        .micon {
          position: absolute;
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
          color: #999;
        }
      }

      .country-list {
        flex: 1;
        overflow-y: auto;
        max-height: 250px;

        .country-item {
          display: flex;
          align-items: center;
          padding: 12px;
          cursor: pointer;
          transition: background 0.2s;
          border-bottom: 1px solid #f5f5f5;

          &:hover {
            background: #f5f5f5;
          }

          &.selected {
            background: #e6f2ff;
            color: var(--similar-color, #2361fe);
          }

          .country-flag-wrapper {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin-right: 8px;
            flex-shrink: 0;
          }

          .country-flag {
            font-size: 20px;
            line-height: 1;
          }

          .country-flag-img {
            width: 24px;
            height: 24px;
            object-fit: cover;
            border-radius: 50%;
            display: block;
          }

          .country-name {
            flex: 1;
            font-size: 14px;
            color: #333;
          }

          .country-code-text {
            font-size: 14px;
            color: #666;
            font-weight: 500;
          }
        }
      }
    }
  }

  // 查询模式
  .country-code-query {
    .query-header {
      margin-bottom: 24px;

      .title {
        font-size: 24px;
        font-weight: 600;
        color: #333;
        margin-bottom: 16px;
      }

      .search-box {
        position: relative;
        max-width: 400px;

        .search-input {
          width: 100%;
          padding: 12px 40px 12px 16px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 14px;
          outline: none;
          transition: all 0.3s;

          &:focus {
            border-color: var(--similar-color, #2361fe);
            box-shadow: 0 0 0 3px rgba(35, 97, 254, 0.1);
          }
        }

        .micon {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #999;
        }
      }
    }

    .query-table {
      overflow-x: auto;

      table {
        width: 100%;
        border-collapse: collapse;
        background: #fff;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

        thead {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

          th {
            padding: 16px;
            text-align: left;
            color: #fff;
            font-weight: 600;
            font-size: 14px;
            white-space: nowrap;
          }
        }

        tbody {
          tr {
            cursor: pointer;
            transition: background 0.2s;
            border-bottom: 1px solid #f0f0f0;

            &:hover {
              background: #f5f5f5;
            }

            &:last-child {
              border-bottom: none;
            }

            td {
              padding: 14px 16px;
              font-size: 14px;
              color: #333;

              .country-flag-wrapper {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                margin-right: 8px;
                vertical-align: middle;
              }

              .country-flag {
                font-size: 18px;
                line-height: 1;
              }

              .country-flag-img {
                width: 24px;
                height: 18px;
                object-fit: cover;
                border-radius: 2px;
                display: block;
              }
            }
          }
        }
      }
    }
  }

  // 移动端适配
  &.mobile {
    .country-code-selector {
      .selector-dropdown {
        max-height: 400px;
      }
    }

    .country-code-query {
      .query-header {
        .title {
          font-size: 20px;
        }
      }

      .query-table {
        table {
          font-size: 12px;

          thead th,
          tbody td {
            padding: 10px 8px;
          }
        }
      }
    }
  }
}
</style>


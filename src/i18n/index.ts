import type { App } from 'vue'
import { createI18n } from 'vue-i18n'
import zhCN from './zh_CN'
import zhTW from './zh_TW'
import enUS from './en_US'
import type { Language } from '@/store/modules/app/helper'
import { createStorage } from '@/utils/browser/storage'

// 获取本地记录
const Local_locale: Language = createStorage().get('appSetting')?.language // Local Storage
// const Cookie_locale = cookie.get('locale')  // Cookies
export const defaultLocale: Language = Local_locale || 'zh-TW'

// 使用 Vite 的环境变量（而不是 process.env.NODE_ENV）
const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';

const i18n = createI18n({
  // legacy: false,
  globalInjection: true, //全局生效$t
  locale: defaultLocale,
  // fallbackLocale: 'en-US',
  // allowComposition: true,
  messages: {
    'en-US': enUS,
    'zh-CN': zhCN,
    'zh-TW': zhTW,
  },
  // 只在开发环境显示警告
  missingWarn: isDev,
  fallbackWarn: isDev,
  missing: (locale, key) => {
    if (isDev) {
      console.warn(`🚨 [i18n] 翻译键不存在: "${key}" (语言: ${locale})`);
      // console.warn(`�� 建议在 JSON 中添加: "${key}": "翻译内容"`);
    }
    return `[${key}]`;
  }
})

export const t = i18n.global.t

export function setLocale(locale: Language) {
  i18n.global.locale = locale
}

export function setupI18n(app: App) {
  app.use(i18n)
}


export default i18n

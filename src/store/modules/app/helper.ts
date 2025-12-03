import { ss } from '@/utils/browser/storage'
import { defaultLocale } from "@/i18n/index"
export type Theme = 'light' | 'dark' | 'auto'
export type Language = 'zh-CN' | 'zh-TW' | 'en-US'
export type CssFilter = 'filter_grey' | '' // 滤镜类名  css
const LOCAL_NAME = 'appSetting'

export interface AppState {
  siderCollapsed: boolean
  theme: Theme
  language: Language   // 语言
  isTp: boolean    // 是否是TP
  isLoading: boolean // 全局Loading
  isWaiting: boolean // 全局Loading
  screenWidth: number // 屏幕宽度
  isWeb3: boolean // 是否具备web3 环境
  chainID: number // 链id
  cssFilter: CssFilter // css滤镜 classname
  errorPopUpShow?: boolean // 错误提示框
  showModal: boolean  // 是否显示邀请好友
}


export function defaultSetting(): AppState {
  return {
    siderCollapsed: false,
    theme: 'light',
    language: defaultLocale,
    isTp: false,
    isLoading: false,
    isWaiting: false,
    screenWidth: window.innerWidth,
    isWeb3: false,
    chainID: 0,
    cssFilter: '',
    errorPopUpShow:false,
    showModal:false
  }
}

export function getLocalSetting(): AppState {
  const localSetting = ss.get<AppState>(LOCAL_NAME)
  return { ...defaultSetting(), ...(localSetting || {}) }
}

export function setLocalSetting(setting: AppState): void {
  ss.set(LOCAL_NAME, setting)
}

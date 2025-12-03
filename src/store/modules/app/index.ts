import { defineStore } from 'pinia'
import type { AppState, Language, Theme } from './helper'
import { getLocalSetting, setLocalSetting } from './helper'
import piniaInstance from '@/store/pinia-instance'

export const useAppStore = defineStore('app', {
  state: (): AppState => getLocalSetting(),
  actions: {
    set_showModal(val: boolean) {
      this.showModal = val
      this.recordState()
    },
    set_errorPopUpShow(val: boolean) {
      this.errorPopUpShow = val
      this.recordState()
    },
    setChainID(val: number) {
      this.chainID = val
      this.recordState()
    },
    setWeb3(val: boolean) {
      this.isWeb3 = val
      this.recordState()
    },
    setSiderCollapsed(collapsed: boolean) {
      this.siderCollapsed = collapsed
      this.recordState()
    },
    setTheme(theme: Theme) {
      this.theme = theme
      this.recordState()
    },
    setLanguage(language: Language) {
      if (this.language !== language) {
        this.language = language
        this.recordState()
      }
    },
    setLoading(val: boolean) {
      this.isLoading = val
      this.recordState()
    },
    setWaiting(val: boolean) {
      this.isWaiting = val
      this.recordState()
    },
    setIsTp(val: boolean) {
      this.isTp = val
      this.recordState()
    },
    setScreenWidth(val: number) {
      this.screenWidth = val
      this.recordState()
    },
    recordState() {
      setLocalSetting(this.$state)
    },
  },
})

export function useAppStoreWithOut() {
  // 使用独立的 pinia 实例，避免循环依赖
  return useAppStore(piniaInstance)
}

import { defineStore } from 'pinia'
import type { UserInfo, UserState } from './helper'
import { defaultSetting, getLocalState, setLocalState } from './helper'
import piniaInstance from '@/store/pinia-instance'
import Cookie from '@/utils/browser/cookie'

export const useUserStore = defineStore('user', {
  state: (): UserState => getLocalState(),
  actions: {
   
    async setToken(token: string = '') {
      this.token = token
      Cookie.set('Token', token)
      this.recordState()
    },

    // 退出登录
    logout() {
      this.token = ''
      Cookie.remove('Token')
      this.resetUserInfo()
      this.resetInfo()
      this.recordState()
    },
    // 更新卡片信息
    updateCardInfo(cardInfo: Record<string, unknown>) {
      this.cardInfo = { ...this.cardInfo, ...cardInfo }
      this.recordState()
    },
    resetCardInfo() {
      this.cardInfo = { ...defaultSetting().cardInfo }
      this.recordState()
    },
    // 用户信息 userinfo 更新、重置
    updateUserInfo(userInfo: Partial<UserInfo>) {
      this.userInfo = { ...this.userInfo, ...userInfo }
      this.recordState()
    },
    resetUserInfo() {
      this.userInfo = { ...defaultSetting().userInfo }
      this.recordState()
    },


    // info 更新、重置
    updateInfo(info: Record<string, unknown>) {
      this.info = { ...this.info, ...info }
      this.recordState()
    },
    resetInfo() {
      this.info = { ...defaultSetting().info }
      this.recordState()
    },

    // 本地记录
    recordState() {
      setLocalState(this.$state)
    },
  },
})
export function useUserStoreWithout() {
  // 使用独立的 pinia 实例，避免循环依赖
  return useUserStore(piniaInstance)
}
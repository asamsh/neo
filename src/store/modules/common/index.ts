import { defineStore } from 'pinia'
import { ss } from '@/utils/browser/storage'

const LOCAL_NAME = 'commonStorage'

interface configInfo {
  idx: number
  val?: string
  comment?: string
  type?: string
}

interface lang {
  id: number
  lang: string
  lang_code: string
}

interface commonState {
  configList: configInfo[]
  langList: Array<lang>
  currentChainId: number
}

const useCommonStore = defineStore('common', {
  state: (): commonState => {
    return {
      configList: [], // 基本配置
      langList: [], // 语言列表
      currentChainId: Number(import.meta.env.VITE_CHAIN_ID) || 56,
      // ...localSetting,
    }
  },
  
  getters: {
    
  },
  
  actions: {
    updateLangList(langList: lang[]) {
      this.langList = langList
      this.recordState()
    },
    
    // 更新配置
    updateConfigList(configList: configInfo[]) {
      this.configList = configList
      this.recordState()
    },
    
    // 获取基本配置
    getConfig(idx: number): string {
      const configArr = this.configList.filter(item => {
        return item.idx == idx
      })
      return configArr[0]?.val || ''
    },
    recordState() {
      ss.set(LOCAL_NAME, this.$state)
    }
  }
})

export default useCommonStore

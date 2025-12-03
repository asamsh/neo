import { ss } from '@/utils/browser/storage'

const LOCAL_NAME = 'userStorage'

export interface UserInfo {
  avatar: string
  name: string
  description: string
}



export interface UserState {
  userInfo: UserInfo
  token: string
  info: Record<string, unknown> | null
  cardInfo: Record<string, unknown> | null
}

export function defaultSetting(): UserState {
  return {
    userInfo: {
      avatar: '',
      name: '',
      description: '',
    },
    token: '',
    info: null,
    cardInfo: null,
  }
}

export function getLocalState(): UserState {
  const localSetting = ss.get<UserState>(LOCAL_NAME)
  return { ...defaultSetting(), ...(localSetting || {}) }
}

export function setLocalState(setting: UserState): void {
  ss.set(LOCAL_NAME, setting)
}

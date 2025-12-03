/**
 * 用户相关功能 Composable
 * 提供账户登录、注册、保存用户信息、重置密码等功能
 */

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { useMessage } from '@/plugins/message'
import { useMessageBox } from '@/plugins/messageBox'
import {
  AccountLogin,
  AccountCreate,
  Accounts,
  type AccountLoginData,
  type AccountCreateData
} from '@/api'
import type { UsersAccounts } from '@/types'

// 扩展类型以包含实际使用的属性
type ExtendedUsersAccounts = UsersAccounts & {
  id?: string
  state?: string
  account_alias?: string
}

// 导出类型，方便页面使用
export type { AccountLoginData, AccountCreateData, ExtendedUsersAccounts }

// 重置密码数据类型
export interface ResetPasswordData {
  username?: string  // 手机号/邮箱
  email?: string     // 邮箱
  phoneNumber?: string  // 手机号
  countryCode?: string  // 国家代码
  newPassword: string   // 新密码
  confirmPassword?: string  // 确认密码
  verificationCode?: string  // 验证码
}

export function useUser() {
  const router = useRouter()
  const userStore = useUserStore()
  const message = useMessage()
  const messageBox = useMessageBox()

  const loading = ref(false)

  // 登录表单数据
  const loginFormData = ref<AccountLoginData>({
    // username: 'xxxx@qq.com',
    // password: 'qq111111',
    // username: '380919484@qq.com',
    // password: 'qq111111',
    username: '',
    password: ''
  })

  // 注册表单数据
  const registerFormData = ref<AccountCreateData>({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    countryCode: '+86', // 默认中国
    password: '',
    invcode: ''
  })

  /**
   * 账户登录
   * @param loginData 登录数据（可选，不传则使用内部的 loginFormData）
   * @param options 可选配置
   * @param options.redirect 登录成功后的跳转路径，默认 '/index'
   * @param options.skipFetchUserInfo 是否跳过获取用户信息，默认 false（即默认会获取）
   * @returns Promise<boolean> 登录是否成功
   */
  const login = async (
    loginData?: AccountLoginData,
    options?: {
      redirect?: string
      skipFetchUserInfo?: boolean
    }
  ): Promise<boolean> => {
    if (loading.value) return false

    const data = loginData || loginFormData.value

    // 表单验证
    if (!data.username || !data.username.trim()) {
      message.error('请输入手机号或邮箱')
      return false
    }
    if (!data.password || !data.password.trim()) {
      message.error('请输入密码')
      return false
    }

    loading.value = true
    try {
      const res = await AccountLogin(data)
      if (res?.success) {
        // 保存 token
        const token = typeof res.data === 'string'
          ? res.data
          : String(res.data || '')

        if (token) {
          await userStore.setToken(token)
          message.success('登录成功！')

          // 立即获取并保存用户信息（除非明确跳过）
          // 使用静默模式，避免影响登录流程的 loading 状态
          if (!options?.skipFetchUserInfo) {
            // 不等待结果，异步执行，不阻塞登录流程
            fetchAndSaveUserInfo(true).catch((error: any) => {
              // 获取用户信息失败不影响登录流程，只记录错误
              console.warn('获取用户信息失败:', error)
            })
          }

          // 跳转
          const redirect = options?.redirect || '/index'
          router.push(redirect)

          return true
        } else {
          message.error('登录失败，未获取到 token')
          return false
        }
      } else {
        message.error(res?.msg || '登录失败，请重试')
        return false
      }
    } catch (error: any) {
      message.error(error.message || '登录失败，请重试')
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 账户注册
   * @param registerData 注册数据（可选，不传则使用内部的 registerFormData）
   * @param options 可选配置
   * @param options.redirect 注册成功后的跳转路径，默认 '/user/kyc/start'
   * @returns Promise<boolean> 注册是否成功
   */
  const register = async (
    registerData?: AccountCreateData,
    options?: {
      redirect?: string
    }
  ): Promise<boolean> => {
    if (loading.value) return false

    // 如果没有传入 registerData，使用内部的 registerFormData
    const data = registerData || registerFormData.value

    // 表单验证
    if (!data.firstName || !data.lastName) {
      message.error('请输入姓名')
      return false
    }
    if (!data.email) {
      message.error('请输入邮箱')
      return false
    }
    if (!data.countryCode) {
      message.error('请选择国家/地区代码')
      return false
    }
    if (!data.phoneNumber || !data.phoneNumber.trim()) {
      message.error('请输入手机号')
      return false
    }
    if (!data.password || data.password.length < 8) {
      message.error('密码至少需要8位')
      return false
    }
    if (!data.invcode || !data.invcode.trim()) {
      message.error('请输入邀请码')
      return false
    }

    loading.value = true
    try {
      const res = await AccountCreate(data)
      if (res?.success) {
        message.success('注册成功！')

        // 跳转
        const redirect = options?.redirect || '/user/kyc/start'
        router.push(redirect)

        return true
      } else {
        message.error(res.data?.msg || '注册失败，请重试')
        return false
      }
    } catch (error: any) {
      message.error(error.message || '注册失败，请重试')
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 获取并保存用户信息
   * @param silent 是否静默模式（不显示错误提示，不设置 loading），默认 false
   * @returns Promise<ExtendedUsersAccounts | null> 用户信息
   */
  const fetchAndSaveUserInfo = async (silent: boolean = false): Promise<ExtendedUsersAccounts | null> => {
    // 如果不在静默模式且已有 loading，则跳过
    if (!silent && loading.value) return null

    if (!silent) {
      loading.value = true
    }

    try {
      const res = await Accounts()
      if (res?.success && res?.data && Array.isArray(res.data) && res.data.length > 0) {
        // 取第一个账户信息（如果有多个账户，可以根据业务需求选择）
        const userInfo = res.data[0] as ExtendedUsersAccounts

        // 直接保存完整账户信息到 info
        userStore.updateInfo({
          accountNumber: userInfo.account_number,
          uid: userInfo.uid,
          iban: userInfo.iban,
          currency: userInfo.currency,
          accountName: userInfo.account_name,
          accountAlias: userInfo.account_alias,
          createdAt: userInfo.created_at,
          updatedAt: userInfo.updated_at,
          id: userInfo.id,
          state: userInfo.state,
        })

        return userInfo
      } else {
        if (!silent) {
          message.error(res.data?.msg || '获取用户信息失败')
        }
        return null
      }
    } catch (error: any) {
      if (!silent) {
        message.error(error.message || '获取用户信息失败')
      }
      return null
    } finally {
      if (!silent) {
        loading.value = false
      }
    }
  }

  /**
   * 重置登录密码
   * @param resetData 重置密码数据
   * @returns Promise<boolean> 重置是否成功
   * 
   * 注意：如果后端没有提供重置密码接口，此方法需要根据实际 API 进行调整
   */
  const resetPassword = async (
    resetData: ResetPasswordData
  ): Promise<boolean> => {
    if (loading.value) return false

    // 表单验证
    if (!resetData.username && !resetData.email && !resetData.phoneNumber) {
      message.error('请输入手机号或邮箱')
      return false
    }
    if (!resetData.newPassword || resetData.newPassword.length < 8) {
      message.error('密码至少需要8位')
      return false
    }
    if (resetData.confirmPassword && resetData.newPassword !== resetData.confirmPassword) {
      message.error('两次输入的密码不一致')
      return false
    }

    loading.value = true
    try {
      // TODO: 根据实际 API 接口调用重置密码接口
      // 示例：const res = await ResetPassword(resetData)

      // 临时提示：需要后端提供重置密码接口
      message.warning('重置密码功能需要后端 API 支持，请根据实际接口实现')

      // 模拟成功（实际应该调用 API）
      // if (res.data?.success) {
      //   message.success('密码重置成功，请使用新密码登录')
      //   return true
      // } else {
      //   message.error(res.data?.msg || '密码重置失败')
      //   return false
      // }

      return false
    } catch (error: any) {
      message.error(error.message || '密码重置失败')
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 退出登录
   */
  const logout = async () => {
    try {
      console.log('开始显示确认对话框...')
      const confirmed = await messageBox.confirm({
        title: '确认退出',
        content: '确定要退出登录吗？',
        confirmText: '退出',
        cancelText: '取消'
      })
      console.log('确认对话框返回结果:', confirmed)
      
      if (confirmed) {
        userStore.logout()
        message.success('已退出登录')
        router.replace('/user/login')
      }
    } catch (error) {
      console.error('确认对话框错误:', error)
      // 降级到原生 confirm
      if (window.confirm('确定要退出登录吗？')) {
        userStore.logout()
        message.success('已退出登录')
        router.replace('/user/login')
      }
    }
  }

  return {
    loading,
    loginFormData,
    registerFormData,
    login,
    register,
    fetchAndSaveUserInfo,
    resetPassword,
    logout,
  }
}


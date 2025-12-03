/**
 * Axios 请求封装
 * 提供统一的 HTTP 请求接口
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import { useAppStore, useUserStore } from '@/store'
import { aesEncrypt } from '@/utils/crypto'
import { mockRequest } from './mock'

// 扩展请求配置
interface RequestConfig extends AxiosRequestConfig {
  mask?: boolean
  closeLoad?: boolean
}

// 统一响应结构
export interface ApiResponse<T = any> {
  success?: boolean
  code?: number | string
  data?: T
  msg?: string
  message?: string
}

// 创建 axios 实例
const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL as string,
  timeout: 15000
})

// 请求拦截器
service.interceptors.request.use(
  (config: any) => {
    // 设置请求头
    const userStore = useUserStore()
    
    // 1. 添加请求时间戳
    const timestampS = Math.floor(Date.now() / 1000) // 秒级时间戳
    config.headers['RequestTime'] = timestampS
    
    // 2. 添加 AES 加密的 Authorization 头
    try {
      // 加密格式：token + '||' + 时间戳（如果没有 token 则为空字符串）
      const token = userStore.token || ''
      const textToEncrypt = token + '||' + timestampS
      const aesHexToken = aesEncrypt.encrypt(textToEncrypt) // 使用 AES-ECB 加密并返回十六进制
      config.headers['Authorization'] = 'Bearer ' + aesHexToken
      // console.log('🔐 AES加密Token已添加:', aesHexToken.substring(0, 20) + '...')
    } catch (error) {
      console.error('AES加密失败:', error)
    }
    
    config.headers = {
      'Content-Type': 'application/json',
      'Token': userStore.token || '',
      ...config.headers
    }
    
    // 3. 对请求数据中的 password 字段进行 AES 加密
    if (config.data && typeof config.data === 'object') {
      try {
        // 处理普通对象
        if (config.data.password && typeof config.data.password === 'string') {
          const encryptedPassword = aesEncrypt.encrypt(config.data.password)
          config.data.password = encryptedPassword
        }
      } catch (error) {
        console.error('密码加密失败:', error)
      }
    } else if (config.data && typeof config.data === 'string') {
      try {
        // 处理 JSON 字符串
        const dataObj = JSON.parse(config.data)
        if (dataObj.password && typeof dataObj.password === 'string') {
          const encryptedPassword = aesEncrypt.encrypt(dataObj.password)
          dataObj.password = encryptedPassword
          config.data = JSON.stringify(dataObj)
        }
      } catch (error) {
        // 如果不是 JSON 字符串，忽略错误
      }
    }
    return config
  },
  (error: AxiosError) => {
    useAppStore().setLoading(false)
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const processedData = responseHandler(response)
    // 直接返回 response.data，将处理后的数据赋值给 response.data
    response.data = processedData
    // 为了直接返回 response.data，我们需要修改响应对象
    // 但由于 axios 拦截器必须返回 AxiosResponse，我们返回修改后的 response
    return response
  },
  (error: AxiosError) => {
    // 网络异常
    if (error?.code === 'ERR_NETWORK') {
      console.error('网络连接失败')
    }
    
    // 请求超时
    if (error?.code === 'ECONNABORTED') {
      console.error('请求超时:', error.message)
    }
    
    // 请求被取消
    if (error?.code === 'ERR_CANCELED') {
      console.error('请求被取消:', error.message)
    }
    
    console.error('响应错误:', error)
    return Promise.reject({ 
      code: error.code, 
      msg: error.message 
    })
  }
)

/**
 * 响应处理 - 直接返回 response.data
 */
const responseHandler = <T = any>(response: AxiosResponse<ApiResponse<T>>): ApiResponse<T> => {
  const res = response.data

  // 未登录处理
  if (res.code === 'notlogin') {
    const userStore = useUserStore()
    userStore.setToken('')
    return res
  }

  // 系统错误
  if (res.code === 'SYS-ERROR') {
    return res
  }

  // 其他错误
  if (res.code && res.code !== 200) {
    console.error(res.message || res.msg)
  }

  return res
}

export default service

// 便捷方法导出 - 直接返回 ApiResponse，不包装在 AxiosResponse 中
export const get = <T = any>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> => {
  const mock = mockRequest<T>(url, config?.params)
  if (mock) return mock
  return service.get<ApiResponse<T>>(url, config).then(res => res.data)
}

export const post = <T = any>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> => {
  const mock = mockRequest<T>(url, data)
  if (mock) return mock
  return service.post<ApiResponse<T>>(url, data, config).then(res => res.data)
}

export const put = <T = any>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> => {
  const mock = mockRequest<T>(url, data)
  if (mock) return mock
  return service.put<ApiResponse<T>>(url, data, config).then(res => res.data)
}

export const del = <T = any>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> => {
  const mock = mockRequest<T>(url, config)
  if (mock) return mock
  return service.delete<ApiResponse<T>>(url, config).then(res => res.data)
}


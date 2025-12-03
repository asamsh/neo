/**
 * AES 加密解密工具
 * 支持多种加密模式和密钥生成
 * 使用 CryptoJS 库实现
 */

import CryptoJS from 'crypto-js'

/**
 * AES 加密解密工具类
 */
export class AESEncrypt {
  private readonly defaultKey: string = 'IcvU7dZJSOmHiKBW' // 默认密钥（16字节）
  private readonly defaultIV: string = 'wxycdn2024initvec' // 默认初始向量

  /**
   * AES-ECB 加密（返回十六进制字符串）
   * @param text - 要加密的文本
   * @param key - 加密密钥，默认使用 defaultKey
   * @returns 加密后的十六进制字符串
   */
  encryptECBHex(text: string, key: string = this.defaultKey): string {
    try {
      const keyHex = CryptoJS.enc.Utf8.parse(key)
      const encrypted = CryptoJS.AES.encrypt(text, keyHex, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
      })
      // 返回十六进制字符串
      return encrypted.ciphertext.toString(CryptoJS.enc.Hex)
    } catch (error) {
      console.error('AES-ECB 加密失败:', error)
      throw error
    }
  }

  /**
   * AES-ECB 解密（从十六进制字符串）
   * @param encryptedHex - 加密的十六进制字符串
   * @param key - 解密密钥，默认使用 defaultKey
   * @returns 解密后的文本
   */
  decryptECBHex(encryptedHex: string, key: string = this.defaultKey): string {
    try {
      const keyHex = CryptoJS.enc.Utf8.parse(key)
      const encryptedData = CryptoJS.enc.Hex.parse(encryptedHex)
      const decrypted = CryptoJS.AES.decrypt(
        { ciphertext: encryptedData } as any,
        keyHex,
        {
          mode: CryptoJS.mode.ECB,
          padding: CryptoJS.pad.Pkcs7
        }
      )
      return decrypted.toString(CryptoJS.enc.Utf8)
    } catch (error) {
      console.error('AES-ECB 解密失败:', error)
      throw error
    }
  }

  /**
   * 生成随机密钥
   * @param length - 密钥长度（字节），默认 32
   * @returns 生成的密钥
   */
  generateKey(length: number = 32): string {
    const randomBytes = CryptoJS.lib.WordArray.random(length)
    return randomBytes.toString()
  }

  /**
   * 生成随机初始向量
   * @param length - IV长度（字节），默认 16
   * @returns 生成的IV
   */
  generateIV(length: number = 16): string {
    const randomBytes = CryptoJS.lib.WordArray.random(length)
    return randomBytes.toString()
  }

  /**
   * AES-CBC 加密
   * @param text - 要加密的文本
   * @param key - 加密密钥，默认使用 defaultKey
   * @param iv - 初始向量，默认使用 defaultIV
   * @returns 加密后的文本
   */
  encryptCBC(text: string, key: string = this.defaultKey, iv: string = this.defaultIV): string {
    try {
      const keyHex = CryptoJS.enc.Utf8.parse(key)
      const ivHex = CryptoJS.enc.Utf8.parse(iv)
      const encrypted = CryptoJS.AES.encrypt(text, keyHex, {
        iv: ivHex,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      })
      return encrypted.toString()
    } catch (error) {
      console.error('AES-CBC 加密失败:', error)
      throw error
    }
  }

  /**
   * AES-CBC 解密
   * @param encryptedText - 加密的文本
   * @param key - 解密密钥，默认使用 defaultKey
   * @param iv - 初始向量，默认使用 defaultIV
   * @returns 解密后的文本
   */
  decryptCBC(encryptedText: string, key: string = this.defaultKey, iv: string = this.defaultIV): string {
    try {
      const keyHex = CryptoJS.enc.Utf8.parse(key)
      const ivHex = CryptoJS.enc.Utf8.parse(iv)
      const decrypted = CryptoJS.AES.decrypt(encryptedText, keyHex, {
        iv: ivHex,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      })
      return decrypted.toString(CryptoJS.enc.Utf8)
    } catch (error) {
      console.error('AES-CBC 解密失败:', error)
      throw error
    }
  }

  /**
   * AES-ECB 加密
   * @param text - 要加密的文本
   * @param key - 加密密钥，默认使用 defaultKey
   * @returns 加密后的文本
   */
  encryptECB(text: string, key: string = this.defaultKey): string {
    try {
      const keyHex = CryptoJS.enc.Utf8.parse(key)
      const encrypted = CryptoJS.AES.encrypt(text, keyHex, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
      })
      return encrypted.toString()
    } catch (error) {
      console.error('AES-ECB 加密失败:', error)
      throw error
    }
  }

  /**
   * AES-ECB 解密
   * @param encryptedText - 加密的文本
   * @param key - 解密密钥，默认使用 defaultKey
   * @returns 解密后的文本
   */
  decryptECB(encryptedText: string, key: string = this.defaultKey): string {
    try {
      const keyHex = CryptoJS.enc.Utf8.parse(key)
      const decrypted = CryptoJS.AES.decrypt(encryptedText, keyHex, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
      })
      return decrypted.toString(CryptoJS.enc.Utf8)
    } catch (error) {
      console.error('AES-ECB 解密失败:', error)
      throw error
    }
  }

  /**
   * 简单加密（使用默认参数，返回十六进制）
   * @param text - 要加密的文本
   * @returns 加密后的十六进制字符串
   */
  encrypt(text: string): string {
    return this.encryptECBHex(text)
  }

  /**
   * 简单解密（使用默认参数，从十六进制）
   * @param encryptedHex - 加密的十六进制字符串
   * @returns 解密后的文本
   */
  decrypt(encryptedHex: string): string {
    return this.decryptECBHex(encryptedHex)
  }

  /**
   * 批量加密
   * @param texts - 要加密的文本数组
   * @param key - 加密密钥，默认使用 defaultKey
   * @returns 加密后的文本数组
   */
  encryptBatch(texts: string[], key: string = this.defaultKey): string[] {
    return texts.map(text => this.encryptECBHex(text, key))
  }

  /**
   * 批量解密
   * @param encryptedTexts - 加密的文本数组
   * @param key - 解密密钥，默认使用 defaultKey
   * @returns 解密后的文本数组
   */
  decryptBatch(encryptedTexts: string[], key: string = this.defaultKey): string[] {
    return encryptedTexts.map(text => this.decryptECBHex(text, key))
  }

  /**
   * 验证加密解密
   * @param originalText - 原始文本
   * @param key - 密钥，默认使用 defaultKey
   * @returns 验证结果
   */
  verify(originalText: string, key: string = this.defaultKey): boolean {
    try {
      const encrypted = this.encryptECBHex(originalText, key)
      const decrypted = this.decryptECBHex(encrypted, key)
      return originalText === decrypted
    } catch (error) {
      console.error('验证失败:', error)
      return false
    }
  }
}

// 创建全局实例
export const aesEncrypt = new AESEncrypt()

// 默认导出实例
export default aesEncrypt


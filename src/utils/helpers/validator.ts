/**
 * 通用验证器工具
 * @module utils/helpers/validator
 */

/**
 * @description 验证邮箱格式
 * @param {string} email 邮箱地址
 * @returns {boolean} 是否有效
 * @example
 *   isValidEmail('test@example.com')  // => true
 *   isValidEmail('invalid-email')     // => false
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return pattern.test(email)
}

/**
 * @description 验证手机号（中国大陆）
 * @param {string} phone 手机号
 * @returns {boolean} 是否有效
 * @example
 *   isValidPhone('13800138000')  // => true
 *   isValidPhone('12345678901')  // => false
 */
export function isValidPhone(phone: string): boolean {
  if (!phone) return false
  return /^1[3-9]\d{9}$/.test(phone)
}

/**
 * @description 验证身份证号（中国）
 * @param {string} idCard 身份证号
 * @returns {boolean} 是否有效
 * @example
 *   isValidIdCard('110101199001011234')  // => true (简化验证)
 */
export function isValidIdCard(idCard: string): boolean {
  if (!idCard) return false
  
  // 15位或18位
  if (!/^\d{15}$|^\d{17}[\dxX]$/.test(idCard)) return false
  
  // 简化验证（完整验证需要校验位计算）
  return true
}

/**
 * @description 验证密码强度
 * @param {string} password 密码
 * @param {object} options 验证选项
 * @returns {{ valid: boolean, strength: 'weak' | 'medium' | 'strong', message: string }}
 * @example
 *   validatePassword('123456')
 *   // => { valid: false, strength: 'weak', message: '密码过于简单' }
 *   
 *   validatePassword('Abc123!@#')
 *   // => { valid: true, strength: 'strong', message: '密码强度良好' }
 */
export function validatePassword(
  password: string,
  options: {
    minLength?: number
    requireUppercase?: boolean
    requireLowercase?: boolean
    requireNumber?: boolean
    requireSpecial?: boolean
  } = {}
): { valid: boolean; strength: 'weak' | 'medium' | 'strong'; message: string } {
  const {
    minLength = 8,
    requireUppercase = true,
    requireLowercase = true,
    requireNumber = true,
    requireSpecial = false
  } = options
  
  if (!password) {
    return { valid: false, strength: 'weak', message: '密码不能为空' }
  }
  
  if (password.length < minLength) {
    return { valid: false, strength: 'weak', message: `密码长度至少${minLength}位` }
  }
  
  let strength = 0
  
  if (/[a-z]/.test(password)) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/\d/.test(password)) strength++
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength++
  
  if (requireUppercase && !/[A-Z]/.test(password)) {
    return { valid: false, strength: 'weak', message: '密码必须包含大写字母' }
  }
  
  if (requireLowercase && !/[a-z]/.test(password)) {
    return { valid: false, strength: 'weak', message: '密码必须包含小写字母' }
  }
  
  if (requireNumber && !/\d/.test(password)) {
    return { valid: false, strength: 'weak', message: '密码必须包含数字' }
  }
  
  if (requireSpecial && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return { valid: false, strength: 'weak', message: '密码必须包含特殊字符' }
  }
  
  const strengthLevel = strength <= 1 ? 'weak' : strength === 2 ? 'medium' : 'strong'
  
  return {
    valid: true,
    strength: strengthLevel,
    message: strengthLevel === 'strong' ? '密码强度良好' : '建议使用更复杂的密码'
  }
}

/**
 * @description 验证金额格式
 * @param {string | number} amount 金额
 * @param {object} options 验证选项
 * @returns {{ valid: boolean, message?: string }}
 * @example
 *   isValidAmount('123.45', { min: 0, max: 1000 })
 *   // => { valid: true }
 *   
 *   isValidAmount('-10', { min: 0 })
 *   // => { valid: false, message: '金额必须大于等于0' }
 */
export function isValidAmount(
  amount: string | number,
  options: {
    min?: number
    max?: number
    decimals?: number
  } = {}
): { valid: boolean; message?: string } {
  const { min, max, decimals } = options
  
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  
  if (isNaN(num)) {
    return { valid: false, message: '请输入有效的数字' }
  }
  
  if (min !== undefined && num < min) {
    return { valid: false, message: `金额必须大于等于${min}` }
  }
  
  if (max !== undefined && num > max) {
    return { valid: false, message: `金额必须小于等于${max}` }
  }
  
  if (decimals !== undefined) {
    const decimalPart = String(amount).split('.')[1]
    if (decimalPart && decimalPart.length > decimals) {
      return { valid: false, message: `小数位数不能超过${decimals}位` }
    }
  }
  
  return { valid: true }
}

/**
 * @description 验证是否为正整数
 * @param {string | number} value 值
 * @returns {boolean} 是否为正整数
 * @example
 *   isPositiveInteger(123)    // => true
 *   isPositiveInteger('456')  // => true
 *   isPositiveInteger(-1)     // => false
 *   isPositiveInteger(1.5)    // => false
 */
export function isPositiveInteger(value: string | number): boolean {
  const num = typeof value === 'string' ? parseInt(value) : value
  return Number.isInteger(num) && num > 0
}

/**
 * @description 验证中文姓名
 * @param {string} name 姓名
 * @returns {boolean} 是否有效
 * @example
 *   isValidChineseName('张三')      // => true
 *   isValidChineseName('李四四')    // => true
 *   isValidChineseName('John')      // => false
 */
export function isValidChineseName(name: string): boolean {
  if (!name) return false
  return /^[\u4e00-\u9fa5]{2,10}$/.test(name)
}

/**
 * @description 验证用户名（字母数字下划线，4-16位）
 * @param {string} username 用户名
 * @returns {boolean} 是否有效
 * @example
 *   isValidUsername('john_123')     // => true
 *   isValidUsername('ab')           // => false (太短)
 *   isValidUsername('user@name')    // => false (包含特殊字符)
 */
export function isValidUsername(username: string): boolean {
  if (!username) return false
  return /^[a-zA-Z0-9_]{4,16}$/.test(username)
}


/**
 * 区块链相关格式化工具
 * 合并自: common.ts, format.ts
 * @module utils/format/blockchain
 */

/**
 * @description Wei 转 Token（大数转小数）- 高精度版本
 * @param {bigint | string | number} value Wei 数量
 * @param {number} decimals 小数位数，默认18
 * @returns {string} Token 数量（字符串，保持高精度）
 * @example
 *   fromWei('1000000000000000000', 18)  // => '1'
 *   fromWei('1123000000000000000', 18)  // => '1.123'
 *   fromWei('1111111111111111111', 18)  // => '1.111111111111111111'
 *   fromWei(BigInt(1e18), 18)           // => '1'
 */
export function fromWei(value: bigint | string | number, decimals: number = 18): string {
  if (!value) return '0'
  
  // 转换为字符串处理，避免精度丢失
  let strValue = typeof value === 'bigint' ? value.toString() : String(value)
  
  // 移除前导零，但保留至少一个字符
  // 如果全是0，直接返回 '0'
  if (/^0+$/.test(strValue)) return '0'
  
  // 移除前导零（不包含小数点的情况）
  const cleanValue = strValue.replace(/^0+/, '') || '0'
  
  if (cleanValue === '0' || Number(cleanValue) <= 0) return '0'
  if (decimals <= 0) return cleanValue
  
  const length = cleanValue.length
  
  // 如果长度小于等于小数位数，需要补前导零
  if (length <= decimals) {
    const zeros = '0'.repeat(decimals - length)
    return '0.' + zeros + cleanValue
  }
  
  // 从后往前取 decimals 位作为小数部分
  const integerPart = cleanValue.slice(0, length - decimals)
  const decimalPart = cleanValue.slice(length - decimals)
  
  // 移除小数部分末尾的零
  const trimmedDecimal = decimalPart.replace(/0+$/, '')
  
  // 如果没有小数部分，只返回整数部分
  if (!trimmedDecimal) {
    return integerPart
  }
  
  return integerPart + '.' + trimmedDecimal
}

/**
 * @description Token 转 Wei（小数转大数）
 * @param {string | number} value Token 数量
 * @param {number} decimals 小数位数，默认18
 * @returns {bigint} Wei 数量
 * @example
 *   toWei(1, 18)       // => 1000000000000000000n
 *   toWei('0.1', 18)   // => 100000000000000000n
 */
export function toWei(value: string | number, decimals: number = 18): bigint {
  if (!value || Number(value) <= 0) return BigInt(0)
  if (decimals <= 0) return BigInt(value)
  
  const num = typeof value === 'string' ? parseFloat(value) : value
  return BigInt(Math.floor(num * (10 ** decimals)))
}

/**
 * @description 格式化代币数量（Wei to Token with formatting）
 * @param {bigint | string | number} amount Wei 数量
 * @param {number} decimals 代币精度，默认18
 * @param {number} precision 显示精度，默认4
 * @returns {string} 格式化后的代币数量
 * @example
 *   formatTokenAmount('1234567890000000000', 18, 2)  // => '1.23'
 *   formatTokenAmount(BigInt(1e18), 18, 4)           // => '1.0000'
 */
export function formatTokenAmount(
  amount: bigint | string | number,
  decimals: number = 18,
  precision: number = 4
): string {
  // 使用高精度版本获取完整精度
  const valueStr = fromWei(amount, decimals)
  const value = parseFloat(valueStr)
  
  if (isNaN(value)) return '0'
  
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: precision
  })
}

/**
 * @description 格式化区块链地址（缩短显示）
 * @param {string} address 完整地址
 * @param {number} startLength 保留前几位，默认6（包含0x）
 * @param {number} endLength 保留后几位，默认4
 * @returns {string} 缩短后的地址
 * @example
 *   shortAddress('0x1234567890abcdef1234567890abcdef12345678')
 *   // => '0x1234...5678'
 *   
 *   shortAddress('0x1234567890abcdef1234567890abcdef12345678', 8, 6)
 *   // => '0x123456...345678'
 */
export function shortAddress(
  address?: string,
  startLength: number = 6,
  endLength: number = 4
): string {
  if (!address) return ''
  if (address.length <= startLength + endLength) return address
  
  return `${address.slice(0, startLength)}...${address.slice(-endLength)}`
}

/**
 * @description 格式化地址（标准6...4格式）
 * @param {string} address 完整地址
 * @returns {string} 格式化后的地址
 * @example
 *   formatAddress('0x1234567890abcdef1234567890abcdef12345678')
 *   // => '0x1234...5678'
 */
export function formatAddress(address?: string): string {
  return shortAddress(address, 6, 4)
}

/**
 * @description 格式化交易哈希
 * @param {string} hash 完整哈希
 * @param {number} startLength 保留前几位，默认10
 * @param {number} endLength 保留后几位，默认8
 * @returns {string} 缩短后的哈希
 * @example
 *   formatHash('0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890')
 *   // => '0xabcdef12...34567890'
 */
export function formatHash(
  hash?: string,
  startLength: number = 10,
  endLength: number = 8
): string {
  return shortAddress(hash, startLength, endLength)
}

/**
 * @description 格式化交易哈希（标准格式）
 * @param {string} txHash 交易哈希
 * @returns {string} 格式化后的哈希
 * @example
 *   formatTxHash('0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890')
 *   // => '0xabcdef12...34567890'
 */
export function formatTxHash(txHash?: string): string {
  return formatHash(txHash, 10, 8)
}

/**
 * @description 格式化区块高度
 * @param {number | string} blockNumber 区块高度
 * @returns {string} 格式化后的区块高度
 * @example
 *   formatBlockNumber(12345678)   // => '12,345,678'
 */
export function formatBlockNumber(blockNumber: number | string): string {
  const num = typeof blockNumber === 'string' ? parseInt(blockNumber) : blockNumber
  
  if (isNaN(num)) return '--'
  
  return num.toLocaleString('en-US')
}

/**
 * @description 区块链类型
 */
export type BlockchainType = 'ethereum' | 'btc' | 'solana' | 'polkadot' | 'tron' | 'eos'

/**
 * @description 验证是否为有效的区块链地址
 * @param {string} address 地址
 * @param {BlockchainType} chain 区块链类型，默认 'ethereum'
 * @returns {boolean} 是否有效
 * @example
 *   // 以太坊系列（Ethereum, BSC, Polygon等）
 *   isValidAddress('0x1234567890abcdef1234567890abcdef12345678')  // => true
 *   isValidAddress('0x1234567890abcdef1234567890abcdef12345678', 'ethereum')  // => true
 *   
 *   // BTC
 *   isValidAddress('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', 'btc')  // => true
 *   isValidAddress('bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4', 'btc')  // => true
 *   
 *   // Solana
 *   isValidAddress('7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', 'solana')  // => true
 *   
 *   // 波卡 (Polkadot)
 *   isValidAddress('1FRMM8PEiWXYax7rpS6X4XZX2a8xARoB6iH8v5iZvYz', 'polkadot')  // => true
 *   
 *   // 波场 (Tron)
 *   isValidAddress('TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE', 'tron')  // => true
 *   
 *   // EOS
 *   isValidAddress('eosio.token', 'eos')  // => true
 */
export function isValidAddress(address: string, chain: BlockchainType = 'ethereum'): boolean {
  if (!address) return false
  
  switch (chain) {
    case 'ethereum':
      // 以太坊系列：0x 开头，40个十六进制字符
      return /^0x[a-fA-F0-9]{40}$/.test(address)
    
    case 'btc':
      // BTC 地址格式：
      // Legacy (P2PKH): 1 开头，26-35个字符，Base58
      // SegWit (P2SH): 3 开头，26-35个字符，Base58
      // Bech32 (Native SegWit): bc1 或 tb1 开头，长度可变
      if (/^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(address)) {
        return true // Legacy 或 SegWit
      }
      if (/^(bc1|tb1)[a-z0-9]{14,74}$/.test(address)) {
        return true // Bech32
      }
      return false
    
    case 'solana':
      // Solana: Base58编码，32-44个字符
      // 只包含 Base58 字符（不含0, O, I, l）
      return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)
    
    case 'polkadot':
      // 波卡: SS58编码，通常以1开头，长度可变（通常48-49个字符）
      // Base58字符，长度通常在32-48之间
      return /^[1-9A-HJ-NP-Za-km-z]{32,48}$/.test(address)
    
    case 'tron':
      // 波场: T 开头，34个字符，Base58编码
      return /^T[A-Za-z1-9]{33}$/.test(address)
    
    case 'eos':
      // EOS: 1-12个字符，只包含小写字母和数字1-5
      return /^[a-z1-5]{1,12}$/.test(address)
    
    default:
      return false
  }
}

/**
 * @description 自动检测地址所属的区块链类型
 * @param {string} address 地址
 * @returns {BlockchainType | null} 检测到的区块链类型，如果无法识别则返回 null
 * @example
 *   detectAddressType('0x1234567890abcdef1234567890abcdef12345678')  // => 'ethereum'
 *   detectAddressType('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa')          // => 'btc'
 *   detectAddressType('TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE')          // => 'tron'
 */
export function detectAddressType(address: string): BlockchainType | null {
  if (!address) return null
  
  // 按优先级检测（从最明确的格式开始）
  
  // 波场: T 开头，34个字符
  if (/^T[A-Za-z1-9]{33}$/.test(address)) {
    return 'tron'
  }
  
  // 以太坊系列: 0x 开头，40个十六进制字符
  if (/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return 'ethereum'
  }
  
  // BTC Bech32: bc1 或 tb1 开头
  if (/^(bc1|tb1)[a-z0-9]{14,74}$/.test(address)) {
    return 'btc'
  }
  
  // EOS: 1-12个字符，只包含小写字母和数字1-5
  if (/^[a-z1-5]{1,12}$/.test(address)) {
    return 'eos'
  }
  
  // BTC Legacy/SegWit: 1 或 3 开头，26-35个字符
  if (/^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(address)) {
    return 'btc'
  }
  
  // Solana: Base58，32-44个字符
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) {
    return 'solana'
  }
  
  // 波卡: SS58，32-48个字符
  if (/^[1-9A-HJ-NP-Za-km-z]{32,48}$/.test(address)) {
    return 'polkadot'
  }
  
  return null
}

/**
 * @description 验证地址是否有效（自动检测类型）
 * @param {string} address 地址
 * @returns {boolean} 是否有效
 * @example
 *   isValidAddressAuto('0x1234567890abcdef1234567890abcdef12345678')  // => true
 *   isValidAddressAuto('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa')          // => true
 */
export function isValidAddressAuto(address: string): boolean {
  if (!address) return false
  const chainType = detectAddressType(address)
  if (!chainType) return false
  return isValidAddress(address, chainType)
}

/**
 * @description 验证是否为有效的交易哈希
 * @param {string} hash 交易哈希
 * @returns {boolean} 是否有效
 * @example
 *   isValidTxHash('0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890')  // => true
 *   isValidTxHash('0x123')  // => false
 */
export function isValidTxHash(hash: string): boolean {
  if (!hash) return false
  return /^0x[a-fA-F0-9]{64}$/.test(hash)
}


/**
 * 国家代码工具函数
 */
import type { CountryCode } from './countryCodeData'
import { countryCodeList } from './countryCodeData'

/**
 * 获取国家国旗图标 URL
 * @param isoCode ISO 国家代码（如 'CN', 'US'）
 * @param height 图标高度尺寸 (20, 24, 40, 60, 80, 120, 240)，宽度自动按比例调整
 * @param format 图标格式：'height' 使用固定高度格式(h20/h24等，适合圆形图标)，'size' 使用宽高格式(40x30等)
 * @returns 国旗图标 URL
 */
export function getCountryFlagUrl(isoCode: string, height: number = 24, format: 'height' | 'size' = 'height'): string {
    // 使用 flagcdn.com CDN
    if (format === 'height') {
        // 固定高度格式：h20, h24, h40 等，宽度自动按比例调整（适合圆形图标）
        return `https://flagcdn.com/h${height}/${isoCode.toLowerCase()}.png`
    } else {
        // 宽高格式：40x30 等，需要计算宽度（国旗宽高比约为 4:3）
        const width = Math.round(height * 4 / 3)
        return `https://flagcdn.com/${width}x${height}/${isoCode.toLowerCase()}.png`
    }

    // 或者使用 flagpedia.net
    // return `https://flagpedia.net/data/flags/icon/${size}x${size}/${isoCode.toLowerCase()}.png`
}

/**
 * 根据电话代码获取国家信息
 * @param code 电话代码（如 '+86', '+1'）
 * @returns 国家信息或 null
 */
export function getCountryByCode(code: string): CountryCode | null {
    return countryCodeList.find((c: CountryCode) => c.code === code) || null
}

/**
 * 根据 ISO 代码获取国家信息
 * @param isoCode ISO 国家代码（如 'CN', 'US'）
 * @returns 国家信息或 null
 */
export function getCountryByIsoCode(isoCode: string): CountryCode | null {
    return countryCodeList.find((c: CountryCode) => c.isoCode === isoCode) || null
}


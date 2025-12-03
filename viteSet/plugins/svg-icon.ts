import { createSvgIconsPlugin } from 'vite-plugin-svg-icons' // svg组件 https://blog.csdn.net/weixin_42067720/article/details/130898767
import * as path from 'path'

export default function createSvgIcon(isBuild: boolean) {
    return createSvgIconsPlugin({
        // 指定需要缓存的图标文件夹
        iconDirs: [path.resolve(process.cwd(), 'src/assets/svg')],
        // 指定symbolId格式
        symbolId: 'icon-[dir]-[name]',
        /**
         * 自定义插入位置
         * @default: body-last 'body-last' | 'body-first',
         */
        inject: 'body-last',
        /**
         * custom dom id
         * @default: __svg__icons__dom__
         */
        customDomId: '__svg__icons__dom__',
        // svgoOptions:isBuild
    })
}

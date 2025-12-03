import Components from 'unplugin-vue-components/vite' // 按需加载自定义组件
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers'  // naive ui
import { VantResolver } from '@vant/auto-import-resolver';  // vant
export default function createComponents(isBuild = false) {
  return Components({
    deep: true, // 搜索子目录
    dirs: ['src/components/common'], // 按需加载的文件夹
    // 排除非组件文件
    exclude: [/[\\/]useStyleProps\.ts$/],
    resolvers: [
      NaiveUiResolver(),
      VantResolver()
    ],
    // 构建时禁用 dts 生成（类型文件应该在开发时生成，减少构建时间）
    dts: isBuild ? false : "types/components.d.ts",// 生成 `components.d.ts` 全局声明
  })
}
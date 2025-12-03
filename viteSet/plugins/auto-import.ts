import AutoImport from "unplugin-auto-import/vite"; // vue3等插件 hooks 自动引入
export default function createAutoImport(isBuild = false) {
  return AutoImport({
    // 目标文件
    // include: [
    //   /\.[tj]sx?$/, // .ts, .tsx, .js, .jsx
    //   // /\.vue$/,
    //   // /\.vue\?vue/, // .vue
    //   // /\.md$/ // .md
    // ],
    // 构建时禁用 eslintrc 生成（只在开发时需要）
    eslintrc: {
      enabled: !isBuild,
      filepath: './.eslintrc-auto-import.json',
    },
    // 构建时禁用 dts 生成（类型文件应该在开发时生成，减少构建时间）
    dts: isBuild ? false : "types/auto-import.d.ts", // /types 生成auto-imports.d.ts，里面可以看到自动导入的api
    // 全局引入插件
    imports: [
      // 需要自动导入的插件，自定义导入的API
      "vue",
      "vue-router",
      "pinia",
      // // 自定义预设
      // {
      //   "@vueuse/core": [
      //     // 命名导入
      //     "useToggle", //
      //     "useMouse", // import { useMouse } from '@vueuse/core',
      //     // 设置别名
      //     ["useFetch", "useMyFetch"], // import { useFetch as useMyFetch } from '@vueuse/core',
      //   ],
      // },
      // {
      //   "naive-ui": [
      //     "useDialog",
      //     "useMessage",
      //     "useNotification",
      //     "useLoadingBar",
      //   ],
      // },
    ],
  });
}

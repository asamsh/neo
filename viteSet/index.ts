import vue from "@vitejs/plugin-vue";
import createComponents from "./plugins/vue-comonents";
import createAutoImport from "./plugins/auto-import";
// import createSetupExtend from './plugins/setup-extend'
import createSvgIcon from "./plugins/svg-icon";
import { duplicateLifecycleHooksPlugin } from "./plugins/duplicate-lifecycle-hooks";
import createCleanDist from './plugins/clean-dist'
// import createVueJsx from "./plugins/vue-jsx"
// import createBasicSsl from "./plugins/basic-ssl"
// import createVitePWA from "./plugins/vite-pwa"
// import createCompression from './plugins/compression'

export function createVitePlugins(
  viteEnv: Record<string, string>,
  isBuild = false
) {
  const vitePlugins = [vue()];
  // 传递 isBuild 参数，优化构建时的插件行为
  vitePlugins.push(createComponents(isBuild));
  vitePlugins.push(createAutoImport(isBuild));
  // vitePlugins.push(createSetupExtend())
  // vitePlugins.push(createVueJsx())
  vitePlugins.push(createSvgIcon(isBuild));
  vitePlugins.push(duplicateLifecycleHooksPlugin());
  // 构建模式下，清理 dist 目录但保留 .zip 文件
  isBuild && vitePlugins.push(createCleanDist())
  // isBuild && vitePlugins.push(...createCompression(viteEnv))
  // viteEnv.VITE_OPEN_HTTPS === 'true' && vitePlugins.push(createBasicSsl())
  // viteEnv.VITE_OPEN_PWA === 'true' && vitePlugins.push(createVitePWA() as any)
  return vitePlugins;
}

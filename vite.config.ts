import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import { createVitePlugins } from './viteSet'

// https://vitejs.dev/config/
export default defineConfig((env) => {
  // 读取环境配置变量
  const viteEnv = loadEnv(env.mode, process.cwd()) as Record<string, string>
  console.log('env', env)
  console.log('viteEnv', viteEnv)
  return {
    // 访问基础路径
    base: './',
    publicDir: 'public',
    // 全局定义，优化 tree-shaking
    define: {
      // 优化 vue-i18n tree-shaking
      __VUE_I18N_FULL_INSTALL__: false,
      __VUE_I18N_LEGACY_API__: false,
      __INTLIFY_PROD_DEVTOOLS__: false,
    },
    // 字体引入配置
    // assetsInclude: ['**/*.woff2', '**/*.woff', '**/*.ttf'],
    // 插件配置
    plugins: createVitePlugins(viteEnv, env.command === 'build') || [],

    css: {
      // less 配置
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler', // or 'modern'
          // 注意：已移除 additionalData，避免工具类在每个 scoped 组件中重复打包
          // 工具类已移至 utilities.scss，在 App.vue 中全局引入
          // additionalData: `@use "@/assets/styles/base.scss" as *;`
        }
      }
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@/types': path.resolve(__dirname, 'types/api'),
        '@core': path.resolve(__dirname, 'core'),  // 添加core别名
      },
    },
    // 依赖优化配置
    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        'pinia',
        'pinia-plugin-persistedstate',
        'axios',
        'vue-i18n',
        'naive-ui',
        'clipboard-polyfill',
        'crypto-js',
        'js-cookie',
        'jsencrypt',
        'vconsole'  // ✅ 添加 vconsole，用于调试
      ],
      // 排除开发工具（生产环境不应打包）
      exclude: [],  // ✅ 暂时清空，允许 vconsole 被打包
      // 注意：vconsole 会增加启动时间（1-2秒），调试完成后可以移除
      // exclude: ['vconsole'],
      // 强制预构建，减少首次加载时间
      force: false, // 问题已解决，恢复默认值以提高构建速度
      // 提高依赖扫描性能
      esbuildOptions: {
        target: 'esnext',
        supported: {
          'top-level-await': true
        }
      }
    },
    // vite 相关配置
    server: {
      host: '0.0.0.0', // 启用本地IP
      port: 1002, // 端口号
      open: false, // 自动在浏览器打开
      cors: true, // 允许跨域
      hmr: {
        overlay: true // 显示错误覆盖层
      },
      strictPort: false, // 若端口已被占用则会直接退出
      // 预热常用文件，加快首次访问速度
      warmup: {
        clientFiles: [
          './src/views/**/*.vue',
          './src/components/**/*.vue',
          './src/store/**/*.ts',
          './src/router/**/*.ts'
        ]
      },
      // proxy: {
      //   '/api': {
      //     target: viteEnv.VITE_API_BASE_URL,
      //     changeOrigin: true,
      //     rewrite: path => path.replace('/api/', '/')
      //   }
      // },
    },
    // 打包配置
    build: {
      target: 'esnext', // 使用现代浏览器特性，减小打包体积
      assetsInlineLimit: 2048, // 小于 2KB 的资源内联为 base64（降低以提高缓存效率）
      reportCompressedSize: false, // 禁用 gzip 大小报告，加快构建速度
      sourcemap: false,
      commonjsOptions: {
        ignoreTryCatch: false,
      },
      // 使用 terser 压缩（支持 drop_console 选项）
      minify: 'terser',
      terserOptions: {
        compress: {
          // 生产环境移除 console 和 debugger
          drop_console: env.command === 'build' && viteEnv.VITE_DROP_CONSOLE !== "false",
          drop_debugger: env.command === 'build' && viteEnv.VITE_DROP_CONSOLE !== "false",
          pure_funcs: env.command === 'build' && viteEnv.VITE_DROP_CONSOLE !== "false" 
            ? ['console.log', 'console.info', 'console.debug', 'console.trace'] 
            : [],
          // 额外的压缩优化
          passes: 2, // 多次压缩以获得更好的效果
          unsafe: false, // 安全压缩
          unsafe_comps: false,
          unsafe_math: false,
          unsafe_methods: false,
          unsafe_proto: false,
          unsafe_regexp: false,
          unsafe_undefined: false,
          // 移除未使用的代码
          dead_code: true,
          unused: true,
        },
        format: {
          comments: false, // 移除所有注释
          beautify: false, // 不美化代码
        },
        mangle: {
          safari10: true, // 兼容 Safari 10
        },
      },
      emptyOutDir: false, // 打包时先清空上一次构建生成的目录
      // 确保模块加载顺序，避免循环依赖问题
      modulePreload: {
        polyfill: true
      },
      chunkSizeWarningLimit: 1500, // 静态资源的容量大小
      cssCodeSplit: true, // CSS 代码分割
      rollupOptions: {
        output: {
          // 确保导入顺序，避免循环依赖
          preserveModules: false,
          chunkFileNames: "static/js/[name]-[hash].js",
          entryFileNames: "static/js/[name]-[hash].js",
          assetFileNames: "static/[ext]/[name]-[hash].[ext]",
          // 保守的代码分割策略 - 只分割最大的库，其他都放在一起
          manualChunks(id: string) {
            // 只分割 ethers（体积最大的库），其他都放在一起
            // 这样可以最大化减少体积，同时避免初始化顺序问题
            if (id.includes('node_modules')) {
              // 只分割 ethers.js（体积最大，单独分包）
              if (id.includes('ethers')) {
                return 'vendor-ethers';
              }
              // 其他所有第三方库放在一个 vendor 文件中
              // 这样可以确保 Vue/Pinia 等核心库的初始化顺序正确
              return 'vendor';
            }
            // 源码不分割，保持在一个文件中
            return undefined;
          },
        },
      },
    },
  }
})
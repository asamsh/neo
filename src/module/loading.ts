import type { App } from 'vue'
// 引入loading动画库
// step1: 引入样式
import "loaders.css/loaders.min.css";

// step2: 导入vue-loaders 方法一
// import 'vue-loaders/dist/vue-loaders.css';
// import VueLoaders from 'vue-loaders';
// // 使用：<vue-loaders name="ball-beat"></vue-loaders>

// step2: 使用 separet loader 组件 方法二  利于性能和包大小
import VueLoadersBallBeat from 'vue-loaders/dist/loaders/ball-beat';

export { VueLoadersBallBeat }

export function setupLoading(app: App) {
  app.use(VueLoadersBallBeat)
}

/**
 * https://github.com/Hokid/vue-loaders#loaders
  Loaders
  Preview	  Name	                                Component
            ball-beat	                            <vue-loaders-ball-beat/>
            ball-clip-rotate-multiple	            <vue-loaders-ball-clip-rotate-multiple/>
            ball-clip-rotate-pulse	              <vue-loaders-ball-clip-rotate-pulse/>
            ball-clip-rotate	                    <vue-loaders-ball-clip-rotate/>
            ball-grid-beat	                      <vue-loaders-ball-grid-beat/>
            ball-grid-pulse	                      <vue-loaders-ball-grid-pulse/>
            ball-pulse-rise	                      <vue-loaders-ball-pulse-rise/>
            ball-pulse-sync	                      <vue-loaders-ball-pulse-sync/>
            ball-pulse	                          <vue-loaders-ball-pulse/>
            ball-rotate	                          <vue-loaders-ball-rotate/>
            ball-scale-multiple	                  <vue-loaders-ball-scale-multiple/>
            ball-scale-ripple-multiple	          <vue-loaders-ball-scale-ripple-multiple/>
            ball-scale-ripple	                    <vue-loaders-ball-scale-ripple/>
            ball-scale	                          <vue-loaders-ball-scale/>
            ball-spin-fade-loader	                <vue-loaders-ball-spin-fade-loader/>
            ball-triangle-path	                  <vue-loaders-ball-triangle-path/>
            ball-zig-zag-deflect	                <vue-loaders-ball-zig-zag-deflect/>
            ball-zig-zag	                        <vue-loaders-ball-zig-zag/>
            cube-transition	                      <vue-loaders-cube-transition/>
            line-scale-party	                    <vue-loaders-line-scale-party/>
            line-scale-pulse-out-rapid	          <vue-loaders-line-scale-pulse-out-rapid/>
            line-scale-pulse-out	                <vue-loaders-line-scale-pulse-out/>
            line-scale	                          <vue-loaders-line-scale/>
            line-spin-fade-loader	                <vue-loaders-line-spin-fade-loader/>
            pacman	                              <vue-loaders-pacman/>
            semi-circle-spin	                    <vue-loaders-semi-circle-spin/>
            square-spin	                          <vue-loaders-square-spin/>
            triangle-skew-spin	                  <vue-loaders-triangle-skew-spin/>
 */

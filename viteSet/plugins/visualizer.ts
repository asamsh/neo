import { visualizer } from 'rollup-plugin-visualizer'  //  依赖分析插件

export default function createVisualizer() {
  return visualizer({
    emitFile: false,
    // filename:'stats.html',   //生成分析的文件名
    // title:'', // html标签页标题
    open: true,//如果存在本地服务端口，将在打包后自动展示
    // projectRoot:'./', //文件的根目录，默认在打包好的目录下
  })
}
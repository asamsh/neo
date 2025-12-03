import viteCompression from 'vite-plugin-compression' // 使用 gzip 或者 brotli 来压缩资源
// export default function createCompression(env:ImportMetaEnv) {
//     const { VITE_BUILD_COMPRESS } = env
//     const plugin = []
//     if (VITE_BUILD_COMPRESS) {
//         const compressList = VITE_BUILD_COMPRESS.split(',')
//         if (compressList.includes('gzip')) {
//             // http://doc.ruoyi.vip/ruoyi-vue/other/faq.html#使用gzip解压缩静态文件
//             plugin.push(
//                 viteCompression({
//                     verbose: false,
//                     ext: '.gz',
//                     deleteOriginFile: false
//                 })
//             )
//         }
//         if (compressList.includes('brotli')) {
//             plugin.push(
//                 viteCompression({
//                     verbose: false,
//                     ext: '.br',
//                     algorithm: 'brotliCompress',
//                     deleteOriginFile: false
//                 })
//             )
//         }
//     }
//     return plugin
// }
export default function createCompression() {
    return [
        // gzip 压缩（兼容性好）
        viteCompression({
            verbose: true, //是否在控制台输出压缩结果
            disable: false, //是否禁用,相当于开关在这里
            deleteOriginFile: false, //删除源文件
            threshold: 10240, //体积大于 10KB 才会被压缩
            algorithm: 'gzip', //压缩算法
            ext: '.gz', //文件后缀
        }),
        // brotli 压缩（压缩率更高，约比 gzip 多 20%）
        viteCompression({
            verbose: true,
            disable: false,
            deleteOriginFile: false,
            threshold: 10240,
            algorithm: 'brotliCompress', // brotli 压缩
            ext: '.br',
        })
    ]
}

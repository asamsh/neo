import basicSsl from '@vitejs/plugin-basic-ssl'  // https://cn.vitejs.dev/config/server-options.html#server-https
export default function createBasicSsl() {
   return basicSsl()  // 开启https访问
}
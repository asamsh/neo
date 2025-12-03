/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_OPEN_HTTPS: string;
	readonly VITE_OPEN_PWA: string;
	readonly VITE_APP_API_BASE_URL: string;
}
interface NObject {
  // [key: string]: string | number |  null | void
  [key: string]: string | number | undefined | null | void
}

// 扩展全局属性类型
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
  declare module '@vue/runtime-core' {
    export interface ComponentCustomProperties {
      $Loading:Log
      // $Loading: {
      //   show:(title:string)=>void
      //   hide:()=>any
      // }
    }
  }
}


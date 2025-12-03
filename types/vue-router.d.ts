/// <reference types="vite/client" />

import 'vue-router'

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $route: import('vue-router').RouteLocationNormalizedLoaded
    $router: Router
  }
}

// import { Vue } from 'vue-class-component'
// import { Route, Router } from 'vue-router'

// declare module 'vue' {
//   interface ComponentCustomProperties {
//     $route: Route
//     $router: Router
//   }
// }

// import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title: string;
    deepth: number;
    keepAlive: boolean;
    isLogin: boolean;
    requireAuth?: boolean;
  }
}
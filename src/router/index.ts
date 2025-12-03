import { createRouter, RouteRecordRaw, createWebHashHistory, RouteLocationNormalized, NavigationGuardNext } from 'vue-router';
import Cookie from '@/utils/browser/cookie';

const routes: Array<RouteRecordRaw> = [
    {
        path: '/',
        redirect: '/index',
        component: () => import('@/views/layout.vue'),
        children: [
            {
                path: '/index',
                name: 'index',
                component: () => import('@/views/home/index.vue'),
                meta: {
                    title: '首页',
                    deepth: 1,
                    keepAlive: false,
                    isLogin: true,
                },
            },
            // 用户模块 - 按流程顺序
            {
                path: '/user/login',
                name: 'userLogin',
                component: () => import('@/views/user/login.vue'),
                meta: {
                    title: '登录',
                    deepth: 1,
                    keepAlive: false,
                    isLogin: false,
                },
            },
            {
                path: '/user/register',
                name: 'userRegister',
                component: () => import('@/views/user/register.vue'),
                meta: {
                    title: '创建账户',
                    deepth: 1,
                    keepAlive: false,
                    isLogin: false,
                },
            },
            {
                path: '/user/kyc/start',
                name: 'userKycStart',
                component: () => import('@/views/user/kyc-start.vue'),
                meta: {
                    title: '启动KYC',
                    deepth: 2,
                    keepAlive: false,
                    isLogin: true,
                },
            },
            {
                path: '/user/kyc/status',
                name: 'userKycStatus',
                component: () => import('@/views/user/kyc-status.vue'),
                meta: {
                    title: 'KYC状态',
                    deepth: 2,
                    keepAlive: false,
                    isLogin: true,
                },
            },
            {
                path: '/user/account/setup',
                name: 'userAccountSetup',
                component: () => import('@/views/user/account-setup.vue'),
                meta: {
                    title: '激活账户',
                    deepth: 2,
                    keepAlive: false,
                    isLogin: true,
                },
            },
            {
                path: '/user/account',
                name: 'userAccount',
                component: () => import('@/views/user/account-info.vue'),
                meta: {
                    title: '账户信息',
                    deepth: 2,
                    keepAlive: false,
                    isLogin: true,
                },
            },
            {
                path: '/user/account/balance',
                name: 'userAccountBalance',
                component: () => import('@/views/user/account-balance.vue'),
                meta: {
                    title: '账户余额',
                    deepth: 3,
                    keepAlive: false,
                    isLogin: true,
                },
            },
            {
                path: '/user/account/transactions',
                name: 'userAccountTransactions',
                component: () => import('@/views/user/account-transactions.vue'),
                meta: {
                    title: '交易记录',
                    deepth: 3,
                    keepAlive: false,
                    isLogin: true,
                },
            },
            // 卡片模块
            {
                path: '/cards',
                name: 'cards',
                component: () => import('@/views/cards/index.vue'),
                meta: {
                    title: '卡片列表',
                    deepth: 2,
                    keepAlive: false,
                    isLogin: true,
                },
            },
            {
                path: '/cards/:uuid',
                name: 'cardDetail',
                component: () => import('@/views/cards/detail.vue'),
                meta: {
                    title: '卡片详情',
                    deepth: 3,
                    keepAlive: false,
                    isLogin: true,
                },
            },
            {
                path: '/cards/order/virtual',
                name: 'cardOrderVirtual',
                component: () => import('@/views/cards/order-virtual.vue'),
                meta: {
                    title: '订购虚拟卡',
                    deepth: 3,
                    keepAlive: false,
                    isLogin: true,
                },
            },
            {
                path: '/user/profile',
                name: 'userProfile',
                component: () => import('@/views/user/profile.vue'),
                meta: {
                    title: '个人中心',
                    deepth: 2,
                    keepAlive: false,
                    isLogin: true,
                },
            },
        ],
    },
];

const router = createRouter({
    history: createWebHashHistory(),
    routes,
    scrollBehavior(_to: RouteLocationNormalized, _from: RouteLocationNormalized, savedPosition: { left: number; top: number } | null) {
        if (savedPosition) {
            return savedPosition;
        } else {
            return { top: 0 };
        }
    },
});

// // 路由守卫
router.beforeEach((to: RouteLocationNormalized, from: RouteLocationNormalized, next: NavigationGuardNext) => {
    // 设置页面标题
    if (to.meta.title) {
        document.title = `${to.meta.title} - Neo Bank`
    }
    
    // 从 Cookie 读取 token（不依赖 store，避免循环依赖）
    const token = Cookie.get('Token', '')
    
    // 检查是否需要登录
    const requiresAuth = to.meta.isLogin === true
    
    if (requiresAuth) {
        // 如果没有 token，跳转到登录页
        if (!token) {
            console.log('⚠️ 未登录，跳转到登录页')
            next({
                path: '/user/login',
                query: { redirect: to.fullPath } // 保存原始路径，登录后可以跳转回来
            })
            return
        }
    }
    
    // 如果已登录且访问登录页，只跳转到之前保存的路径（如果有），否则保持当前页面
    if (to.path === '/user/login' && token) {
        const redirect = to.query.redirect as string
        if (redirect) {
            console.log('✅ 已登录，跳转到之前保存的路径:', redirect)
            next(redirect)
            return
        }
        // 如果没有 redirect 参数，保持当前页面（不跳转到 /index）
        console.log('✅ 已登录，保持在当前页面')
        next()
        return
    }
    
    // 如果已登录且访问注册页，只跳转到之前保存的路径（如果有），否则保持当前页面
    if (to.path === '/user/register' && token) {
        const redirect = to.query.redirect as string
        if (redirect) {
            console.log('✅ 已登录，跳转到之前保存的路径:', redirect)
            next(redirect)
            return
        }
        // 如果没有 redirect 参数，保持当前页面（不跳转到 /index）
        console.log('✅ 已登录，保持在当前页面')
        next()
        return
    }
    
    // 判断是否是直接访问登录/注册页（不是从需要登录的页面跳转）
    // 注意：刷新页面时 from.path 可能是空字符串或 '/'
    const isDirectAccess = !from.path || 
                          from.path === '/' || 
                          from.path === to.path ||
                          (from.meta?.isLogin !== true && from.path !== '/user/login' && from.path !== '/user/register')
    
    // 如果直接访问登录页且未登录，清理 redirect 参数
    if (to.path === '/user/login' && !token) {
        // 如果是直接访问（刷新页面）且有 redirect 参数，清理它
        // 但允许从注册页跳转到登录页时保留参数
        if (isDirectAccess && to.query.redirect && from.path !== '/user/register') {
            next({ path: '/user/login', replace: true })
            return
        }
        // 如果 URL 中有其他不必要的参数，也清理它们（但排除从注册页跳转的情况）
        if (isDirectAccess && Object.keys(to.query).length > 0 && from.path !== '/user/register') {
            next({ path: '/user/login', replace: true })
            return
        }
    }
    
    // 如果直接访问注册页且未登录，允许访问（不清理参数，允许正常访问）
    // 注册页应该允许未登录用户访问，不需要特殊处理
    if (to.path === '/user/register' && !token) {
        // 直接允许访问，不做任何重定向
        next()
        return
    }
    
    // 继续导航
    next()
})

export default router;
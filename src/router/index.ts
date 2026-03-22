import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'

// 统一在这里声明所有路由
const routes = [
    {
        path: '/', // 路由地址
        name: 'Index', // 命名路由
        component: () => import('@/views/index.vue'), // 对应组件
        meta: { // meta 信息
            title: 'TUTE学生规章制度问答助手' // 页面标题
        }
    },
    {
        path: '/customer-service/chat/:chatId?', // 路由地址，支持可选的chatId参数
        name: 'CustomerServiceChatPage', // 命名路由
        component: () => import('@/views/CustomerServiceChatPage.vue'), // 对应组件
        meta: { // meta 信息
            title: '智能客服聊天页' // 页面标题
        }
    },
    {
        path: '/login', // 路由地址
        name: 'Login', // 命名路由
        component: () => import('@/views/LoginPage.vue'), // 对应组件
        meta: { // meta 信息
            title: '系统登录' // 页面标题
        }
    },
    {
        path: '/register', // 路由地址
        name: 'Register', // 命名路由
        component: () => import('@/views/RegisterPage.vue'), // 对应组件
        meta: { // meta 信息
            title: '用户注册' // 页面标题
        }
    },
    // 管理员后台布局
    {
        path: '/admin', // 路由地址
        name: 'AdminLayout', // 命名路由 - 管理员后台布局
        component: () => import('@/views/admin/admin.vue'), // 对应组件
        meta: { 
            title: '管理员后台' // 页面标题
        },
        children: [
            {
                path: '', // 默认子路由
                name: 'AdminHome', // 命名路由 - 管理员首页
                component: () => import('@/views/admin/Home.vue'), // 对应组件
                meta: { 
                    title: '管理员首页' // 页面标题
                }
            },
            {
                path: 'home', // 管理员首页
                name: 'AdminHomeExplicit', // 命名路由 - 管理员首页（显式路径）
                component: () => import('@/views/admin/Home.vue'), // 对应组件
                meta: { 
                    title: '管理员首页' // 页面标题
                }
            },
            {
                path: 'content', // 内容管理
                name: 'AdminContent', // 命名路由 - 内容管理
                component: () => import('@/views/admin/Content.vue'), // 对应组件
                meta: { 
                    title: '内容管理' // 页面标题
                }
            },
            {
                path: 'knowledge', // 知识库管理
                name: 'AdminKnowledge', // 命名路由 - 知识库管理
                component: () => import('@/views/admin/Knowledge.vue'), // 对应组件
                meta: { 
                    title: '知识库管理' // 页面标题
                }
            },
            {
                path: 'user', // 用户管理
                name: 'AdminUser', // 命名路由 - 用户管理
                component: () => import('@/views/admin/AdminUser.vue'), // 对应组件
                meta: { 
                    title: '用户管理' // 页面标题
                }
            }
        ]
    }
]

// 创建路由
const router = createRouter({
    // 指定路由策略，hash 模式指的是 URL 的路径是通过 hash 符号（#）进行标识
    history: createWebHashHistory(),
    // routes: routes 的缩写
    routes,
})

// ES6 模块导出语句，它用于将 router 对象导出，以便其他文件可以导入和使用这个对象
export default router
import './assets/main.css'

import './assets/iconfonts/iconfont.css'
import { createApp } from 'vue'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
// 导入路由
import router from './router'
// 注册 SVG Icon
import 'virtual:svg-icons-register'
// 引入全局状态管理 Pinia
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'; 

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

console.log('✅ Worker 源已设置:', pdfjsLib.GlobalWorkerOptions.workerSrc);
const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

// 应用 Pinia
app.use(pinia)
// 应用路由
app.use(router)
app.use(ElementPlus)
app.mount('#app')

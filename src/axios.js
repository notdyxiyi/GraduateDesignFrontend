import axios from "axios";
import { message } from "ant-design-vue";
// 注意：在拦截器中直接使用 useUserStore() 有时会有时机问题，
// 但如果在 main.js 中 pinia 已挂载，通常没问题。
import { useUserStore } from "@/stores/userStore"; 

// 创建 Axios 实例
const instance = axios.create({
    baseURL: "http://localhost:8000",
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// --- 请求拦截器 ---
instance.interceptors.request.use(
    (config) => {
        try {
            const userStore = useUserStore();
            if (userStore && userStore.token) {
                config.headers['Authorization'] = `Bearer ${userStore.token}`;
                console.log('🚀 [Request] Token 已注入:', userStore.token.substring(0, 10) + '...');
            }
        } catch (e) {
            console.warn('⚠️ [Request] 获取 Store 失败，可能是 Pinia 未初始化', e);
        }
        
        console.log('🚀 [Request] 发起请求:', config.method?.toUpperCase(), config.url);
        return config;
    },
    (error) => {
        console.error('❌ [Request] 发送阶段错误:', error);
        message.error('网络请求失败');
        return Promise.reject(error);
    }
);

// --- 响应拦截器 ---
instance.interceptors.response.use(
    (response) => {
        // 2xx 状态码进入这里
        console.log('✅ [Response] 成功:', response.status, response.config.url);
        return response;
    },
    (error) => {
        // ⚠️ 非 2xx 状态码进入这里 (如 401, 500)
        console.error('❌❌❌ [Response] 捕获到 HTTP 错误！❌❌❌');
        console.error('完整错误对象:', error);
        
        // 1. 获取正确的状态码 (Axios 中是 status，不是 code)
        const status = error.response?.status; 
        const responseData = error.response?.data;
        
        console.error('🔍 状态码:', status);
        console.error('🔍 返回数据:', responseData);

        if (error.response) {
            // 服务器返回了状态码 (4xx, 5xx)
            
            // ⚠️ 兼容后端返回结构：可能是 { detail: "..." } (FastAPI 默认) 或 { message: "..." }
            const errorMsg = responseData?.detail || responseData?.message || responseData?.msg || '未知错误';

            switch (status) {
                case 400:
                    console.warn('⚠️ 400 错误:', errorMsg);
                    message.error(errorMsg || '请求参数错误');
                    break;
                case 401:
                    console.warn('⚠️ 401 未授权:', errorMsg);
                    message.error('登录已过期或未授权，请重新登录');
                    
                    // 执行登出逻辑
                    try {
                        const userStore = useUserStore();
                        if(userStore) userStore.logout(); // 确保你的 store 有 logout 动作
                        // 如果需要跳转，这里可以引入 router 进行跳转
                        // router.push('/login'); 
                    } catch (e) {
                        console.error('清除用户信息失败', e);
                    }
                    break;
                case 403:
                    message.error('拒绝访问 (403)');
                    break;
                case 404:
                    message.error('资源不存在 (404)');
                    break;
                case 500:
                    message.error('服务器内部错误 (500)');
                    break;
                default:
                    message.error(`请求失败：${status} - ${errorMsg}`);
            }
        } else if (error.request) {
            // 请求发出但没收到响应 (断网、超时)
            console.error('⚠️ 网络错误或超时:', error.request);
            message.error('网络连接超时，请检查服务器是否启动');
        } else {
            // 配置错误
            console.error('⚠️ 请求配置错误:', error.message);
            message.error('请求配置错误');
        }
        
        // 必须 reject，否则组件里的 .catch() 不会触发
        return Promise.reject(error);
    }
);

export default instance;
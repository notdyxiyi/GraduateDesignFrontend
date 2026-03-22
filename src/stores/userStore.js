import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 用户信息状态
  const userInfo = ref(null)
  const token = ref(localStorage.getItem('authToken') || '')
  const isAuthenticated = ref(!!token.value)

  // 登录方法
  const login = (userData) => {
    console.log('执行登录，用户数据:', userData)
    if (userData.token) {
      token.value = userData.token
      localStorage.setItem('authToken', userData.token)
      isAuthenticated.value = true
      console.log('Token 已设置:', token.value)
    }
    
    if (userData.user) {
      userInfo.value = userData.user
      console.log('用户信息已设置:', userInfo.value)
    }
  }

  // 登出方法
  const logout = () => {
    console.log('执行登出')
    token.value = ''
    userInfo.value = null
    isAuthenticated.value = false
    localStorage.removeItem('authToken')
    console.log('登出完成')
  }

  // 检查认证状态
  const checkAuth = () => {
    console.log('检查认证状态，token 存在:', !!token.value)
    if (token.value) {
      isAuthenticated.value = true
    } else {
      isAuthenticated.value = false
    }
  }

  return {
    userInfo,
    token,
    isAuthenticated,
    login,
    logout,
    checkAuth
  }
}, {
  // 持久化配置
  persist: {
    key: 'user-store',
    storage: localStorage,
    paths: ['userInfo', 'token', 'isAuthenticated']
  }
})
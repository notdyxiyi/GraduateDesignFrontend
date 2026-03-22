import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getUserInfo } from '@/api/admin/users'
import { removeToken } from '@/composables/cookie'

export const useUserStore = defineStore('user', () => {
  // 用户信息
  const userInfo = ref({})
  // 登录令牌
  const token = ref('')
  // 登录状态
  const isAuthenticated = ref(false)

  // 登录方法
  function login(loginData) {
    const { token: newToken, user } = loginData
    token.value = newToken
    userInfo.value = user || {}
    isAuthenticated.value = true
  }

  // 设置用户信息
  function setUserInfo() {
    // 调用后头获取用户信息接口
    getUserInfo().then(res => {
      if (res.success == true) {
        userInfo.value = res.data
      }
    })
  }

  // 退出登录
  function logout() {
    // 删除 cookie 中的 token 令牌
    removeToken()
    // 删除登录用户信息
    userInfo.value = {}
    token.value = ''
    isAuthenticated.value = false
  }

  return { userInfo, token, isAuthenticated, login, setUserInfo, logout }
}, 
{
  // 开启持久化
  persist: {
    key: 'user',
    storage: localStorage,
    paths: ['userInfo', 'token', 'isAuthenticated']
  },
}
)
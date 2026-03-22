<template>
  <div class="p-4">
    <h2 class="text-xl font-bold mb-4">Pinia Store 测试</h2>
    
    <div class="bg-gray-100 p-4 rounded mb-4">
      <h3 class="font-semibold mb-2">当前状态:</h3>
      <p>用户信息: {{ userStore.userInfo }}</p>
      <p>Token: {{ userStore.token }}</p>
      <p>是否认证: {{ userStore.isAuthenticated }}</p>
    </div>

    <div class="space-x-2">
      <button 
        @click="testLogin" 
        class="bg-blue-500 text-white px-4 py-2 rounded"
      >
        测试登录
      </button>
      
      <button 
        @click="userStore.logout" 
        class="bg-red-500 text-white px-4 py-2 rounded"
      >
        登出
      </button>
      
      <button 
        @click="checkState" 
        class="bg-green-500 text-white px-4 py-2 rounded"
      >
        检查状态
      </button>
    </div>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()

const testLogin = () => {
  userStore.login({
    token: 'test-token-123',
    user: {
      username: 'testuser',
      email: 'test@example.com'
    }
  })
}

const checkState = () => {
  console.log('当前Store状态:', {
    userInfo: userStore.userInfo,
    token: userStore.token,
    isAuthenticated: userStore.isAuthenticated
  })
}
</script>
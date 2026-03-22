import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getBlogSettingsDetail } from '@/api/frontend/blogsettings'

export const useBlogSettingsStore = defineStore('blogsettings', () => {
  // 博客设置信息
  const blogSettings = ref({})
  // 标记是否正在加载
  const isLoading = ref(false)

  // 获取博客设置信息
  async function getBlogSettings() {
    // 如果已经有数据，直接返回，不重复请求
    if (blogSettings.value && Object.keys(blogSettings.value).length > 0) {
      console.log('博客设置已存在，无需重复请求')
      return blogSettings.value
    }

    // 如果正在加载中，也直接返回
    if (isLoading.value) {
      console.log('博客设置正在加载中...')
      return blogSettings.value
    }

    // 设置加载状态
    isLoading.value = true
    
    try {
      console.log('请求获取博客设置信息')
      const res = await getBlogSettingsDetail()
      
      if (res.success) {
        blogSettings.value = res.data
        console.log('博客设置获取成功:', blogSettings.value)
        return blogSettings.value
      } else {
        console.error('获取博客设置失败:', res.message)
        return null
      }
    } catch (error) {
      console.error('请求博客设置时发生错误:', error)
      return null
    } finally {
      // 重置加载状态
      isLoading.value = false
    }
  }

  // 清除缓存的方法
  function clearCache() {
    blogSettings.value = {}
    console.log('博客设置缓存已清除')
  }

  return { 
    blogSettings, 
    getBlogSettings,
    clearCache,
    isLoading 
  }
}, {
  // 持久化配置
  persist: {
    key: 'blogsettings-store',
    storage: localStorage,
    paths: ['blogSettings'] // 只持久化blogSettings字段
  }
})
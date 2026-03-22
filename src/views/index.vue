<template>
  <Layout>
    <!-- 主内容区域 -->
    <template #main-content>
      <div class="h-screen flex flex-col">
        <!-- 首页内容 -->
        <RouterView />
      </div>
    </template>
  </Layout>
</template>

<script setup>
import { ref, watch } from "vue";
import Layout from "@/layouts/Layout.vue";

// 用户输入的消息
const userMessage = ref("");

watch(userMessage, (newText) => {
  console.log(`子组件传递的新值：${newText}`);
});
</script>

<style scoped>
/* 首页样式 */
</style>

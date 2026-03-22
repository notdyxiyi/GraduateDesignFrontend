<template>
  <div>管理员首页</div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/userStore";
import { ElMessage } from "element-plus";

const router = useRouter();
const userStore = useUserStore();

// 退出登录
const handleLogout = () => {
  userStore.logout();
  ElMessage.success("已退出登录");
  router.push({ name: "Login" });
};
</script>

<style scoped></style>

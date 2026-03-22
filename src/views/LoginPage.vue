<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100"
  >
    <div class="w-[520px]">
      <!-- 登录卡片 -->
      <div class="bg-white rounded-2xl shadow-xl overflow-hidden">
        <!-- 头部 -->
        <div
          class="bg-gradient-to-r from-blue-600 to-indigo-600 p-12 text-center"
        >
          <div class="flex justify-center mb-6">
            <div
              class="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center"
            >
              <svg-icon
                name="customer-service-logo"
                custom-css="w-12 h-12 text-white"
              ></svg-icon>
            </div>
          </div>
          <h1 class="text-4xl font-bold text-white mb-3">欢迎回来</h1>
          <p class="text-blue-100 text-lg">TUTE 智能客服平台</p>
        </div>

        <!-- 登录区域 -->
        <div class="p-12">
          <!-- 输入区域 -->
          <div class="space-y-6">
            <!-- 角色选择 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                角色
              </label>
              <a-select
                v-model:value="loginForm.role"
                size="large"
                placeholder="请选择角色"
                class="h-12"
              >
                <a-select-option value="admin">管理员</a-select-option>
                <a-select-option value="student">学生</a-select-option>
              </a-select>
            </div>

            <!-- 用户名输入 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                用户名
              </label>
              <a-input
                v-model:value="loginForm.username"
                size="large"
                placeholder="请输入用户名"
                autocomplete="username"
                class="h-12"
              >
                <template #prefix>
                  <UserOutlined class="text-gray-400 text-lg" />
                </template>
              </a-input>
            </div>

            <!-- 密码输入 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                密码
              </label>
              <a-input-password
                v-model:value="loginForm.password"
                size="large"
                placeholder="请输入密码"
                autocomplete="current-password"
                class="h-12"
              >
                <template #prefix>
                  <LockOutlined class="text-gray-400 text-lg" />
                </template>
              </a-input-password>
            </div>
          </div>

          <!-- 登录按钮 -->
          <div class="mt-8">
            <a-button
              type="primary"
              @click="handleLogin"
              size="large"
              block
              :loading="loading"
              class="h-14 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <span v-if="!loading">登 录</span>
              <span v-else>登录中...</span>
            </a-button>
          </div>

          <!-- 附加信息 -->
          <div class="mt-6 text-center">
            <p class="text-gray-500 text-sm">
              还没有账号？
              <a
                href="#"
                @click.prevent="goToRegister"
                class="text-blue-600 hover:text-blue-700 font-medium"
              >
                立即注册
              </a>
            </p>
          </div>
        </div>

        <!-- 底部信息 -->
        <div class="bg-gray-50 px-12 py-6 text-center">
          <p class="text-gray-600">© 2024 TUTE 智能客服系统</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { message } from "ant-design-vue";
import { UserOutlined, LockOutlined } from "@ant-design/icons-vue";
import SvgIcon from "@/components/SvgIcon.vue";
import { useUserStore } from "@/stores/userStore";
import instance from "@/axios";

const router = useRouter();
const userStore = useUserStore();

// 登录数据
const loginForm = reactive({
//  username: "admin",
 // password: "admin",
  //role: "admin", // 默认选择学生角色
  username:"notdyxiyi",
  password:"notdyxiyi",
  role:"student"
});

// 加载状态
const loading = ref(false);

// 登录处理函数
const handleLogin = async () => {
  // 基础验证
  if (!loginForm.username || !loginForm.password) {
    message.warning("请输入用户名和密码");
    return;
  }

  try {
    loading.value = true;

    // 调用后端登录 API
    const response = await instance.post("/login", {
      username: loginForm.username,
      password: loginForm.password,
      role: loginForm.role,
    });

    // 假设后端返回格式为 { code: 200, data: { token, user } }
    if (response.data && response.data.code === 200) {
      const { token, user } = response.data.data;

      message.success("登录成功！");

      // 使用 Pinia store 保存用户信息
      userStore.login({
        token: token,
        user: user || { username: loginForm.username },
      });

      // 根据角色跳转到不同页面
      setTimeout(() => {
        if (loginForm.role === "admin") {
          router.push({ name: "AdminHome" }); // 跳转到管理员首页
        } else {
          router.push({ name: "Index" });
        }
      }, 500);
    } else {
      message.error(response.data?.message || "登录失败，请检查用户名和密码");
    }
  } catch (error) {
    console.error("登录错误:", error);
    const errorMsg =
      error.response?.data?.message || error.message || "网络错误，请稍后重试";
    message.error(errorMsg);
  } finally {
    loading.value = false;
  }
};

// 跳转到注册页
const goToRegister = () => {
  router.push({ name: "Register" });
};
</script>

<style scoped>
/* 输入框过渡动画 */
:deep(.ant-input-affix-wrapper),
:deep(.ant-input-password) {
  transition: all 0.3s;
}

:deep(.ant-input-affix-wrapper:hover),
:deep(.ant-input-password:hover) {
  border-color: #3b82f6;
}

:deep(.ant-input-affix-wrapper-focused),
:deep(.ant-input-password-focused) {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
}
</style>

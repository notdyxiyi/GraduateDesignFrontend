<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100"
  >
    <div class="w-[480px]">
      <!-- 注册卡片 -->
      <div class="bg-white rounded-2xl shadow-xl overflow-hidden">
        <!-- 头部 -->
        <div
          class="bg-gradient-to-r from-blue-600 to-indigo-600 p-10 text-center"
        >
          <div class="flex justify-center mb-4">
            <div
              class="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center"
            >
              <svg-icon
                name="customer-service-logo"
                custom-css="w-10 h-10 text-white"
              ></svg-icon>
            </div>
          </div>
          <h1 class="text-3xl font-bold text-white mb-2">用户注册</h1>
          <p class="text-blue-100 text-base">TUTE 智能客服平台</p>
        </div>

        <!-- 注册表单 -->
        <div class="p-10">
          <a-form
            :model="registerForm"
            :rules="registerRules"
            ref="registerFormRef"
            @finish="handleRegister"
            layout="vertical"
          >
            <!-- 用户名输入框 -->
            <a-form-item label="用户名" name="username">
              <a-input
                v-model:value="registerForm.username"
                size="large"
                placeholder="请输入用户名"
                autocomplete="username"
              >
                <template #prefix>
                  <UserOutlined class="text-gray-400" />
                </template>
              </a-input>
            </a-form-item>

            <!-- 密码输入框 -->
            <a-form-item label="密码" name="password">
              <a-input-password
                v-model:value="registerForm.password"
                size="large"
                placeholder="请输入密码"
                autocomplete="new-password"
              >
                <template #prefix>
                  <LockOutlined class="text-gray-400" />
                </template>
              </a-input-password>
            </a-form-item>

            <!-- 确认密码输入框 -->
            <a-form-item label="确认密码" name="confirmPassword">
              <a-input-password
                v-model:value="registerForm.confirmPassword"
                size="large"
                placeholder="请再次输入密码"
                autocomplete="new-password"
              >
                <template #prefix>
                  <LockOutlined class="text-gray-400" />
                </template>
              </a-input-password>
            </a-form-item>

            <!-- 邮箱输入框 -->
            <a-form-item label="邮箱" name="email">
              <a-input
                v-model:value="registerForm.email"
                size="large"
                placeholder="请输入邮箱地址"
                autocomplete="email"
              >
                <template #prefix>
                  <MailOutlined class="text-gray-400" />
                </template>
              </a-input>
            </a-form-item>

            <!-- 手机号输入框 -->
            <a-form-item label="手机号" name="phone">
              <a-input
                v-model:value="registerForm.phone"
                size="large"
                placeholder="请输入手机号"
                autocomplete="tel"
              >
                <template #prefix>
                  <MobileOutlined class="text-gray-400" />
                </template>
              </a-input>
            </a-form-item>

            <!-- 注册按钮 -->
            <a-form-item class="mb-0">
              <a-button
                type="primary"
                html-type="submit"
                size="large"
                block
                :loading="loading"
                class="h-12 text-lg font-medium mt-4"
              >
                {{ loading ? "注册中..." : "注册" }}
              </a-button>
            </a-form-item>
          </a-form>
        </div>

        <!-- 底部信息 -->
        <div class="bg-gray-50 px-10 py-5 text-center">
          <p class="text-gray-600">
            已有账号？
            <a
              href="#"
              @click.prevent="goToLogin"
              class="text-blue-600 hover:text-blue-700 font-medium"
            >
              立即登录
            </a>
          </p>
          <p class="text-gray-600 mt-3">© 2024 TUTE 智能客服系统</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { message } from "ant-design-vue";
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  MobileOutlined,
} from "@ant-design/icons-vue";
import SvgIcon from "@/components/SvgIcon.vue";
import instance from "@/axios";
const router = useRouter();

// 注册表单数据
const registerForm = reactive({
  username: "notdyxiyi",
  password: "notdyxiyi",
  confirmPassword: "notdyxiyi",
  email: "1247435021@qq.com",
  phone: "11111111",
});

// 表单验证规则
const registerRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    {
      min: 3,
      max: 20,
      message: "用户名长度应在 3-20 个字符之间",
      trigger: "blur",
    },
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, message: "密码至少 6 位", trigger: "blur" },
  ],
  confirmPassword: [
    { required: true, message: "请再次输入密码", trigger: "blur" },
    {
      validator: (rule, value) => {
        if (!value) return Promise.resolve();
        if (value !== registerForm.password) {
          return Promise.reject("两次输入的密码不一致");
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
  email: [
    { required: true, message: "请输入邮箱", trigger: "blur" },
    {
      type: "email",
      message: "请输入有效的邮箱地址",
      trigger: "blur",
    },
  ],
  phone: [
    { required: true, message: "请输入手机号", trigger: "blur" },
    // {
    //   pattern: /^1[3-9]\d{9}$/,
    //   message: "请输入正确的手机号码",
    //   trigger: "blur",
    // },
  ],
};

// 加载状态
const loading = ref(false);
const registerFormRef = ref();

// 注册处理函数
const handleRegister = async () => {
  try {
    loading.value = true;

    // 调用后端注册 API
    const response = instance.post("/register", {
      username: registerForm.username,
      password: registerForm.password,
      email: registerForm.email,
      phone: registerForm.phone,
    });

    if (response.ok) {
      const data = await response.json();
      message.success("注册成功！即将跳转到登录页...");

      // 延迟跳转到登录页
      setTimeout(() => {
        router.push({ name: "Login" });
      }, 1500);
    } else {
      const errorData = await response.json();
      message.error(errorData.message || "注册失败，请稍后重试");
    }
  } catch (error) {
    console.error("注册错误:", error);
    message.error("网络错误，请稍后重试");
  } finally {
    loading.value = false;
  }
};

// 跳转到登录页
const goToLogin = () => {
  router.push({ name: "Login" });
};
</script>

<style scoped>
/* 可以添加一些自定义样式 */
</style>

<template>
  <div :class="containerClass">
    <div
      class="bg-gray-100 rounded-3xl px-4 py-3 mx-4 border border-gray-200 flex flex-col"
    >
      <textarea
        :placeholder="props.placeholder"
        class="bg-transparent border-none outline-none w-full text-sm resize-none min-h-[24px]"
        rows="2"
        v-model="userMessage"
        @input="autoResize"
        @keydown.enter="handleEnter"
        ref="textareaRef"
        :disabled="isGenerating"
      ></textarea>

      <!-- 下方容器 -->
      <div class="flex mt-3">
        <a-tooltip placement="top">
          <!-- Tooltip 提示文字 -->
          <template #title>
            <span>请输入你的问题</span>
          </template>

          <!-- 发送按钮 -->
          <button
            class="flex items-center justify-center bg-[#4d6bfe] rounded-full w-8 h-8 border border-[#4d6bfe] hover:bg-[#3b5bef] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            @click="handleButtonClick"
            :disabled="!isGenerating && !userMessage.trim()"
          >
            <SvgIcon
              v-if="!isGenerating"
              name="up-arrow"
              customCss="w-5 h-5 text-white"
            ></SvgIcon>
            <i v-else class="iconfont icon-bg-suspend"></i>
          </button>
        </a-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from "vue";
import SvgIcon from "@/components/SvgIcon.vue";
import { message } from "ant-design-vue";
// 导入Pinia store
import { useChatStore } from "@/stores/chatStore";

// 获取 chat store
const chatStore = useChatStore();

// 接收父组件传递的属性
const props = defineProps({
  // textarea 中用户输入的用户消息
  modelValue: {
    type: String,
    required: true,
  },
  isGenerating: {
    // ✅ 新增：接收生成状态
    type: Boolean,
    default: false,
  },
  containerClass: {
    // 自定义根容器样式
    type: String,
    default: "",
  },
  placeholder: {
    // 设置 textarea placeholder 提示
    type: String,
    default: "给小哈 AI 机器人发送消息",
  },
});

// 定义 emits
const emit = defineEmits(["update:modelValue", "sendMessage", "stop"]);

// 计算属性，用于 v-model 的双向绑定
const userMessage = computed({
  get() {
    return props.modelValue;
  },
  set(value) {
    emit("update:modelValue", value);
  },
});

// ✅ 处理按钮点击（发送或停止）
const handleButtonClick = () => {
  debugger;
  if (props.isGenerating) {
    // 正在生成中，点击的是停止按钮
    emit("stop");
  } else {
    // 未生成，点击的是发送按钮
    handleSendMessage();
  }
};

// 下拉框容器引用
const selectRef = ref(null);

// 点击外部区域关闭下拉菜单
const handleClickOutside = (event) => {
  if (selectRef.value && !selectRef.value.contains(event.target)) {
    isModelDropdownOpen.value = false;
  }
};

// 挂载时添加事件监听器
onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});

// 卸载时移除事件监听器
onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});

// 处理发送消息
const handleSendMessage = () => {
  debugger;
  // 若消息为空
  if (!userMessage.value.trim()) {
    message.warning("消息不能为空");
    return;
  }

  // 触发 send 事件，传递消息内容给父组件
  emit("send", userMessage.value.trim());

  // 清空输入框（由父组件通过 v-model 控制）
  // userMessage.value = ""; // 这行删除，由父组件处理
  console.log("触发 send 事件，消息内容:", userMessage.value);
};

// 文本域引用
const textareaRef = ref(null);

// 自动调整文本域高度
const autoResize = () => {
  const textarea = textareaRef.value;
  if (textarea) {
    // 重置高度以获取正确的滚动高度
    textarea.style.height = "auto";

    // 计算新高度，但最大不超过 300px
    const newHeight = Math.min(textarea.scrollHeight, 300);
    textarea.style.height = newHeight + "px";

    // 如果内容超出 300px，则启用滚动
    textarea.style.overflowY = textarea.scrollHeight > 300 ? "auto" : "hidden";
  }
};

// 监听 textarea 回车事件
const handleEnter = (event) => {
  console.log("回车键被按下", event.target.value);
  // 主动调用发送消息方法
  handleSendMessage();
};
</script>

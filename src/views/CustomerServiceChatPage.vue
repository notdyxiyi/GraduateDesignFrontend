<template>
  <Layout>
    <!-- 主内容区域 -->
    <template #main-content>
      <div class="h-screen flex flex-col overflow-hidden" ref="chatContainer">
        <a-tooltip placement="right">
          <!-- Tooltip 提示文字 -->
          <template #title>
            <span>返回首页</span>
          </template>
          <!-- 返回首页按钮 -->
          <div class="fixed top-4 left-4 z-10">
            <button
              class="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center cursor-pointer shadow-xs hover:bg-gray-100 transition-all duration-200"
              @click="jumpHomePage"
            >
              <SvgIcon name="back" customCss="w-5 h-5 text-gray-500"></SvgIcon>
            </button>
          </div>
        </a-tooltip>

        <!-- 右上角浮动设置按钮 -->
        <div class="fixed top-4 right-4 z-10">
          <a-tooltip placement="left">
            <!-- Tooltip 提示文字 -->
            <template #title>
              <span>设置</span>
            </template>
            <!-- 设置按钮 -->
            <button
              class="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center cursor-pointer shadow-xs hover:bg-gray-100 hover:shadow-xl transition-all duration-200"
              @click="showSettingsDrawer"
            >
              <SvgIcon
                name="settings"
                customCss="w-5 h-5 text-gray-500"
              ></SvgIcon>
            </button>
          </a-tooltip>
        </div>

        <!-- 聊天记录区域 -->
        <div
          class="flex-1 overflow-y-auto max-w-3xl mx-auto pb-24 pt-4 px-4 w-full"
        >
          <!-- 遍历聊天记录 -->
          <template v-for="(chat, index) in chatList" :key="index">
            <!-- 用户提问消息（靠右） -->
            <div>
              <!-- 用户提问消息（靠右） -->
              <div
                v-if="chat.role === 'user'"
                class="flex justify-end mb-4 group"
              >
                <div class="quesiton-container relative">
                  <p>{{ chat.content }}</p>

                  <!-- 操作按钮移到消息内部下方 -->
                  <div class="action-buttons">
                    <i
                      class="iconfont icon-fuzhi"
                      title="复制"
                      @click="handleCopy(chat.content)"
                    ></i>
                    <i
                      title="编辑"
                      class="iconfont icon-bianji"
                      @click="handleEditRegenerate(chat)"
                    ></i>
                    <i
                      class="iconfont icon-shanchu"
                      title="删除"
                      @click="handleDel(chat)"
                    ></i>
                  </div>
                </div>
              </div>
            </div>

            <!-- 大模型回复消息（靠左）- 修改后 ✅ -->
            <div v-if="chat.role === 'assistant'" class="flex mb-4 group">
              <!-- 头像 -->
              <div class="flex-shrink-0 mr-3">
                <div
                  class="w-8 h-8 rounded-full flex items-center justify-center border border-gray-200"
                >
                  <SvgIcon
                    name="customer-service-logo"
                    customCss="w-5 h-5"
                  ></SvgIcon>
                </div>
              </div>

              <!-- 回复的内容 -->
              <div class="p-1 mb-2 max-w-[90%] assistant-container relative">
                <div
                  v-if="chat.loading"
                  class="flex items-center space-x-2 text-gray-500"
                >
                  <LoadingDots />
                  <span class="text-sm">AI 正在思考...</span>
                </div>

                <StreamMarkdownRender v-else :content="chat.content" />

                <!-- 引用链接列表 -->
                <div
                  v-if="
                    chat.citation_details && chat.citation_details.length > 0
                  "
                  class="mt-3 pt-3 border-t border-gray-200"
                >
                  <div class="text-sm font-medium text-gray-700 mb-2">
                    参考资料：
                  </div>
                  <div class="space-y-1">
                    <a
                      v-for="ref in chat.citation_details"
                      :key="ref.index"
                      class="text-blue-600 hover:text-blue-800 text-sm cursor-pointer block"
                      @click="handleReferenceClick(ref)"
                    >
                      [{{ ref.index }}] {{ getFileName(ref.source_file) }}
                    </a>
                  </div>
                </div>

                <!-- 操作按钮（hover 显示） -->
                <div class="action-buttons-assistant">
                  <i
                    class="iconfont icon-fuzhi"
                    title="复制"
                    @click="handleCopy(chat.content)"
                  ></i>
                  <i
                    class="iconfont icon-shanchu"
                    title="删除"
                    @click="handleDel(chat)"
                  ></i>
                  <i
                    class="iconfont icon-dianzan"
                    :class="{ active: chat.like === 1 }"
                    title="点赞"
                    @click="handleLike(chat, 1)"
                  ></i>
                  <i
                    :class="{ active: chat.like === -1 }"
                    class="iconfont icon-buxihuan"
                    title="不喜欢"
                    @click="handleLike(chat, -1)"
                  ></i>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- 提问输入框 -->
        <div
          class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-4"
        >
          <div class="max-w-3xl mx-auto px-4">
            <ChatInputBox
              v-model="chatMessage"
              @send="sendMessage"
              @stop="stopGenerating"
              :disabled="false"
              :isGenerating="isGenerating"
            />
          </div>
        </div>
      </div>
    </template>
  </Layout>

  <!-- PDF 预览 Modal -->
  <a-modal
    v-model:open="pdfModalVisible"
    title="PDF 预览"
    width="80%"
    :footer="null"
    @cancel="handlePdfModalCancel"
  >
    <div class="h-[70vh] overflow-auto">
      <iframe
        :src="currentPdfPath"
        class="w-full h-full border-0"
        frameborder="0"
      >
      </iframe>
    </div>
  </a-modal>

  <!-- 设置抽屉 -->
  <a-drawer
    v-model:open="settingsDrawerOpen"
    title="设置"
    placement="right"
    :width="320"
    @close="onSettingsDrawerClose"
  >
    <div class="space-y-4">
      <div>
        <h3 class="text-lg font-medium mb-2">对话设置</h3>
        <a-form layout="vertical">
          <a-form-item label="返回结果数量">
            <a-input-number
              v-model:value="nResults"
              :min="1"
              :max="10"
              style="width: 100%"
            />
          </a-form-item>
          <a-form-item label="相关度权重">
            <a-input-number
              v-model:value="alpha"
              :min="0"
              :max="1"
              :step="0.1"
              style="width: 100%"
            />
          </a-form-item>
        </a-form>
      </div>
    </div>
  </a-drawer>
</template>

<script setup>
import { ref, nextTick, onMounted, watch, computed } from "vue";
import LoadingDots from "@/components/LoadingDots.vue";
import StreamMarkdownRender from "@/components/StreamMarkdownRender.vue";
import SvgIcon from "@/components/SvgIcon.vue";
import ChatInputBox from "@/components/ChatInputBox.vue";
import { useRoute, useRouter } from "vue-router";
import Layout from "@/layouts/Layout.vue";
import { message, Modal } from "ant-design-vue";
import { useUserStore } from "@/stores/userStore";
import { newConversation } from "@/api/conversations";
import {
  findConversationMessages,
  pauseMessage,
  deleteMessage,
  likeMessage,
} from "@/api/dailogs";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import axios from "axios";
// 首先定义所有需要的变量和函数
const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

// 消息ID 暂停用的
const messageId = ref(null);
const currentMessageId = ref(null); // ✅ 新增：当前正在生成的消息 ID
// 输入的消息
const chatMessage = ref("");

// 删除消息
const handleDel = (message) => {
  // 弹出确认框
  Modal.confirm({
    title: "确认删除",
    content: "确定要删除这条消息吗？",
    okText: "删除",
    cancelText: "取消",
    onOk: async () => {
      await handleDeleteMessage(message);
    },
  });
};

// 点击
const handleLike = async (chat, action) => {
  // action: 1 = 点赞，-1 = 点踩

  // 计算目标状态
  let targetFeedback = 0;

  if (chat.like === action) {
    // 当前状态与动作相同 -> 取消（归零）
    targetFeedback = 0;
  } else {
    // 不同 -> 设置为动作值
    targetFeedback = action;
  }

  try {
    // 调用后端接口存储
    var res = await likeMessage(chat.id, targetFeedback);

    console.log("点赞/不喜欢:", res);
    // 更新前端状态
    chat.like = targetFeedback;
    chatList.value = [...chatList.value];

    // 提示用户
    if (targetFeedback === 1) {
      message.success("已点赞");
    } else if (targetFeedback === -1) {
      message.success("已点踩");
    } else {
      message.info("已取消");
    }
  } catch (error) {
    console.error("反馈失败:", error);
    message.error("操作失败，请重试");
  }
};
// 执行删除逻辑
const handleDeleteMessage = async (message) => {
  debugger;
  const currentIndex = chatList.value.findIndex(
    (item) => item.id === message.id,
  );

  if (currentIndex == -1) {
    console.log("消息不存在");
    return;
  }
  var curId = message.id;
  var targetId = null;
  if (message.role === "assistant") {
    // 删除的是 AI 消息，找往前第一个 user 消息
    for (let i = currentIndex - 1; i >= 0; i--) {
      if (chatList.value[i].role === "user") {
        targetId = chatList.value[i].id;
        break;
      }
    }
  } else if (message.role === "user") {
    // 删除的是用户消息，找往后第一个 assistant 消息
    for (let i = currentIndex + 1; i < chatList.value.length; i++) {
      if (chatList.value[i].role === "assistant") {
        targetId = chatList.value[i].id;
        break;
      }
    }
  }
  var ids = [];
  ids.push(curId);
  ids.push(targetId);
  var res = await deleteMessage(ids);

  // 重新加载数据
  loadChatData();
};
// 聊天容器引用
const chatContainer = ref(null);

// 当前对话 ID - 使用计算属性动态获取路由参数
const chatId = computed(() => route.params.chatId);

// 标记是否是第一次发送消息（用于更新会话标题）
const isFirstMessageSent = ref(false);

// 聊天记录
const chatList = ref([]);

// PDF Modal 相关
const pdfModalVisible = ref(false);
const currentPdfPath = ref("");
const currentPdfRef = ref(null);
// ✅ 新增：生成状态管理
const isGenerating = ref(false);
const abortController = ref(null); // 用于中断 SSE 连接
// 返回首页
const jumpHomePage = () => {
  router.push({ name: "Index" });
};

// 复制消息内容
const handleCopy = async (content) => {
  if (!content) {
    message.warning("没有可复制的内容");
    return;
  }

  try {
    // 使用 Clipboard API 复制到剪贴板
    await navigator.clipboard.writeText(content);

    // 弹出来一个框，可以用ant-design
    message.success("复制成功");
  } catch (error) {
    console.error("复制失败:", error);
    message.error("复制失败，请手动复制");
  }
};
// 提取文件名
const getFileName = (filePath) => {
  if (!filePath) return "";
  return filePath.split("\\").pop().split("/").pop();
};

// 处理引用链接点击
const handleReferenceClick = async (ref) => {
  const res = await axios.get(
    "http://localhost:8000/dialog/pdf-base64/" + ref.source_file,
  );

  // ✅ 拼接成正确的格式
  currentPdfPath.value = `data:application/pdf;base64,${res.data.data.base64}`;
  pdfModalVisible.value = true;
};

// 清空输入框
const clearMessage = () => {
  chatMessage.value = "";
};

// 添加用户消息到列表
const addUserMessage = (content) => {
  console.log("content:", content);
  chatList.value.push({ role: "user", content });
};
// 添加AI占位消息
const addAssistantPlaceholder = () => {
  const index = chatList.value.length;
  chatList.value.push({ role: "assistant", content: "", loading: true });
  return chatList.value[index];
};

// ✅ 3. 更新会话标题（仅第一次）
const updateConversationTitle = async (title) => {
  if (!isFirstMessageSent.value && chatId.value) {
    isFirstMessageSent.value = true;
    try {
      await newConversation(chatId.value, title);
      console.log("会话标题已更新为:", title);
    } catch (error) {
      console.error("更新会话标题失败:", error);
    }
  }
};
// ✅ 4. 处理 SSE 消息事件
const handleSSEMessage = (event, lastMessage) => {
  try {
    const data = JSON.parse(event.data);

    if (data.type === "error") {
      message.error(data.message || "请求失败");
      lastMessage.content = "抱歉，出错了：" + (data.message || "请稍后重试");
      lastMessage.loading = false;
      isGenerating.value = false;
      chatList.value = [...chatList.value];
      scrollToBottom();
      throw new Error("后端业务错误");
    }

    if (data.type === "start") {
      messageId.value = data.data.messageId;
      currentMessageId.value = data.data.messageId;
      isGenerating.value = true;
      console.log("开始回答:", data.data?.question);
    } else if (data.type === "answer_chunk" && data.data?.content) {
      lastMessage.content += data.data.content;
      chatList.value = [...chatList.value];
      scrollToBottom();
    } else if (data.type === "references") {
      lastMessage.citation_details = data.data.references.map((ref) => ({
        index: ref.index,
        pdf_url: ref.pdf_url,
        source_file: ref.source_file,
        article: ref.article,
        content: ref.content,
        coords: ref.coords,
      }));
      chatList.value = [...chatList.value];
    } else if (data.type === "end") {
      if (data.data.stopped === true) {
        lastMessage.content += " \n\n[已停止]";
      }
      lastMessage.loading = false;
      isGenerating.value = false;
      chatList.value = [...chatList.value];
      scrollToBottom();
    }
  } catch (parseError) {
    console.error("JSON 解析错误:", parseError);
  }
};
// ✅ 5. 发起 SSE 请求（核心复用函数）
const startSSEStream = async (userMessage, lastMessage) => {
  const token = localStorage.getItem("authToken");
  // 每次请求前创建一个新的 controller，并把 signal 传给 fetch-event-source
  // 这样 stopGenerating() 调用 abort() 时能立即断开当前 SSE。
  const controller = new AbortController();
  abortController.value = controller;

  try {
    await fetchEventSource("http://localhost:8000/dialog/query", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userMessage,
        n_results: 3,
        alpha: 0.7,
        conversationUUID: chatId.value,
      }),
      onmessage: (event) => handleSSEMessage(event, lastMessage),
      // @microsoft/fetch-event-source：onerror 若「不 throw」会用 retryInterval 定时再次 create() 重发请求。
      // 必须 throw 才能真正关闭重试；另外 openWhenHidden: true 可避免切 Tab 触发库里 visibilitychange → 再 create()。
      onerror: (error) => {
        console.error("SSE 连接错误:", error);
        lastMessage.loading = false;
        isGenerating.value = false;
        // 业务错误已在 handleSSEMessage 里写过文案，这里不要覆盖成「网络错误」
        if (error?.message !== "后端业务错误") {
          lastMessage.content =
            "抱歉，网络连接出现问题，请检查网络后重试";
        }
        chatList.value = [...chatList.value];
        scrollToBottom();
        throw error;
      },
      onopen: () => {
        console.log("SSE 连接已建立");
        if (lastMessage.loading) lastMessage.loading = false;
      },
      openWhenHidden: true,
      onclose: () => {
        console.log("SSE 连接已关闭");
        if (!isGenerating.value) return;
        isGenerating.value = false;
        currentMessageId.value = null;
      },
    });
  } catch (error) {
    // 用户主动停止会触发 AbortError，这里不当作真正报错处理
    if (error?.name === "AbortError") {
      return;
    }
    if (error.message !== "后端业务错误") {
      console.error("发送消息失败:", error);
    }
    lastMessage.loading = false;
  } finally {
    // 仅清理当前这次请求对应的 controller，避免覆盖新请求
    if (abortController.value === controller) {
      abortController.value = null;
    }
  }
};
// 发送消息（使用原生 EventSource）
const sendMessage = async (userMessageTemp, isEdit = false) => {
  console.log("sendMessage进入", { isEdit, userMessageTemp });
  addUserMessage(chatMessage.value);
  // 校验消息不能为空
  if (!userMessageTemp?.trim()) {
    if (!isEdit) {
      if (!chatMessage.value.trim()) return;
      userMessageTemp = chatMessage.value.trim();
    } else {
      message.warning("消息不能为空");
      return;
    }
  }
  // 如果不是编辑模式，清空输入框
  if (!isEdit) {
    clearMessage();
  }

  // 更新会话标题（仅第一次发送）
  if (!isEdit) {
    await updateConversationTitle(userMessageTemp);
  }

  // 添加 AI 占位消息
  const lastMessage = addAssistantPlaceholder();

  // 发起 SSE 请求
  await startSSEStream(userMessageTemp, lastMessage);
};

// ✅ 7. 编辑消息后重新生成
const handleEditRegenerate = async (message) => {
  // 找到当前消息的索引
  const currentIndex = chatList.value.findIndex(
    (item) => item.id === message.id,
  );
  if (currentIndex === -1) return;

  // 调用 sendMessage 重新生成
  await sendMessage(message.content, true);
};

// ✅ 新增：停止生成函数
const stopGenerating = async () => {
  console.log("用户点击停止按钮，当前消息 ID:", currentMessageId.value);

  if (!currentMessageId.value) {
    // message.warning("没有正在生成的消息");
    return;
  }

  try {
    // 1. 调用后端停止接口
    const res = await pauseMessage(currentMessageId.value);
    console.log("停止接口的结果", res);

    console.log("后端已确认停止");

    // 2. 立刻重置状态（不等 SSE 关闭）
    isGenerating.value = false;
    currentMessageId.value = null;

    // 3. 中断前端 SSE 连接
    if (abortController.value) {
      abortController.value.abort();
      abortController.value = null;
    }

    // 4. 添加系统提示
    const lastMessage = chatList.value[chatList.value.length - 1];
    if (lastMessage && lastMessage.loading) {
      lastMessage.loading = false;
      lastMessage.content += "\n\n[已停止生成]";
      chatList.value = [...chatList.value];
    }
  } catch (error) {
    console.error("停止生成失败:", error);
    message.error("停止失败，请重试");
    // 即使失败也重置状态，避免卡住
    isGenerating.value = false;
    currentMessageId.value = null;
  }
};

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick();
  if (chatContainer.value) {
    const container = chatContainer.value;
    container.scrollTop = container.scrollHeight;
  }
};

// 设置抽屉是否展示
const settingsDrawerOpen = ref(false);

// 打开设置抽屉
const showSettingsDrawer = () => {
  settingsDrawerOpen.value = true;
};

// 关闭设置抽屉
const onSettingsDrawerClose = () => {
  settingsDrawerOpen.value = false;
};

// 关闭 PDF Modal
const handlePdfModalCancel = () => {
  pdfModalVisible.value = false;
  currentPdfPath.value = "";
  currentPdfRef.value = null;
};

// 加载聊天数据的函数
const loadChatData = async () => {
  console.log("Customer ServiceChatPage 到了");
  console.log("当前 chatId:", chatId.value);

  try {
    // ✅ 从 Pinia store 中获取当前登录用户的 ID（持久化存储）
    const userId = userStore.userInfo?.id || userStore.userInfo?.userId || 1;

    console.log("当前用户ID:", userId, "用户信息:", userStore.userInfo);

    // 从后端获取聊天记录
    const response = await findConversationMessages(
      chatId.value, // 会话 UUID
      userId, // 用户ID（从 store 获取）
      1, // 当前页码
      50, // 每页大小（加载更多功能后续实现）
    );

    if (response.data && response.data.code) {
      const messages = response.data.data?.items || [];

      console.log("获取到聊天记录:", messages.length, "条");

      // 将后端返回的消息格式转换为前端需要的格式
      chatList.value = messages.map((msg) => ({
        citation_details: msg.citation_details,
        conversation_id: msg.conversation_id,
        role: msg.role === "user" ? "user" : "assistant",
        content: msg.content,
        references: msg.references || [],
        loading: false,
        updatedAt: msg.updated_at,
        id: msg.id,
        latencyMs: msg.latency_ms,
        queryReWrite: msg.query_rewrite,
        status: msg.status,
        like: msg.like,
      }));

      console.log("聊天记录已加载到 chatList", chatList.value);

      // 滚动到底部
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    } else {
      console.warn("获取聊天记录失败:", response.data?.message);
      chatList.value = [];
    }
  } catch (error) {
    console.error("加载聊天记录失败:", error);
    chatList.value = [];
    // 不显示错误提示，因为可能是新创建的会话（还没有消息）
  }
};

// 监听路由参数变化
watch(
  () => route.params.chatId,
  (newChatId, oldChatId) => {
    console.log("路由参数变化:", { newChatId, oldChatId });
    if (newChatId && newChatId !== oldChatId) {
      // 清空聊天记录，避免显示上一个会话的数据
      chatList.value = [];
      // 延迟一下再加载新数据，确保 DOM 已经更新
      setTimeout(() => {
        loadChatData();
      }, 0);
    }
  },
  { immediate: true }, // 立即执行一次，相当于 onMounted
);
</script>

<style scoped>
/* 用户提问消息样式 */
.quesiton-container {
  max-width: 90%;
  background-color: #1677ff;
  color: white;
  padding: 10px 15px;
  border-radius: 15px 4px 15px 15px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.quesiton-container p {
  margin: 0;
  line-height: 1.5;
}
/* 操作按钮容器 - 默认隐藏 */
.action-buttons {
  display: none;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.3);
}

/* 按钮样式 */
.action-buttons i {
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  font-size: 14px;
  transition: color 0.2s;
}

.action-buttons i:hover {
  color: #fff;
}

/* hover 时显示按钮 */
.quesiton-container:hover .action-buttons {
  display: flex;
}

/* AI 消息容器 */
.assistant-container {
  position: relative;
  background-color: #f5f5f5;
  border-radius: 4px 15px 15px 15px;
  padding: 10px 15px;
}

/* AI 消息操作按钮容器 - 默认隐藏 */
.action-buttons-assistant {
  display: none;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

/* AI 消息按钮样式 */
.action-buttons-assistant i {
  color: rgba(0, 0, 0, 0.6);
  cursor: pointer;
  font-size: 14px;
  transition: color 0.2s;
}

.action-buttons-assistant i:hover {
  color: #000;
}

/* hover 时显示按钮 */
.assistant-container:hover .action-buttons-assistant {
  display: flex;
}
/* 点赞/点踩激活状态 */
.action-buttons-assistant i.active {
  color: #1677ff;
  font-weight: bold;
}

.action-buttons-assistant i.icon-buxihuan.active {
  color: #ff4d4f;
}
</style>

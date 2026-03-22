<template>
  <div class="markdown-container">
    <div v-html="renderedContent"></div>
  </div>
</template>

<script setup>
import mermaid from "mermaid";
import { ref, watch, nextTick } from "vue";
import MarkdownIt from "markdown-it";
import hljs from "highlight.js";
import "highlight.js/styles/github.css"; // 导入 GitHub 风格的高亮样式
import markdownItHighlightJs from "markdown-it-highlightjs";
import { message } from "ant-design-vue";

// 定义一个 content 字段，用于父组件传入 markdown
const props = defineProps({
  content: {
    type: String,
    default: "",
  },
});

// 解析后的 HTML
const renderedContent = ref("");
// 初始化 mermaid
mermaid.initialize({
  startOnLoad: false,
  theme: "default",
  securityLevel: "loose",
});

// 初始化 MarkdownIt
const md = new MarkdownIt({
  html: true, // 允许解析 HTML 标签
  xhtmlOut: true, // 输出符合 XHTML 规范的标签（如 <br /> 而不是 <br>）
  linkify: true, // 自动将文本中的 URL 转换为可点击的链接
  typographer: true, // 启用排版优化
  breaks: true, // 将单个换行符 (\n) 转换为 <br>
  langPrefix: "language-", // 代码块的语言类名前缀（默认 'language-'）。例如 ```js 会生成 <pre><code class="language-js">
});

// 使用代码高亮插件
md.use(markdownItHighlightJs, {
  hljs,
  auto: true, // 自动检测语言
  code: true, // 高亮内联代码
});

// 保存默认的代码块渲染规则
const defaultRender =
  md.renderer.rules.fence ||
  function (tokens, idx, options, env, renderer) {
    // 调用默认的渲染函数处理代码块
    return renderer.renderToken(tokens, idx, options);
  };

// 监听 content 字段，流式更新处理
watch(
  () => props.content,
  (newVal) => {
    if (newVal) {
      // 渲染为 HTML
      const html = md.render(newVal);
      renderedContent.value = html;

      // 确保复制功能在DOM更新后可用
      nextTick(() => {
        renderMermaid();
      });
    }
  },
  { immediate: true },
);
// ✅ 新增：mermaid 渲染函数
const renderMermaid = async () => {
  const mermaidBlocks = document.querySelectorAll("pre code.language-mermaid");

  for (const block of mermaidBlocks) {
    try {
      const mermaidCode = block.textContent;
      const pre = block.parentElement;
      const mermaidId = `mermaid-${Math.random().toString(36).substr(2, 9)}`;

      // 创建容器
      const container = document.createElement("div");
      container.className = "mermaid";
      container.id = mermaidId;
      container.textContent = mermaidCode;

      // 替换原代码块
      pre.replaceWith(container);

      // 渲染 mermaid
      await mermaid.run({ nodes: [container] });
    } catch (error) {
      console.error("Mermaid 渲染失败:", error);
    }
  }
};
</script>

<style scoped>
.markdown-container {
  width: 100%;
  line-height: 24px;
  color: rgb(64 64 64);
}

/* Mermaid 图表样式 */
:deep(.mermaid) {
  margin: 1em 0;
  padding: 1em;
  background-color: #f6f8fa;
  border-radius: 8px;
  text-align: center;
}

:deep(.mermaid svg) {
  max-width: 100%;
  height: auto;
}

/* 第一个 p 标签的上边距设置为0 */
:deep(.markdown-container > p:first-child),
:deep(p:first-child) {
  margin-top: 0;
}

/* Markdown 转换为 HTML 的样式 */

/* 修复标题选择器 - 使用逗号分隔多个选择器 */
:deep(h1),
:deep(h2),
:deep(h3),
:deep(h4),
:deep(h5),
:deep(h6) {
  font-weight: 600;
  margin: calc(1.143 * 16px) 0 calc(1.143 * 12px) 0;
}

:deep(h1) {
  font-size: 1.5em;
  margin-top: 1.2em;
  margin-bottom: 0.7em;
  line-height: 1.5;
}

:deep(h2) {
  font-size: 1.3em;
  margin-top: 1.1em;
  margin-bottom: 0.6em;
  line-height: 1.5;
}

:deep(h3) {
  font-size: calc(1.143 * 16px);
  line-height: 1.5;
}

:deep(p) {
  line-height: 1.7;
  margin: calc(1.143 * 12px) 0;
  font-size: calc(1.143 * 14px);
}

:deep(ul) {
  list-style: disc; /* 实心圆点 */
  margin-top: 0.6em;
  margin-bottom: 0.9em;
  padding-left: 2em;
}

:deep(ol) {
  list-style: decimal;
  margin-top: 0.6em;
  margin-bottom: 0.9em;
  padding-left: 2em;
}

/* 列表项样式 */
:deep(li) {
  margin-bottom: 0.5em;
  line-height: 1.7;
}

/* 修复列表标记样式 */
:deep(ol li::marker) {
  line-height: calc(1.143 * 25px);
  color: rgb(139 139 139);
}

:deep(ul li::marker) {
  color: rgb(139 139 139);
}

/* 嵌套列表样式 */
:deep(ul ul) {
  list-style: circle;
  margin-top: 0.3em;
  margin-bottom: 0.3em;
}

:deep(ul ul ul) {
  list-style: square; /* 三级列表使用方块 */
}

/* 代码块包装器样式 */
:deep(.code-block-wrapper) {
  margin: 1em 0;
  border-radius: 14px;
  overflow: hidden;
  background-color: #f6f8fa;
}

/* 代码块头部样式 */
:deep(.code-header) {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #f5f5f5;
  padding: 8px 12px;
}

/* 语言标签样式 */
:deep(.code-language-label) {
  color: rgb(82 82 82);
  margin-left: 8px;
  font-size: 12px;
  line-height: 18px;
}

/* 代码高亮样式优化 */
:deep(.hljs) {
  background: transparent !important;
  padding: 0 !important;
}

/* 复制按钮样式 */
:deep(.copy-code-btn) {
  display: flex;
  align-items: center;
  gap: 4px;
  background: transparent;
  border-radius: 12px;
  padding: 0 8px;
  color: #586069;
  font-size: 12px;
  height: 28px;
  cursor: pointer;
  transition: all 0.2s ease;
}

:deep(.copy-code-btn.copied .copy-icon) {
  fill: #22c55e;
}

:deep(.copy-code-btn:hover) {
  background-color: rgb(0 0 0 / 4%);
}

:deep(.copy-icon) {
  fill: currentColor;
  flex-shrink: 0;
}

:deep(.copy-text) {
  white-space: nowrap;
}

:deep(pre) {
  background-color: #fafafa;
  padding: 1em;
  border-radius: 5px;
  overflow-x: auto;
  max-width: 100%; /* 确保不超过容器宽度 */
  white-space: pre; /* 保持原始格式 */
  word-wrap: normal; /* 不在单词内部换行 */
}

/* 单独的 code 标签样式 - 不在 pre 内的code */
:deep(:not(pre) > code) {
  font-size: 0.875em;
  font-weight: 600;
  background-color: #ececec;
  border-radius: 4px;
  padding: 0.15rem 0.3rem;
  margin: 0 0.2rem;
}

/* pre 内的 code 标签样式 */
:deep(pre > code) {
  font-size: 0.875em;
  background-color: transparent;
  padding: 0;
  border-radius: 0;
  font-weight: normal;
  color: #333;
  display: block;
  width: 100%;
}

:deep(a) {
  color: #4d6bfe;
  text-decoration: none;
}

:deep(a:hover) {
  text-decoration: underline;
}

:deep(blockquote) {
  border-left: 4px solid #e5e5e5;
  padding-left: 1em;
  margin: 1em 0;
  color: #666;
}

:deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 1em 0;
  font-size: 0.95em;
}

:deep(th),
:deep(td) {
  border: 1px solid #e5e5e5;
  padding: 0.6em;
  text-align: left;
}

:deep(th) {
  background-color: #f5f5f5;
}

:deep(hr) {
  background-color: rgb(229 229 229);
  margin: 1.5em 0;
  height: 1px;
  border: none;
}

/* 确保相邻元素之间的间距一致且适当 */
:deep(h1 + p),
:deep(h2 + p),
:deep(h3 + p) {
  margin-top: 0.5em;
}

:deep(p + ul),
:deep(p + ol) {
  margin-top: 0.5em;
}

:deep(ul + p),
:deep(ol + p) {
  margin-top: 0.7em;
}
</style>

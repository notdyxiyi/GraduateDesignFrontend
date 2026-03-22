<template>
  <div class="pdf-highlight-container">
    <!-- PDF 渲染层 -->
    <div class="pdf-wrapper" ref="pdfWrapper">
      <vue-pdf-embed
        ref="pdfRef"
        :source="pdfSourceDataUrl"
        :page="currentPage"
        @loaded="handlePdfLoaded"
        @rendered="handlePdfReady"
      />
      <!-- 高亮层 -->
      <div v-if="isReady" class="highlight-layer">
        <div
          v-for="(rect, index) in highlightRects"
          :key="index"
          class="highlight-box"
          :style="getHighlightStyle(rect)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import axios from "axios";
import { ref, onMounted, nextTick } from "vue";
import VuePdfEmbed from "vue-pdf-embed";

const props = defineProps({
  sourceFile: { type: String, required: true },
  // highlightData: { coords: [[page(0-based), x0, y0, x1, y1], ...] }
  highlightData: { type: Object, default: null },
});

// ====== 状态 ======
const pdfDocRef = ref(null); // PDFDocumentProxy
const pdfSourceDataUrl = ref(null); // 后端返回的 PDF 链接或 data:url
const pdfWrapper = ref(null); // 容器 DOM
const pdfRef = ref(null);
const currentPage = ref(1); // 当前页（1-based）
const highlightRects = ref([]); // 计算后的高亮框
const pageInfo = ref({ width: 0, height: 0 }); // PDF 原始宽高
const isReady = ref(false);

// ====== 加载 PDF ======
const loadPdf = async () => {
  try {
    const res = await axios.get(props.sourceFile);
    if (res.data && res.data.code === 200) {
      pdfSourceDataUrl.value = res.data.base64;
    } else {
      console.error("❌ 后端返回格式不正确", res.data);
    }
  } catch (e) {
    console.error("❌ 加载 PDF 失败:", e);
  }
};

onMounted(() => {
  loadPdf();
});

// ====== vue-pdf-embed 回调 ======
const handlePdfLoaded = (pdfDoc) => {
  // 这里只做一件事：缓存 PDF 文档对象
  pdfDocRef.value = pdfDoc;
  console.log("PDF 已加载，总页数:", pdfDoc.numPages);
};

const handlePdfReady = async () => {
  console.log("✅ PDF 已就绪，开始计算高亮！");

  // 1. 安全检查
  if (!pdfDocRef.value) {
    console.error("❌ PDF 文档对象尚未就绪");
    return;
  }
  if (!props.highlightData || !Array.isArray(props.highlightData.coords)) {
    console.log("ℹ️ 无高亮数据或格式不对，跳过");
    isReady.value = true;
    return;
  }

  await nextTick(); // 确保 pdfWrapper 有宽度

  try {
    // 2. 获取当前页原始尺寸
    const page = await pdfDocRef.value.getPage(currentPage.value);
    const vp = page.getViewport({ scale: 1 }); // 原始宽高

    // 3. 计算缩放比例（以容器宽度为准）
    const containerWidth = pdfWrapper.value?.offsetWidth;
    if (!containerWidth) {
      throw new Error("容器宽度为 0，请检查 DOM 是否已渲染");
    }
    const scale = containerWidth / vp.width;

    // 4. 保存页面原始尺寸
    pageInfo.value = {
      width: vp.width,
      height: vp.height,
    };

    // 5. 执行高亮计算
    calculateHighlight(props.highlightData, scale);

    // 6. 显示高亮层
    isReady.value = true;
    console.log("🎉 高亮渲染完成");
  } catch (error) {
    console.error("❌ 高亮计算出错:", error);
  }
};

/**
 * 把后端的高亮坐标转换成 DOM 矩形
 * data.coords: [page(0-based), x0, y0, x1, y1]
 */
const calculateHighlight = (data, scale) => {
  highlightRects.value = [];

  if (!data || !Array.isArray(data.coords)) {
    console.warn("⚠️ 高亮数据格式不正确或缺失");
    return;
  }

  const rects = [];
  const currentPdfPage = currentPage.value; // 当前页码(1-based)

  console.log(
    `🎨 开始计算高亮 | 当前页: ${currentPdfPage} | 比例: ${scale.toFixed(3)}`,
  );

  data.coords.forEach((coord, index) => {
    if (!coord || coord.length < 5) return;

    const [pageNumZero, rawX0, rawY0, rawX1, rawY1] = coord;
    const targetPage = pageNumZero + 1; // 服务端是 0-based，这里转成 1-based

    // 只展示当前页的高亮
    if (targetPage !== currentPdfPage) return;

    const left = Math.min(rawX0, rawX1);
    const right = Math.max(rawX0, rawX1);
    const pdfY_Top = Math.max(rawY0, rawY1);
    const pdfY_Bottom = Math.min(rawY0, rawY1);

    // PDF(左下角原点) -> DOM/CSS(左上角原点) 的坐标转换
    const cssX = left * scale;
    const cssY = (pageInfo.value.height - pdfY_Top) * scale;
    const cssWidth = (right - left) * scale;
    const cssHeight = (pdfY_Top - pdfY_Bottom) * scale;

    if (cssWidth <= 0 || cssHeight <= 0) {
      console.warn(`⚠️ 第 ${index} 个高亮框尺寸异常，已跳过`);
      return;
    }

    rects.push({
      x: cssX,
      y: cssY,
      width: cssWidth,
      height: cssHeight,
    });
  });

  highlightRects.value = rects;
  console.log(`✅ 高亮计算完成，共渲染 ${rects.length} 个框`);
};

// 生成样式函数
const getHighlightStyle = (rect) => ({
  left: `${rect.x}px`,
  top: `${rect.y}px`,
  width: `${rect.width}px`,
  height: `${rect.height}px`,
});
</script>

<style scoped>
.pdf-highlight-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.pdf-wrapper {
  position: relative;
  flex: 1;
  overflow: auto;
  background-color: #f5f5f5;
}

/* 高亮框样式 */
.highlight-box {
  position: absolute;
  background-color: rgba(255, 0, 0, 0.1);
  border: 9px solid red;
  pointer-events: none; /* 让点击事件穿透 */
  z-index: 10;
  transition: all 0.3s ease;
}

/* 分页控制 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 12px;
  background-color: #fff;
  border-top: 1px solid #e8e8e8;
  gap: 16px;
}

.pagination-btn {
  padding: 6px 16px;
  border: 1px solid #d9d9d9;
  background-color: #fff;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  color: #1677ff;
  border-color: #1677ff;
}

.pagination-btn:disabled {
  color: #d9d9d9;
  border-color: #f0f0f0;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #666;
}

/* 覆盖高亮层样式：让它铺满整个 pdf-wrapper */
.highlight-layer {
  position: absolute;
  left: 0;
  top: 0;
  /* 关键：必须铺满整个 pdf-wrapper，
     这样内部 .highlight-box 的 left/top 才是以整页为参照 */
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 5; /* 小于 text/annotation layer 就行，你的 .highlight-box 已经是 10 了 */
}
</style>

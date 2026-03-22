<template>
  <div class="content-page">
    <!-- 1) 列表页筛选器 -->
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" :model="queryParams" class="search-form">
        <el-form-item label="忠实度">
          <el-select
            v-model="queryParams.faithfulnessFilter"
            placeholder="全部"
            clearable
            style="width: 160px"
          >
            <el-option label="全部" value="all" />
            <el-option label="绿色(>0.8)" value="green" />
            <el-option label="一般(0.6-0.8)" value="normal" />
            <el-option label="幻觉(<0.6)" value="hallucination" />
          </el-select>
        </el-form-item>

        <el-form-item label="相关性">
          <el-select
            v-model="queryParams.relevanceFilter"
            placeholder="全部"
            clearable
            style="width: 160px"
          >
            <el-option label="全部" value="all" />
            <el-option label="切题(>0.8)" value="green" />
            <el-option label="一般(0.6-0.8)" value="normal" />
            <el-option label="答非所问(<0.6)" value="hallucination" />
          </el-select>
        </el-form-item>

        <el-form-item label="文档名称">
          <el-input
            v-model="queryParams.docName"
            placeholder="请输入文档名称（source_file）"
            clearable
            style="width: 280px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="handleReset" class="ml-12">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 2) 列表页表格 -->
    <el-card shadow="never" class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="question_time" label="提问时间" width="170" align="center" />

        <el-table-column label="用户问题" min-width="240">
          <template #default="scope">
            <el-tooltip :content="scope.row.question || ''" placement="top-start">
              <div class="cell-truncate">{{ scope.row.question }}</div>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column label="AI回答摘要" min-width="240">
          <template #default="scope">
            <el-tooltip :content="scope.row.answer_summary || ''" placement="top-start">
              <div class="cell-truncate">{{ scope.row.answer_summary }}</div>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column label="忠实度" width="150" align="center">
          <template #default="scope">
            <el-tag :type="getScoreTagType(scope.row.faithfulness_score)">
              {{ formatScoreWithLabel(scope.row.faithfulness_score, "faithfulness") }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="相关性" width="150" align="center">
          <template #default="scope">
            <el-tag :type="getScoreTagType(scope.row.relevance_score)">
              {{ formatScoreWithLabel(scope.row.relevance_score, "relevance") }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="用户反馈" width="140" align="center">
          <template #default="scope">
            <el-tag :type="getLikeTagType(scope.row.like)">
              {{ formatLike(scope.row.like) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="命中文档" min-width="160" align="center">
          <template #default="scope">
            <div class="cell-wrap">
              <el-tag
                v-for="(name, idx) in normalizeSourceFiles(scope.row.source_file)"
                :key="`${name}-${idx}`"
                class="mr-8 mb-6"
              >
                {{ name }}
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="140" fixed="right" align="center">
          <template #default="scope">
            <el-button type="primary" link size="small" @click="handleOpenDetail(scope.row)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 3) 详情页抽屉（drawer） -->
    <el-drawer
      v-model="detailDrawerVisible"
      title="内容详情"
      direction="rtl"
      size="55%"
      :before-close="handleDrawerBeforeClose"
    >
      <div v-if="detailLoading" class="drawer-loading">加载中...</div>

      <div v-else>
        <!-- 基础信息区 -->
        <el-card shadow="never" class="drawer-section" :body-style="{ paddingTop: '0' }">
          <template #header>
            <div class="drawer-section-title">基础信息区</div>
          </template>

          <el-descriptions border :column="2" size="small" class="mb-16">
            <el-descriptions-item label="提问时间">
              {{ selectedDetail?.question_time }}
            </el-descriptions-item>
            <el-descriptions-item label="用户ID">
              {{ selectedDetail?.user_id }}
            </el-descriptions-item>
            <el-descriptions-item label="忠实度">
              {{ formatScoreWithLabel(selectedDetail?.faithfulness_score, "faithfulness") }}
            </el-descriptions-item>
            <el-descriptions-item label="相关性">
              {{ formatScoreWithLabel(selectedDetail?.relevance_score, "relevance") }}
            </el-descriptions-item>
          </el-descriptions>

          <div class="drawer-text-block">
            <div class="drawer-subtitle">完整问题</div>
            <div class="drawer-pre">{{ selectedDetail?.question }}</div>
          </div>

          <div class="drawer-text-block">
            <div class="drawer-subtitle">完整回答</div>
            <div class="drawer-pre">{{ selectedDetail?.answer }}</div>
          </div>

          <div class="drawer-text-block">
            <div class="drawer-subtitle">RAGAS得分详情</div>
            <pre class="drawer-json">{{ JSON.stringify(selectedDetail?.ragas || {}, null, 2) }}</pre>
          </div>
        </el-card>

        <!-- 检索依据区 -->
        <el-card shadow="never" class="drawer-section" :body-style="{ paddingTop: '0' }">
          <template #header>
            <div class="drawer-section-title">检索依据区</div>
          </template>

          <div v-if="retrievalEvidences.length === 0" class="empty-hint">
            暂无检索依据
          </div>

          <div v-else class="evidence-list">
            <div v-for="(item, idx) in retrievalEvidences" :key="idx" class="evidence-item">
              <div class="evidence-head">
                <el-tag size="small">{{ item.document }}</el-tag>
              </div>
              <div class="evidence-snippet">{{ item.snippet }}</div>
            </div>
          </div>
        </el-card>

        <!-- 评估分析区：空位 -->
        <el-card shadow="never" class="drawer-section" :body-style="{ paddingTop: '0' }">
          <template #header>
            <div class="drawer-section-title">评估分析区</div>
          </template>
          <el-empty description=" " />
        </el-card>

        <!-- 人工处理区 -->
        <el-card shadow="never" class="drawer-section" :body-style="{ paddingTop: '0' }">
          <template #header>
            <div class="drawer-section-title">人工处理区</div>
          </template>

          <div class="manual-actions">
            <el-button
              type="success"
              :loading="actionLoading.markResolved"
              @click="handleMarkResolved"
            >
              标记为已解决
            </el-button>
            <el-button
              type="primary"
              :loading="actionLoading.addStandard"
              @click="handleAddToStandard"
            >
              加入标准答案集
            </el-button>
          </div>

          <div class="manual-remark">
            <div class="drawer-subtitle">备注</div>
            <el-input
              v-model="detailRemarks"
              type="textarea"
              :rows="4"
              placeholder="请输入备注"
              resize="none"
            />
            <div class="manual-save">
              <el-button
                type="warning"
                :loading="actionLoading.saveRemark"
                @click="handleSaveRemark"
              >
                提交备注
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Search, Refresh } from "@element-plus/icons-vue";
import axios from "@/axios";

const loading = ref(false);

const queryParams = reactive({
  // 筛选器：忠实度，相关性，文档名称三个
  faithfulnessFilter: "all", // all | green | normal | hallucination
  relevanceFilter: "all", // all | green | normal | hallucination
  docName: "",
});

const tableData = ref([]);

const detailDrawerVisible = ref(false);
const detailLoading = ref(false);
const selectedDetail = ref(null);
const detailRemarks = ref("");

const actionLoading = reactive({
  markResolved: false,
  addStandard: false,
  saveRemark: false,
});

const retrievalEvidences = computed(() => {
  const d = selectedDetail.value || {};
  const list =
    d.evidences ||
    d.retrieval_evidences ||
    d.match_evidences ||
    d.retrievalEvidences ||
    [];

  return Array.isArray(list)
    ? list.map((item) => ({
        document:
          item.document_name ||
          item.document ||
          item.doc_name ||
          item.source_name ||
          "文档",
        snippet:
          item.snippet ||
          item.content ||
          item.text ||
          item.segment ||
          item.excerpt ||
          "",
      }))
    : [];
});

const mockList = [
  {
    id: 1,
    question_time: "2026-03-19 10:12:30",
    question: "请问实习生是否可以申请请假？",
    answer_summary: "可以。实习生按规定提交申请并获得批准即可。",
    answer: "可以。实习生如需请假，需提前提交申请并提供必要说明，待审批后执行。",
    faithfulness_score: 0.92,
    relevance_score: 0.88,
    like: 0,
    source_file: ["规章制度-请假管理.pdf"],
  },
  {
    id: 2,
    question_time: "2026-03-18 09:00:00",
    question: "宿舍是否允许晚归？",
    answer_summary: "一般允许，但需遵守门禁与报备要求。",
    answer: "一般允许晚归，但必须遵守学校门禁规定，并在必要情况下进行报备。",
    faithfulness_score: 0.73,
    relevance_score: 0.64,
    like: 1,
    source_file: ["规章制度-宿舍管理.pdf"],
  },
  {
    id: 3,
    question_time: "2026-03-17 21:45:10",
    question: "如何申请奖学金？",
    answer_summary: "需要先提交成绩证明并按流程评审。",
    answer: "需要先提交成绩证明并按流程评审，具体以当年通知为准。",
    faithfulness_score: 0.52,
    relevance_score: 0.41,
    like: -1,
    source_file: ["规章制度-奖学金办法.pdf"],
  },
];

function getScoreTagType(score) {
  const s = Number(score);
  if (Number.isNaN(s)) return "info";
  if (s > 0.8) return "success";
  if (s >= 0.6 && s <= 0.8) return "warning";
  return "danger";
}

function formatScoreWithLabel(score, kind) {
  const s = Number(score);
  if (Number.isNaN(s)) return "-";

  if (s > 0.8) return `${s.toFixed(2)}(${kind === "faithfulness" ? "绿色" : "切题"})`;
  if (s >= 0.6 && s <= 0.8) return `${s.toFixed(2)}(${kind === "faithfulness" ? "一般" : "一般"})`;
  return `${s.toFixed(2)}(${kind === "faithfulness" ? "幻觉" : "答非所问"})`;
}

function formatLike(like) {
  if (like === 1) return "喜欢";
  if (like === -1) return "不喜欢";
  return "正常";
}

function getLikeTagType(like) {
  if (like === 1) return "success";
  if (like === -1) return "danger";
  return "info";
}

function normalizeSourceFiles(sourceFile) {
  if (Array.isArray(sourceFile)) return sourceFile.filter(Boolean);
  if (typeof sourceFile === "string") return sourceFile ? [sourceFile] : [];
  return [];
}

function buildScoreRange(filterValue) {
  // 供你后端接收使用；你后续可以按实际接口改字段名/传参逻辑
  if (!filterValue || filterValue === "all") return {};
  if (filterValue === "green") return { min: 0.8, max: 1.0 };
  if (filterValue === "normal") return { min: 0.6, max: 0.8 };
  if (filterValue === "hallucination") return { min: 0.0, max: 0.6 };
  return {};
}

async function fetchList() {
  loading.value = true;
  try {

    const faithRange = buildScoreRange(queryParams.faithfulnessFilter);
    const relRange = buildScoreRange(queryParams.relevanceFilter);

    const payload = {
      faithfulness_min: faithRange.min,
      faithfulness_max: faithRange.max,
      relevance_min: relRange.min,
      relevance_max: relRange.max,
      doc_name: queryParams.docName,
    };

    const res = await axios.post("/admin/content/list", {
      current: 1,
      pageSize: 20
    });

    // 兼容不同后端返回结构
    const items =
      res?.data?.data?.items ||
      res?.data?.data?.list ||
      res?.data?.items ||
      res?.data?.list ||
      [];

    tableData.value = Array.isArray(items) && items.length ? items : mockList;
  } catch (e) {
    console.error(e);
    ElMessage.error("获取内容列表失败，已使用示例数据");
    tableData.value = mockList;
  } finally {
    loading.value = false;
  }
}

async function fetchDetail(row) {
  // 如果后端没有返回完整证据/回答细节，你可以在后续改为独立请求
  detailLoading.value = true;
  try {
    const res = await axios.post("/admin/content/detail", { id: row.id });
    const detail = res?.data?.data || res?.data?.detail || res?.data || {};
    selectedDetail.value = detail;
  } catch (e) {
    console.warn(e);
    // 兜底：用列表行已有字段展示
    selectedDetail.value = {
      ...row,
      evidences: row.evidences || row.match_evidences || [],
      ragas: row.ragas || {},
    };
  } finally {
    detailLoading.value = false;
  }
}

async function handleOpenDetail(row) {
  detailDrawerVisible.value = true;
  detailRemarks.value = row?.remarks || row?.manual_remark || "";
  await fetchDetail(row);

  // 如果详情接口返回了备注字段，则覆盖
  detailRemarks.value = selectedDetail.value?.remarks || selectedDetail.value?.manual_remark || detailRemarks.value;
}

function handleDrawerBeforeClose(done) {
  // 抽屉关闭前你可以做一些清理逻辑
  done();
}

function handleSearch() {
  fetchList();
}

function handleReset() {
  queryParams.faithfulnessFilter = "all";
  queryParams.relevanceFilter = "all";
  queryParams.docName = "";
  fetchList();
}

async function handleMarkResolved() {
  if (!selectedDetail.value?.id) return;
  actionLoading.markResolved = true;
  try {
    await axios.post("/admin/content/mark-resolved", { id: selectedDetail.value.id });
    ElMessage.success("已标记为已解决");
  } catch (e) {
    console.error(e);
    ElMessage.error("操作失败（标记已解决）");
  } finally {
    actionLoading.markResolved = false;
  }
}

async function handleAddToStandard() {
  if (!selectedDetail.value?.id) return;
  actionLoading.addStandard = true;
  try {
    await axios.post("/admin/content/add-standard", { id: selectedDetail.value.id });
    ElMessage.success("已加入标准答案集");
  } catch (e) {
    console.error(e);
    ElMessage.error("操作失败（加入标准答案集）");
  } finally {
    actionLoading.addStandard = false;
  }
}

async function handleSaveRemark() {
  if (!selectedDetail.value?.id) return;
  actionLoading.saveRemark = true;
  try {
    await axios.post("/admin/content/update-remark", {
      id: selectedDetail.value.id,
      remark: detailRemarks.value,
    });
    ElMessage.success("备注已提交");

    // 同步到详情对象，避免你刷新前展示不一致
    selectedDetail.value = {
      ...selectedDetail.value,
      remarks: detailRemarks.value,
    };
  } catch (e) {
    console.error(e);
    ElMessage.error("操作失败（提交备注）");
  } finally {
    actionLoading.saveRemark = false;
  }
}

onMounted(() => {
  fetchList();
});
</script>

<style scoped>
.content-page {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100%;
}

.search-card {
  margin-bottom: 20px;
}

.search-form .el-form-item {
  margin-bottom: 0;
  margin-right: 20px;
}

.table-card {
  min-height: 500px;
}

.cell-truncate {
  max-width: 520px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cell-wrap {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  padding: 2px 0;
}

.mr-8 {
  margin-right: 8px;
}

.mb-6 {
  margin-bottom: 6px;
}

.ml-12 {
  margin-left: 12px;
}

.drawer-loading {
  padding: 24px;
  color: #666;
}

.drawer-section {
  margin-bottom: 16px;
}

.drawer-section-title {
  font-weight: 700;
}

.drawer-text-block {
  margin-bottom: 14px;
}

.drawer-subtitle {
  font-weight: 600;
  margin-bottom: 8px;
  color: #303133;
}

.drawer-pre {
  background: #f6f7f9;
  padding: 12px;
  border-radius: 8px;
  white-space: pre-wrap;
  word-break: break-word;
  color: #606266;
  line-height: 1.6;
}

.drawer-json {
  background: #f6f7f9;
  padding: 12px;
  border-radius: 8px;
  max-height: 220px;
  overflow: auto;
  color: #606266;
  line-height: 1.6;
}

.empty-hint {
  padding: 12px 0;
  color: #909399;
}

.evidence-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.evidence-item {
  border: 1px solid #ebeef5;
  border-radius: 10px;
  padding: 12px;
  background: #fff;
}

.evidence-head {
  margin-bottom: 8px;
}

.evidence-snippet {
  white-space: pre-wrap;
  word-break: break-word;
  color: #606266;
  line-height: 1.6;
}

.manual-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.manual-remark {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.manual-save {
  display: flex;
  justify-content: flex-end;
}
</style>

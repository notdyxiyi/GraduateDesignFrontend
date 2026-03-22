<template>
  <div class="user-management-container">
    <!-- 1. 顶部搜索栏 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="queryParams" class="search-form">
        <!-- 用户名模糊查询 -->
        <el-form-item label="用户名">
          <el-input
            v-model="queryParams.username"
            placeholder="请输入用户名"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <!-- 状态下拉查询 -->
        <el-form-item label="状态">
          <el-select
            v-model="queryParams.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>

        <!-- 注册时间范围查询 -->
        <el-form-item label="注册时间">
          <el-date-picker
            v-model="queryParams.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>

        <!-- 按钮组 -->
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch"
            >查询</el-button
          >
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
          <el-button type="success" :icon="Plus" @click="handleAdd"
            >新增用户</el-button
          >
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 2. 表格区域 -->
    <el-card class="table-card" shadow="never">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
        stripe
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />

        <el-table-column prop="username" label="用户名" min-width="120" />

        <el-table-column
          prop="email"
          label="邮箱"
          min-width="180"
          show-overflow-tooltip
        />

        <el-table-column prop="role" label="角色" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getRoleTagType(scope.row.role)">{{
              scope.row.role || "普通用户"
            }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column
          prop="is_enabled"
          label="状态"
          width="100"
          align="center"
        >
          <template #default="scope">
            <el-switch
              v-model="scope.row.is_enabled"
              :active-value="1"
              :inactive-value="0"
              inline-prompt
              active-text="启"
              inactive-text="停"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>

        <el-table-column
          prop="create_time"
          label="注册时间"
          width="160"
          align="center"
        />

        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="scope">
            <el-button
              link
              type="primary"
              size="small"
              @click="handleEdit(scope.row)"
              >编辑</el-button
            >
            <el-button
              link
              type="danger"
              size="small"
              @click="handleDelete(scope.row)"
              >删除</el-button
            >
            <!-- 如果是当前登录用户，可以显示退出，否则通常管理员页面不直接做退出 -->
            <el-button
              v-if="scope.row.id === userStore.userId"
              link
              type="warning"
              size="small"
              @click="handleLogout"
            >
              退出
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 3. 分页组件 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSearch"
          @current-change="handleSearch"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
import { getUserList, updateUserStatus } from "@/api/admin/users";
import { useUserStore } from "@/stores/userStore"; // 假设你的 store 路径
import { ElMessage, ElMessageBox } from "element-plus";
import { Search, Refresh, Plus } from "@element-plus/icons-vue";
import { de } from "element-plus/es/locale/index.mjs";

// --- 状态定义 ---
const router = useRouter();
const userStore = useUserStore();
const loading = ref(false);
const total = ref(0);

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  username: undefined,
  status: undefined, // 对应 is_enabled (0 or 1)
  dateRange: [], // [startDate, endDate]
});

// 表格数据
const tableData = ref([]);

// --- 方法定义 ---

// 模拟获取数据 (实际项目中请替换为 API 调用)
const fetchData = () => {
  loading.value = true;

  // 构造后端需要的参数
  const params = {
    page: queryParams.pageNum,
    limit: queryParams.pageSize,
    username: queryParams.username,
    is_enabled: queryParams.status,
    start_time: queryParams.dateRange ? queryParams.dateRange[0] : "",
    end_time: queryParams.dateRange ? queryParams.dateRange[1] : "",
  };

  console.log("发送查询请求:", params);

  getUserList(params)
    .then((res) => {
      console.log("返回数据:", res);
      if (res.data.code === 200) {
        tableData.value = res.data.data.users;
        total.value = res.data.data.total;
      }
    })
    .catch((error) => {
      console.error("获取数据失败:", error);
      ElMessage.error("获取数据失败");
    })
    .finally(() => {
      loading.value = false;
    });
};

// 搜索
const handleSearch = () => {
  queryParams.pageNum = 1; // 重置页码
  fetchData();
};

// 重置
const handleReset = () => {
  queryParams.username = "";
  queryParams.status = undefined;
  queryParams.dateRange = [];
  handleSearch();
};

// 新增 (占位)
const handleAdd = () => {
  ElMessage.info("点击了新增用户");
  // router.push('/user/add'); 或打开对话框
};

// 编辑 (占位)
const handleEdit = (row) => {
  ElMessage.info(`编辑用户: ${row.username}`);
};

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要删除用户 "${row.username}" 吗？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(() => {
      // TODO: 调用删除 API
      ElMessage.success("删除成功");
      fetchData();
    })
    .catch(() => {});
};

// 状态切换
const handleStatusChange = async (row) => {
  var digit = row.is_enabled;
  // digit 就是is_enabled
  if (digit == 0)
    // 0是正常
    digit = 1; // 1是禁用
  else digit = 0;
  const action = row.is_enabled === 1 ? "启用" : "禁用";
  updateUserStatus({
    user_id: row.id,
    is_enabled: digit,
  }).then((res) => {
    if (res.data.code == 200) {
      // TODO: 调用更新状态 API
      ElMessage.success(`已${action}用户 ${row.username}`);
    }
  });
};

// 退出登录 (保留你原有的逻辑，适配 Element Plus message)
const handleLogout = () => {
  userStore.logout();
  ElMessage.success("已退出登录");
  router.push({ name: "Login" });
};

// 辅助：角色标签颜色
const getRoleTagType = (role) => {
  if (role === "admin") return "danger";
  if (role === "editor") return "warning";
  return "info";
};

// 初始化加载
onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.user-management-container {
  padding: 20px;
  background-color: #f5f7fa; /* 浅灰背景 */
  min-height: 100%;
}

.search-card {
  margin-bottom: 20px;
}

.search-form .el-form-item {
  margin-bottom: 0; /* 让表单项紧凑一些，或者保持默认 */
  margin-right: 20px;
}

.table-card {
  min-height: 500px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end; /* 分页靠右 */
}
</style>

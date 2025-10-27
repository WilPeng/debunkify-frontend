<template>
  <div class="box">
    <div class="search">
      <el-input
        v-model="input3"
        size="large"
        style="max-width: 800px"
        placeholder="请输入需要查找的内容"
        class="input-with-select"
      >
        <template #append>
          <el-button :icon="Search" @click="handleSearch" />
        </template>
      </el-input>
    </div>

    <div class="newsBlocks">
      <template v-if="isLoading">
        <div class="loading-container">
          <el-skeleton :rows="5" animated />
        </div>
      </template>
      <template v-else-if="recordsData?.list?.length">
        <CaseBlock
          v-for="record in recordsData.list"
          :key="record.recordId"
          :record="record"
          :newsWidth="getNewsWidth"
          :newsHeight="getNewsHeight"
          @click="handleNewsBlockClick(record.recordId)"
        />
      </template>
      <template v-else>
        <div class="empty-message">
          <el-empty description="暂无检测记录" />
        </div>
      </template>
    </div>

    <div class="example-pagination-block">
      <el-pagination
        size="large"
        layout="prev, pager, next"
        :total="recordsData?.total || 0"
        :page-size="pageSize"
        :current-page="currentPage"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watchEffect, onUnmounted } from "vue";
import { Search } from "@element-plus/icons-vue";
import CaseBlock from "../components/CaseBlock.vue";
import { useRouter } from "vue-router";
import axios from "axios";

const router = useRouter();
const input3 = ref("");
const isLoading = ref(false);
const error = ref(null);
const recordsData = ref(null);
const currentPage = ref(1);
const pageSize = ref(10);
const windowWidth = ref(window.innerWidth);

const handleResize = () => {
  windowWidth.value = window.innerWidth;
};

window.addEventListener("resize", handleResize);

onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
});

const getColumns = computed(() => {
  if (windowWidth.value <= 792) {
    return 2;
  } else if (windowWidth.value <= 1080) {
    return 3;
  } else if (windowWidth.value <= 1587) {
    return 4;
  } else if (windowWidth.value <= 1931) {
    return 5;
  } else {
    return 6;
  }
});

const getLayout = computed(() => {
  switch (getColumns.value) {
    case 2:
      return 2 * 4;
    case 3:
      return 3 * 3;
    case 4:
      return 4 * 3;
    case 5:
      return 5 * 2;
    case 6:
      return 6 * 2;
    default:
      return 10;
  }
});

const getNewsWidth = computed(() => {
  let width;
  switch (getColumns.value) {
    case 2:
      width = "calc(50% - 45px)";
      break;
    case 3:
      width = "calc(33.33% - 45px)";
      break;
    case 4:
      width = "calc(25% - 45px)";
      break;
    case 5:
      width = "calc(20% - 45px)";
      break;
    case 6:
      width = "calc(20% - 45px)";
      break;
    default:
      width = "calc(50% - 45px)";
  }
  // 确保宽度不会小于最小宽度
  const minWidth = 200;
  const maxWidth = 240;
  const widthNum = parseFloat(width.replace(/[^\d.]/g, ""));
  if (widthNum < minWidth) {
    width = `${minWidth}px`;
  } else if (widthNum > maxWidth) {
    width = `${maxWidth}px`;
  }
  return width;
});

const getNewsHeight = computed(() => {
  const widthStr = getNewsWidth.value;
  const widthNum = parseFloat(widthStr.replace(/[^\d.]/g, ""));
  const ratio = 390 / 320;
  let height = `${widthNum * ratio}px`;
  // 确保高度不会小于最小高度
  const minHeight = 243.75;
  const maxHeight = 292.5;
  const heightNum = parseFloat(height.replace(/[^\d.]/g, ""));
  if (heightNum < minHeight) {
    height = `${minHeight}px`;
  } else if (heightNum > maxHeight) {
    height = `${maxHeight}px`;
  }
  return height;
});

// 获取检测记录
const fetchDetectionRecords = async (
  pageNum = currentPage.value,
  size = pageSize.value
) => {
  isLoading.value = true;
  error.value = null;

  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      error.value = "未登录，请先登录";
      router.push("/login");
      return;
    }

    const response = await axios.get(
      "http://47.108.183.86/home/detection/records",
      {
        params: {
          pageNum,
          pageSize: size,
          sortBy: "time",
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.data.code === 1) {
      recordsData.value = response.data.data;
      currentPage.value = pageNum;
    } else {
      throw new Error(response.data.msg || "获取检测记录失败");
    }
  } catch (err) {
    error.value = err.response?.data?.msg || err.message;
    console.error("获取检测记录失败:", err);

    if (err.response?.status === 401) {
      localStorage.removeItem("jwtToken");
      router.push("/login");
    }
  } finally {
    isLoading.value = false;
  }
};

// 将 watchEffect 移到 fetchDetectionRecords 函数定义之后
watchEffect(() => {
  pageSize.value = getLayout.value;
  fetchDetectionRecords(1, pageSize.value);
});

onMounted(() => {
  fetchDetectionRecords();
});

// 页码改变事件
const handlePageChange = (newPage) => {
  fetchDetectionRecords(newPage, pageSize.value);
};

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1;
  fetchDetectionRecords(1, pageSize.value);
};

// 处理 NewsBlock 点击事件
const handleNewsBlockClick = (recordId) => {
  console.log("跳转携带的 recordId:", recordId);
  router.push({
    path: "/verify-result",
    query: { recordId }, // 等价于 query: { recordId: recordId }
  });
};
</script>

<style scoped>
.box {
  position: relative;
  top: 65px;
  left: 0;
  width: 100%;
  /* 除去顶部 80px 导航栏，占满剩余页面高度 */
  min-height: calc(100vh - 80px);
  overflow: hidden;
}

.box .search {
  height: 80px;
  width: 90%;
  max-width: 800px;
  margin: 0 auto;
  margin-top: 20px;
}

.box .newsBlocks {
  display: flex;
  flex-wrap: wrap;
  gap: 57px;
  justify-content: center;
  width: 90%;
  max-width: 1780px;
  margin: 0 auto;
  /* 暂时去掉缩放属性，方便调试 */
  /* transform: scale(0.8); */
  transform-origin: top center;
}

.box .newsBlocks > * {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.box .newsBlocks > *:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 20px rgba(255, 255, 255, 0.3);
}

.example-pagination-block {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  background-color: rgb(245, 249, 251);
  color: #000;
  border-radius: 8px;
}

.example-pagination-block :deep(.el-pagination) {
  background-color: rgb(245, 249, 251);
  color: #000;
}

.example-pagination-block :deep(.el-pagination .btn-prev),
.example-pagination-block :deep(.el-pagination .btn-next) {
  background-color: rgb(245, 249, 251);
  color: #000;
}

.example-pagination-block :deep(.el-pagination .number) {
  background-color: rgb(245, 249, 251);
  color: #000;
}

.example-pagination-block :deep(.el-pagination .number.is-active) {
  background-color: rgb(245, 249, 251);
  font-size: 20px;
  font-weight: 600;
}

.example-pagination-block :deep(.el-pagination .el-icon) {
  background-color: rgb(245, 249, 251);
  color: #000;
}

.loading-container {
  width: 100%;
  padding: 20px;
}

.empty-message {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
}
</style>

<template>
  <div class="artist-card">
    <!-- 确保每条记录都正确传递给子组件 -->
    <NewsBlock
      v-for="(record, index) in detectionRecords"
      :key="index"
      :record="record"
      :newsWidth="'190.67px'"
      :newsHeight="'237px'"
    />
  </div>
</template>

<script setup>
import axios from "axios";
import { defineProps, ref, onMounted } from "vue";
import NewsBlock from "./NewsBlock.vue";
import { useRouter } from "vue-router";

const router = useRouter();
const detectionRecords = ref([]);
const error = ref("");

// 获取检测记录
const fetchDetectionRecords = async (pageNum, size, retryCount = 3) => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      error.value = "未登录，请先登录";
      router.push("/");
      return;
    }

    const response = await axios.get(
      "http://47.108.183.86/home/detection/records",
      {
        params: { pageNum, pageSize: size },
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.data?.code === 1) {
      // 确保返回的数据是数组且不为空
      const apiData = Array.isArray(response.data.data?.list)
        ? response.data.data.list
        : [];
      detectionRecords.value = apiData;
      console.log("Fetched records:", detectionRecords.value);
    } else {
      throw new Error(response.data?.msg || "API 返回格式异常");
    }
  } catch (err) {
    console.error("请求失败:", err);
    if (err.response?.status === 401) {
      localStorage.removeItem("jwtToken");
      router.push("/");
    }

    if (retryCount > 0) {
      console.log(`尝试重新请求，剩余重试次数: ${retryCount}`);
      return fetchDetectionRecords(pageNum, size, retryCount - 1);
    }

    error.value = err.message || "获取数据失败";
    detectionRecords.value = []; // 清空数据以避免显示错误内容
    throw err;
  }
};

const props = defineProps({
  artist: {
    type: String,
    default: "Various Artists",
  },
});

onMounted(async () => {
  try {
    await fetchDetectionRecords(1, 6); // 请求6条不同的记录
  } catch (error) {
    console.error("获取数据时出错:", error);
  }
});
</script>

<style scoped>
.artist-card {
  height: 237px;
  background: rgb(245, 249, 251);
  border-radius: 4px;
  position: relative;
  transition: all 0.3s ease;
  overflow: hidden;
}

.artist-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.artist-card:hover .artist-image img {
  transform: scale(1.05);
}

.artist-name {
  position: absolute;
  bottom: 20px;
  left: 0;
  right: 0;
  text-align: center;
  color: #5d6c76;
  font-size: 12px;
  font-weight: 700;
  font-family: "Montserrat", sans-serif;
}

.artist-icon {
  position: absolute;
  bottom: 40px;
  left: 0;
  right: 0;
  text-align: center;
  height: 14px;
}

.artist-icon img {
  height: 100%;
  width: auto;
}

.artist-image {
  width: 100%;
  height: 184px;
  border-radius: 4px;
  overflow: hidden;
}

.artist-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}
</style>
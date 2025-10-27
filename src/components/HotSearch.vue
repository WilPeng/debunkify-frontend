<template>
  <!-- 主容器：只有数据有效时才渲染 -->
  <div class="hot-search-container" v-if="hasValidData" ref="containerRef">
    <!-- 标题区域 - 固定位置 -->
    <div class="header">
      <h2 class="title">{{ displayName }}</h2>
      <div class="subtitle-time">
        <span class="subtitle">{{ displaySubtitle }}</span>
        <!-- 只有有更新时间时才显示 -->
        <span class="update-time" v-if="displayUpdateTime">
          更新时间: {{ displayUpdateTime }}
        </span>
      </div>
    </div>

    <!-- 热搜列表 - 可滚动区域 -->
    <div class="hot-list-scrollable">
      <!-- 所有热搜项 -->
      <div
        v-for="(item, i) in props.hotSearchData.data"
        :key="i"
        class="hot-item"
        @click="handleItemClick(item)"
      >
        <div class="index" :class="getIndexClass(item.index)">
          {{ item.index }}
        </div>
        <div class="content">
          <div class="title-wrapper">
            <span class="title" title="{{ item.title }}">{{ getTruncatedTitle(item.title) }}</span>
            <span class="hot-value">{{ item.hot || '0' }}</span>
          </div>
          <!-- 热度进度条 - 只在有有效数据时显示 -->
          <div
            class="progress-bar"
            v-if="shouldShowProgressBar(item.hot)"
            :style="{ width: calculateHotPercentage(item.hot) + '%' }"
          ></div>
        </div>
      </div>
    </div>
  </div>

  <!-- 数据加载中的占位提示 -->
  <div class="loading-placeholder" v-else>
    <div class="loading-spinner"></div>
    <span>正在加载热搜数据...</span>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from "vue";

const props = defineProps({
  hotSearchData: {
    type: Object,
    required: false,
    default: () => ({}),
  },
});

const emit = defineEmits(['content-loaded']);
const containerRef = ref(null);

// 计算属性
const hasValidData = computed(() => props.hotSearchData?.data?.length > 0);
const displayName = computed(() => props.hotSearchData?.name || "微博热搜榜");
const displaySubtitle = computed(() => props.hotSearchData?.subtitle || "实时热点，每分钟更新");
const displayUpdateTime = computed(() => {
  if (!hasValidData.value) return "";
  return props.hotSearchData.update_time
    ? formatTime(props.hotSearchData.update_time)
    : formatTime(new Date().toISOString());
});

// 计算所有热搜项中的最大热度值
const maxHotValue = computed(() => {
  if (!hasValidData.value) return 0;

  let max = 0;
  props.hotSearchData.data.forEach((item) => {
    if (!item.hot) return;

    try {
      // 处理带"万"或"万热度"的热度值
      const numericValue = parseFloat(item.hot.toString().replace(/[^\d.]/g, ""));
      const multiplier = item.hot.toString().includes("万") ? 10000 : 1;
      const actualValue = numericValue * multiplier;

      if (actualValue > max) {
        max = actualValue;
      }
    } catch (e) {
      console.error("计算热度值出错:", e);
    }
  });
  return max;
});

// 方法
const formatTime = (time) => {
  if (!time) return "";
  try {
    return new Date(time).toLocaleTimeString();
  } catch (e) {
    console.error("时间格式错误:", time);
    return "";
  }
};

// 计算热度百分比（基于最大热度值）
const calculateHotPercentage = (hot) => {
  if (!hot || maxHotValue.value === 0) return 0;

  try {
    // 处理带"万"或"万热度"的热度值
    const numericValue = parseFloat(hot.toString().replace(/[^\d.]/g, ""));
    const multiplier = hot.toString().includes("万") ? 10000 : 1;
    const actualValue = numericValue * multiplier;

    return (actualValue / maxHotValue.value) * 100;
  } catch (e) {
    console.error("计算热度百分比出错:", e);
    return 0;
  }
};

// 判断是否显示进度条
const shouldShowProgressBar = (hot) => {
  return hot && maxHotValue.value > 0;
};

const getIndexClass = (index) => {
  if (!index) return "";
  if (index <= 3) return `top-${index}`;
  return "";
};

const handleItemClick = (item) => {
  if (!item) return;
  const url = item.mobilUrl || item.url;
  if (url) {
    window.open(url, "_blank");
  }
};

// 截断标题，最多显示 17 个字
const getTruncatedTitle = (title) => {
  if (title.length > 17) {
    return title.slice(0, 17) + '...';
  }
  return title;
};

// 监听数据变化
watch(
  () => props.hotSearchData,
  () => {
    nextTick(() => {
      emit("content-loaded");
    });
  },
  { deep: true }
);
</script>

<style scoped>
/* 主容器样式 - 固定高度 */
.hot-search-container {
  background-color: #ffffff; /* 修改为白色背景 */
  color: #000000; /* 修改为黑色文字 */
  border-radius: 8px;
  padding: 20px;
  font-family: "Arial", sans-serif;
  max-width: 600px;
  margin: 0 auto;
  box-shadow: 0 0 20px rgba(0, 150, 255, 0.1);
  height: calc(100vh - 40px); /* 固定高度 */
  display: flex;
  flex-direction: column;
  overflow: hidden; /* 隐藏内部滚动条的溢出 */
}

/* 加载占位样式 */
.loading-placeholder {
  background-color: #ffffff; /* 修改为白色背景 */
  color: #000000; /* 修改为黑色文字 */
  border-radius: 8px;
  padding: 20px;
  font-family: "Arial", sans-serif;
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

/* 加载动画 */
.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid rgba(0, 150, 255, 0.3);
  border-radius: 50%;
  border-top-color: #0096ff;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 标题区域样式 - 固定位置 */
.header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #333;
  flex-shrink: 0; /* 防止标题区域被压缩 */
}

.title {
  margin: 0;
  color: #000000; /* 修改为黑色文字 */
  font-size: 24px;
  font-weight: bold;
  text-shadow: 0 0 5px rgba(0, 150, 255, 0.5);
}

.subtitle-time {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 14px;
  color: #000000; /* 修改为黑色文字 */
}

/* 热搜列表样式 - 可滚动区域 */
.hot-list-scrollable {
  flex: 1; /* 占据剩余空间 */
  overflow-y: auto; /* 垂直滚动 */
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-right: 5px; /* 为滚动条留出空间 */
}

/* 自定义滚动条样式 */
.hot-list-scrollable::-webkit-scrollbar {
  width: 6px;
}

.hot-list-scrollable::-webkit-scrollbar-track {
  background: #1a1a1a;
  border-radius: 3px;
}

.hot-list-scrollable::-webkit-scrollbar-thumb {
  background: #0096ff;
  border-radius: 3px;
}

/* 单个热搜项样式 */
.hot-item {
  min-height: 20px;
  display: flex;
  align-items: center;
  background-color: #f0f0f0; /* 适当调整背景颜色 */
  border-radius: 6px;
  padding: 12px 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.hot-item:hover {
  background-color: #e0e0e0; /* 适当调整悬停背景颜色 */
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 150, 255, 0.2);
}

.hot-item::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 3px;
  background: linear-gradient(to bottom, #0096ff, #00ffcc);
}

/* 排名序号样式 */
.index {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  margin-right: 15px;
  font-weight: bold;
  background-color: #e0e0e0; /* 适当调整背景颜色 */
  color: #000000; /* 修改为黑色文字 */
}

/* 前三名特殊样式 */
.index.top-1 {
  background-color: #ff4d4f;
  color: white;
}

.index.top-2 {
  background-color: #ff7d45;
  color: white;
}

.index.top-3 {
  background-color: #ffa940;
  color: white;
}

/* 内容区域样式 */
.content {
  flex: 1;
}

.title-wrapper {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.title {
  font-size: 16px;
  color: #000000; /* 修改为黑色文字 */
  font-weight: 500;
  flex: 1;
  margin-right: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hot-value {
  color: #0096ff;
  font-weight: bold;
  font-size: 14px;
}

/* 热度进度条 */
.progress-bar {
  height: 3px;
  background: linear-gradient(to right, #0096ff, #00ffcc);
  border-radius: 3px;
  transition: width 0.5s ease;
}
</style>

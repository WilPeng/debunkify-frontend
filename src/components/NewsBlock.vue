<template>
  <div class="news-container">
    <!-- 新闻封面图片 -->
    <img
      :src="record.coverImage || placeholderImage"
      class="pic"
      alt="内容封面图"
      @error="handleImageError"
    />
    <div class="news" :style="{ width: newsWidth ,height: newsHeight}">
      <!-- 头部信息，包含 logo 和日期 -->
      <div class="header">
        <img :src="getLogoUrl(record)" alt="来源logo" />
        <div class="date">{{ formatDate(record.createTime) }}</div>
      </div>
      <!-- 新闻可信度 -->
      <div class="probability">可信度: {{ record.probability }}</div>
      <!-- 新闻内容文本 -->
      <div class="text">
        {{ record.reason || "暂无分析结论" }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from "vue";
import defaultLogo from "../assets/logo.png"; // 直接导入图片
import placeholderImage from "../assets/xiaoba.jpg"; // 直接导入图片

const props = defineProps({
  record: {
    type: Object,
    required: true,
    default: () => ({
      recordId: 0,
      reason: "",
      coverImage: "",
      probability: "0%",
      createTime: "",
      references: [],
    }),
  },
  newsWidth: {
    type: String,
    default: "320px",
  },
  newsHeight: {
    type: String,
    default: "390px",
  },
});

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return "未知日期";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "未知日期";
  }
};

// 获取logo URL
const getLogoUrl = (record) => {
  if (record.references?.[0]?.logoUrl) {
    return record.references[0].logoUrl;
  }
  return defaultLogo; // 使用导入的默认logo
};

// 图片加载失败处理
const handleImageError = (e) => {
  e.target.src = placeholderImage;
};
</script>

<style scoped>
.news-container {
  border-radius: 10px;
  position: relative;
  width: 100%;
  height: auto;
}

.pic {
  width: 100%;
  height: calc(100% - 30px);
  object-fit: cover;
  position: absolute;
  top: 0;
  left: 0;
  z-index: -1;
    border-radius: 10px;
}

.news {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  background: rgba(238, 238, 238, 0.8);
  margin-bottom: 30px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 1;
}

.news:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);  
  background: rgba(238, 238, 238, 0.5);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #ddd;
}

.header img {
  width: 28px;
  height: 27px;
  object-fit: contain;
}

.date {
  font-size: 14px;
  font-weight: 400;
  color: rgba(0, 0, 0, 1);
}

.text {
  padding: 5px;
  font-size: 14px; /* 字体大小从16px减小到14px */
  font-weight: 400;
  line-height: 1.4;
  color: rgba(0, 0, 0, 1);
  /* 最多显示3行文本，超出部分用省略号表示 */
  display: -webkit-box;
  -webkit-line-clamp: 7; /* 从4行减少到3行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  max-height: calc(7 * 1.4em); /* 根据行高和行数计算最大高度 */
}

.probability {
  padding: 0 15px 15px;
  font-size: 14px;
  font-weight: bold;
  color: #333;
}
</style>
<template>
  <div class="news" :style="{ width: newsWidth, height: newsHeight }">
    <div class="title">
      <img :src="getLogoUrl(record)" alt="来源logo" />
      <div class="date">{{ formatDate(record.createTime) }}</div>
    </div>
    <div class="text">
      {{ record.reason || '暂无分析结论' }}
    </div>
    <img 
      :src="record.coverImage || placeholderImage" 
      class="pic" 
      alt="内容封面图"
      @error="handleImageError"
    />
    <div class="probability">
      可信度: {{ record.probability }}
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';
import defaultLogo from '../assets/logo.png'; // 直接导入图片
import placeholderImage from '../assets/xiaoba.jpg'; // 直接导入图片

const props = defineProps({
  record: {
    type: Object,
    required: true,
    default: () => ({
      recordId: 0,
      reason: '',
      coverImage: '',
      probability: '0%',
      createTime: '',
      references: []
    })
  },
  newsWidth: {
    type: String,
    default: '320px'
  },
  newsHeight: {
    type: String,
    default: '390px'
  }
});

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '未知日期';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return '未知日期';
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
.news {
  position: relative;
  opacity: 1;
  border-radius: 10px;
  background: rgba(238, 238, 238, 1);
  margin-bottom: 30px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  overflow: hidden;
  min-height: 1px; /* 确保有最小高度 */
}
.news:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 20px rgba(255, 255, 255, 0.3);
}
.news .title {
  position: absolute;
  left: 20px;
  top: 18px;
  width: calc(100% - 40px);
  height: 32px;
  opacity: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 30px;
}
.news .title img {
  width: 28px;
  height: 27px;
  opacity: 1;
  display: flex;
  object-fit: contain;
}
.news .title .date {
  display: flex;
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 28.96px;
  color: rgba(0, 0, 0, 1);
  text-align: left;
}
.news .text {
  position: absolute;
  left: 15px;
  top: 56px;
  width: calc(100% - 30px);
  height: 94px;
  opacity: 1;
  font-size: 16px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 1.4;
  color: rgba(0, 0, 0, 1);
  text-align: left;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}
.news .pic {
  position: absolute;
  left: 0px;
  top: 150px;
  width: 100%;
  height: calc(100% - 150px);
  opacity: 1;
  object-fit: cover;
  border-radius: 0;
  border-bottom-left-radius: 10px;
  border-bottom-right-radius: 10px;
}
.news .probability {
  position: absolute;
  right: 10px;
  top: 120px;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
}
</style>

<template>
  <div class="verify-result">
    <!-- 顶部展示检测结果 -->
    <div class="result-summary">
      <h2>检测结果</h2>
      <p class="credibility-score" :style="{ color: credibilityColor }">
        可信度: {{ animatedCredibility }}
      </p>
      <p class="summary">{{ res.data.reason }}</p>
    </div>

    <!-- 用户上传的参考资料 -->
    <div class="user-uploads">
      <h2>上传的资料</h2>
      <div class="upload-section">
        <!-- 文本 -->
        <div v-if="userUpload.text" class="upload-text">
          <p>{{ userUpload.text }}</p>
        </div>
        <!-- 链接 -->
        <div v-else-if="userUpload.link && !userUpload.isVideo" class="upload-link">
          <a :href="userUpload.link" target="_blank" class="upload-link-button">查看参考链接</a>
          <div class="link-preview">
            <iframe :src="userUpload.link" class="link-iframe"></iframe>
          </div>
        </div>
        <!-- 图片 -->
        <div v-else-if="userUpload.image && !userUpload.isVideo" class="upload-image-container">
          <img :src="userUpload.image" alt="上传的图片" class="upload-image" />
        </div>
        <!-- 视频 -->
        <div v-else-if="userUpload.isVideo" class="upload-video-container">
          <video controls class="upload-video">
            <source :src="userUpload.video" type="video/mp4">
            您的浏览器不支持 HTML5 视频
          </video>
          <a v-if="userUpload.video" :href="userUpload.video" target="_blank" class="video-download-link">
            下载原始视频
          </a>
        </div>
      </div>
    </div>

    <!-- 新闻详情展示 -->
    <div class="news-details">
      <h2>参考资料</h2>
      <div v-for="(news, index) in res.data.web" :key="index" class="news-item">
        <div class="news-header">
          <img v-if="news.logoUrl" :src="news.logoUrl" alt="新闻来源logo" class="news-logo" />
          <span class="sitename">{{ news.source }}</span>
        </div>
        <h3 class="news-title">{{ news.title }}</h3>
        <p class="news-summary">{{ news.summary }}</p>
        <a :href="news.url" target="_blank" class="news-link">阅读原文</a>
        <img v-if="news.hasImage" :src="news.imageUrl" alt="新闻图片" class="news-image" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const props = defineProps({
  data: {
    type: Object,
    required: true
  },
  result: {
    type: Object,
    required: true
  }
});

const res = {
  code: 0,
  cost: "0",
  data: {
    probability: props.result.probability,
    reason: props.result.reason,
    web: props.result.references
  },
  debug_url: "https://www.coze.cn/work_flow?execute_id=7485404420001710119&space_id=7477986867175735311&workflow_id=7478299972145070095&execute_mode=2",
  msg: "Success",
  token: 3085
};

// 用户上传的资料
const userUpload = ref({
  text: props.data.isText ? props.data.input : '',
  link: (props.data.isText || props.data.isPic || props.data.isVideo) ? '' : props.data.input,
  image: props.data.isPic ? props.data.input : '',
  video: props.data.isVideo ? props.data.input : '',
  isVideo: props.data.isVideo
});

// 可信度动画效果
const credibility = parseInt(res.data.probability);
const animatedCredibility = ref(0);
const credibilityColor = ref('#ff0000');

onMounted(() => {
  let current = 0;
  const interval = setInterval(() => {
    if (current >= credibility) {
      clearInterval(interval);
    } else {
      current++;
      animatedCredibility.value = `${current}%`;
      const greenValue = Math.floor((current / 100) * 255);
      credibilityColor.value = `rgb(${255 - greenValue}, ${greenValue}, 0)`;
    }
  }, 30);
});
</script>

<style scoped>
.verify-result {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px;
  font-family: Arial, sans-serif;
  background-color: white;
  color: black;
}

.result-summary {
  margin-bottom: 40px;
  text-align: center;
}

.credibility-score {
  font-size: 48px;
  font-weight: bold;
  margin: 20px 0;
  transition: color 0.3s ease;
}

.summary {
  font-size: 18px;
  color: black;
  max-width: 800px;
  margin: 0 auto;
  line-height: 1.6;
}

.user-uploads {
  margin-bottom: 40px;
}

.upload-section {
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;
  background-color: #f9f9f9;
}

.upload-text {
  font-size: 16px;
  color: black;
  line-height: 1.6;
}

.upload-link {
  margin-bottom: 20px;
}

.upload-link-button {
  display: inline-block;
  padding: 10px 20px;
  background-color: #2196F3;
  color: white;
  text-decoration: none;
  border-radius: 4px;
}

.upload-link-button:hover {
  background-color: #1976D2;
}

.link-preview {
  margin-top: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;
  overflow: hidden;
}

.link-iframe {
  width: 100%;
  height: 400px;
  border: none;
}

.upload-image-container {
  margin-top: 20px;
  text-align: center;
}

.upload-image {
  max-width: 100%;
  max-height: 500px;
  border-radius: 8px;
  object-fit: contain;
}

/* 新增视频上传样式 */
.upload-video-container {
  margin-top: 20px;
  text-align: center;
}

.upload-video {
  max-width: 100%;
  max-height: 500px;
  border-radius: 8px;
  background-color: #fff;
  display: block; /* 让视频元素作为块级元素显示 */
  margin: 0 auto; /* 水平居中 */
}

.video-download-link {
  display: inline-block;
  margin-top: 15px;
  padding: 8px 16px;
  background-color: #4CAF50;
  color: white;
  text-decoration: none;
  border-radius: 4px;
  font-size: 14px;
}

.video-download-link:hover {
  background-color: #45a049;
}

.news-details {
  margin-top: 40px;
}

.news-item {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;
  background-color: #f9f9f9;
}

.news-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.news-logo {
  width: 30px;
  height: 30px;
  margin-right: 10px;
  border-radius: 50%;
}

.sitename {
  font-size: 16px;
  font-weight: bold;
  color: black;
}

.news-title {
  font-size: 20px;
  margin: 15px 0;
  color: black;
}

.news-summary {
  font-size: 16px;
  color: #333;
  margin-bottom: 15px;
}

.news-link {
  display: block;
  margin-top: 15px;
  color: #2196F3;
  text-decoration: none;
}

.news-link:hover {
  text-decoration: underline;
}

.news-image {
  max-width: 100%;
  margin-top: 15px;
  border-radius: 8px;
}
</style>    
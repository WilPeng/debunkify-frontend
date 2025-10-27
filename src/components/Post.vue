<template>
  <div class="forum-post" v-if="post">
    <div class="forum-post-image" v-if="post.passagePicture">
      <img :src="post.passagePicture" alt="post image" />
    </div>
    <div class="forum-post-content">
      <div class="forum-post-header">
        <h3 class="forum-post-title">{{ post.title }}</h3>
        <div class="forum-post-stats">
          <span class="forum-stat">💬 {{ post.commentCount }}</span>
          <span class="forum-stat">👍 {{ post.likeCount }}</span>
        </div>
      </div>
      <p class="forum-post-description">{{ post.content }}</p>
      <div class="forum-post-tags">
        <span class="forum-tag" v-for="tag in post.tags" :key="tag.tag">
          {{ tag.tag }}
        </span>
      </div>
    </div>
  </div>
  <div v-else class="forum-post-placeholder">
    <p>No post data available</p>
  </div>
</template>

<script setup>
import { defineProps } from "vue";

const props = defineProps({
  post: {
    type: Object,
    default: () => ({
      title: "",
      content: "",
      passagePicture: "",
      tags: [],
      commentCount: 0,
      likeCount: 0,
    }),
  },
});
</script>

<style scoped>
.forum-post {
  display: flex;
  width: 100%;
  max-width: 800px;
  min-height: 100px;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.forum-post:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.forum-post-image {
  width: 100px;
  min-height: 100px;
  background: #f5f5f5;
  flex-shrink: 0;
}

.forum-post-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.forum-post-content {
  flex: 1;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.forum-post-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.forum-post-title {
  font-size: 16px;
  font-weight: 600;
  color: #222;
  margin: 0;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.forum-post-description {
  font-size: 14px;
  color: #555;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
}

.forum-post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
}

.forum-tag {
  font-size: 11px;
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 12px;
  color: #555;
  line-height: 1;
}

.forum-post-stats {
  display: flex;
  gap: 12px;
  flex-shrink: 0;
}

.forum-stat {
  font-size: 13px;
  color: #777;
  display: flex;
  align-items: center;
  gap: 4px;
}

.forum-post-placeholder {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 710px;
  min-height: 100px;
  border-radius: 8px;
  background: #f9f9f9;
  color: #999;
  font-size: 14px;
}
</style>
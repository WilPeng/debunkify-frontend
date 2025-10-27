<template>
  <div class="forum-page">
    <div class="search-container">
      <el-input
        v-model="searchInput"
        size="large"
        placeholder="搜索帖子内容"
        class="forum-search"
      >
        <template #append>
          <el-button :icon="Search" />
        </template>
      </el-input>
    </div>
    <div class="forum-container">
      <div class="forum-header">
        <h2 class="forum-title">帖子</h2>
        <div class="forum-tabs">
          <div
            class="forum-tab"
            :class="{ active: activeTab === 'popular' }"
            @click="changeTab('popular')"
          >
            热门
          </div>
          <div
            class="forum-tab"
            :class="{ active: activeTab === 'newest' }"
            @click="changeTab('newest')"
          >
            最新
          </div>
        </div>
      </div>
      <div class="forum-list">
        <div
          class="forum-post-item"
          v-for="post in posts"
          :key="post.postId"
          @click="goToPostDetails(post.postId)"
        >
          <Post :post="post" />
        </div>
      </div>
      <div class="load-more-container">
        <el-button
          plain
          class="load-more-button"
          @click="loadMorePosts"
          :loading="loading"
          :disabled="noMorePosts"
        >
          {{ noMorePosts ? "已加载全部内容" : "加载更多" }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import Post from "../components/Post.vue";
import { onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

const router = useRouter();
const searchInput = ref("");
const posts = ref([]);
const currentPage = ref(1);
const loading = ref(false);
const noMorePosts = ref(false);
const activeTab = ref("popular");

onMounted(() => {
  fetchForumPosts();
});

const fetchForumPosts = async () => {
  try {
    loading.value = true;
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      router.push("/");
      return;
    }
    const res = await axios.get("http://47.108.183.86/home/forum", {
      params: {
        pageNum: currentPage.value,
        pageSize: 10,
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (currentPage.value === 1) {
      posts.value = res.data.data.list;
    } else {
      posts.value = [...posts.value, ...res.data.data.list];
    }

    if (res.data.data.list.length < 10) {
      noMorePosts.value = true;
    }
  } catch (error) {
    console.error("获取论坛帖子失败:", error);
  } finally {
    loading.value = false;
  }
};

const loadMorePosts = async () => {
  if (noMorePosts.value) return;

  currentPage.value += 1;
  await fetchForumPosts();
};

const goToPostDetails = (postId) => {
  router.push(`/post-details/${postId}`);
};

const changeTab = (tab) => {
  activeTab.value = tab;
  currentPage.value = 1;
  noMorePosts.value = false;
  fetchForumPosts();
};
</script>

<style scoped>
.forum-page {
  padding: 20px 0;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  top: 80px;
}

.search-container {
  display: flex;
  justify-content: center;
  margin: 30px 0;
}

.forum-search {
  width: 100%;
  max-width: 800px;
}

.forum-container {
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 0;
}

.forum-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  width: 100%;
  max-width: 800px;
}

.forum-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.forum-tabs {
  display: flex;
  gap: 16px;
}

.forum-tab {
  font-size: 16px;
  color: #666;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.forum-tab:hover {
  color: #409eff;
  background-color: #f5f5f5;
}

.forum-tab.active {
  color: #409eff;
  font-weight: 500;
  background-color: #ecf5ff;
}

.forum-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.forum-post-item {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  width: 100%;
}

.forum-post-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.load-more-container {
  margin-top: 32px;
  text-align: center;
  padding: 20px 0;
  width: 100%;
}

.load-more-button {
  width: 200px;
  height: 40px;
  border-radius: 20px;
  font-size: 14px;
  color: #409eff;
  border-color: #409eff;
}

.load-more-button:hover {
  background-color: #ecf5ff;
}

.load-more-button:disabled {
  color: #999;
  border-color: #ddd;
  cursor: not-allowed;
  background-color: #f5f5f5;
}
</style>
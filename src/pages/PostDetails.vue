<template>
  <div class="box">
    <div class="post-container">
      <div class="post-header">
        <div class="post-title">{{ post.title }}</div>
        <div class="post-tags">
          <div class="post-tag" v-for="tag in post.tags" :key="tag.tag">
            {{ tag.tag }}
          </div>
        </div>
      </div>
      <div class="post-meta">
        <div class="author-info">
          <div>Author: {{ post.author }}</div>
          <div class="author-avatar">
            <img :src="post.headPicture" alt="author avatar" />
          </div>
        </div>
        <div>Published on: {{ formatDate(post.createTime) }}</div>
      </div>
      <div class="post-image" v-if="post.passagePicture">
        <img :src="post.passagePicture" alt="post image" />
      </div>
      <div class="post-content">
        {{ post.content }}
      </div>

      <VerifyResult
        :data="verifyData"
        :result="verificationResult"
        v-if="verifyEnd"
      />

      <div class="post-footer">
        <div class="post-stats">
          <div>💬 {{ post.commentCount }} Comments</div>
          <div @click="like" class="like">👍 {{ post.likeCount }} Likes</div>
        </div>
      </div>

      <!-- 评论框 -->
      <div class="comment-box">
        <h3>Leave a Comment</h3>
        <div class="comment-input-container">
          <input
            v-model="newComment"
            placeholder="Write your comment here..."
            class="comment-input"
          />
          <button @click="submitComment" class="comment-submit-button">
            Submit
          </button>
        </div>
      </div>

      <!-- 评论列表 -->
      <div class="comments-section">
        <h3>Comments ({{ post.comments ? post.comments.length : 0 }})</h3>
        <div
          class="comment"
          v-for="comment in post.comments"
          :key="comment.commentId"
        >
          <div class="comment-avatar">
            <img :src="comment.headPicture" alt="commenter avatar" />
          </div>
          <div class="comment-content">
            <div class="comment-header">
              <div>{{ comment.author }}</div>
              <div>{{ formatTime(comment.createTime) }}</div>
            </div>
            <div class="comment-text">
              {{ comment.content }}
            </div>
            <div class="comment-likes">👍 {{ comment.likeCount }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import VerifyResult from "../components/VerifyResult.vue";

const route = useRoute();
const router = useRouter();
const postId = route.params.postId;
const post = ref({ comments: [] });
const newComment = ref("");
const currentUser = ref(null); // 存储当前用户信息

// 获取当前用户信息
const fetchCurrentUser = async () => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      throw new Error("未登录");
    }

    const response = await axios.get("http://47.108.183.86/home/user", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.data.code === 1) {
      currentUser.value = response.data.data;
    } else {
      throw new Error(response.data.msg || "获取用户信息失败");
    }
  } catch (error) {
    console.error("获取用户信息失败:", error);
    // 如果未登录，跳转到登录页面
    router.push("/");
  }
};

// 时间格式化函数
const formatTime = (timeString) => {
  if (!timeString) return "";

  const now = new Date();
  const commentTime = new Date(timeString);
  const diffInSeconds = Math.floor((now - commentTime) / 1000);

  if (diffInSeconds < 60) return "刚刚";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}分钟前`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}小时前`;
  return `${Math.floor(diffInSeconds / 86400)}天前`;
};

// 日期格式化函数
const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString() + " " + date.toLocaleTimeString();
};

const verifyData = ref({
  input: "",
  isNet: "",
  isPic: "",
  isText: "",
  isVideo: "",
});
const verificationResult = ref({
  probability: null,
  reason: null,
  references: [],
});
const verifyEnd = ref(false);
// 获取帖子详情
const fetchPostDetails = async () => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      return;
    }
    const res = await axios.get(`http://47.108.183.86/home/forum/${postId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // 对评论按时间倒序排序
    if (res.data.data.comments) {
      res.data.data.comments.sort((a, b) => {
        return new Date(b.createTime) - new Date(a.createTime);
      });
    }

    post.value = res.data.data;
  } catch (error) {
    console.error("Error fetching post details:", error);
  }
};

// 点赞功能
const like = async () => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      return;
    }

    const response = await axios.post(
      `http://47.108.183.86/home/forum/${postId}/like`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.data.code === 1) {
      post.value.likeCount = response.data.data.likeCount;
    } else {
      console.error("点赞失败:", response.data.msg);
    }
  } catch (error) {
    console.error("Error liking post:", error);
  }
};

// 提交评论
const submitComment = async () => {
  const commentContent = newComment.value.trim();
  if (!commentContent) {
    alert("请填写评论内容！");
    return;
  }

  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      alert("请先登录！");
      return;
    }

    // 确保已获取用户信息
    if (!currentUser.value) {
      await fetchCurrentUser();
    }

    const response = await axios.post(
      `http://47.108.183.86/home/forum/${postId}/comments`,
      {
        content: commentContent,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.data.code === 1) {
      // 创建新评论对象，使用当前用户信息
      const newCommentObj = {
        commentId: response.data.data.commentId,
        author: currentUser.value.username,
        headPicture: currentUser.value.headPicture,
        content: commentContent,
        createTime: new Date().toISOString(),
        likeCount: 0,
      };

      // 将新评论添加到数组开头
      if (!post.value.comments) {
        post.value.comments = [];
      }
      post.value.comments.unshift(newCommentObj);

      // 更新评论计数
      post.value.commentCount = post.value.comments.length;

      // 清空输入框
      newComment.value = "";
    } else {
      alert(`评论失败: ${response.data.msg || "未知错误"}`);
    }
  } catch (error) {
    console.error("Error submitting comment:", error);
    alert("评论提交失败，请稍后再试");
  }
};

const getVerifyData = async (recordId) => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      console.error("未登录，请先登录");
      router.push("/");
      return;
    }
    const response = await axios.get(
      `http://47.108.183.86/home/detection/records/${recordId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.data.code === 1) {
      verifyData.value.input = response.data.data.originalContent.input;
      verifyData.value.isNet = response.data.data.originalContent.net;
      verifyData.value.isText =
        response.data.data.originalContent.type === "text";
      verifyData.value.isPic =
        response.data.data.originalContent.type === "pic";
      verifyData.value.isVideo =
        response.data.data.originalContent.type === "video";
      verificationResult.value = response.data.data.result;

      verifyEnd.value = true;

      console.log(verifyData.value);
      console.log(verificationResult.value);
    } else {
      console.error("获取详情失败:", response.data.msg);
    }
  } catch (err) {
    console.error("获取检测记录详情失败:", {
      message: err.message,
      response: err.response?.data,
    });
    if (err.response?.status === 401) {
      localStorage.removeItem("jwtToken");
      router.push("/");
    }
  }
};

onMounted(async () => {
  await fetchCurrentUser(); // 先获取用户信息
  await fetchPostDetails(); // 再获取帖子详情
  await getVerifyData(post.value.recordId);
});
</script>

<style scoped>
.box {
  position: relative;
  top: 80px;
  left: 0;
  width: 100%;
  background-color: rgb(245, 249, 251);
  color: black;
}

.post-container {
  position: relative;
  left: auto;
  width: 80%;
  max-width: 1200px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: black;
  margin: 0 auto;
  border: 1px solid #e0e0e0;
}

.post-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.post-title {
  font-size: 24px;
  font-weight: bold;
  color: black;
}

.post-tags {
  display: flex;
  gap: 8px;
}

.post-tag {
  font-size: 12px;
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 4px;
  color: #555;
}

.post-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #777;
  font-size: 14px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
}

.author-avatar img {
  width: 100%;
  height: auto;
}

.post-image {
  width: 100%;
  max-height: 500px;
  overflow: hidden;
  border-radius: 8px;
}

.post-image img {
  width: 100%;
  height: auto;
  object-fit: cover;
}

.post-content {
  line-height: 1.6;
  white-space: pre-line;
  text-align: left;
  padding: 10px 0;
  color: #333;
}

.post-footer {
  margin-top: 20px;
}

.post-stats {
  display: flex;
  gap: 20px;
  color: #777;
  font-size: 14px;
}

.like {
  cursor: pointer;
  transition: color 0.3s;
}

.like:hover {
  color: #4a6fa5;
}

/* 评论区样式 */
.comment-box {
  margin-top: 30px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  text-align: left;
}

.comment-box h3 {
  margin-bottom: 15px;
  font-size: 18px;
  color: #333;
  text-align: left;
}

.comment-input-container {
  display: flex;
  gap: 10px;
}

.comment-input {
  flex: 1;
  padding: 12px 15px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  color: #333;
  font-size: 14px;
  outline: none;
  transition: border-color 0.3s;
  text-align: left;
}

.comment-input:focus {
  border-color: #aaa;
}

.comment-submit-button {
  padding: 12px 20px;
  background: #4a6fa5;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
  transition: background 0.3s;
}

.comment-submit-button:hover {
  background: #3a5a8f;
}

.comments-section {
  margin-top: 30px;
  text-align: left;
}

.comments-section h3 {
  font-size: 18px;
  margin-bottom: 20px;
  color: #333;
  padding-bottom: 10px;
  border-bottom: 1px solid #e0e0e0;
  text-align: left;
}

.comment {
  display: flex;
  gap: 15px;
  padding: 15px 0;
  border-bottom: 1px solid #e0e0e0;
  text-align: left;
}

.comment:last-child {
  border-bottom: none;
}

.comment-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.comment-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.comment-content {
  flex: 1;
  text-align: left;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  text-align: left;
}

.comment-header div:first-child {
  font-weight: bold;
  color: #333;
}

.comment-header div:last-child {
  color: #888;
  font-size: 12px;
}

.comment-text {
  margin: 8px 0;
  line-height: 1.5;
  color: #555;
  text-align: left;
}

.comment-likes {
  color: #888;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 5px;
  text-align: left;
}

@media (max-width: 768px) {
  .post-container {
    width: 95%;
    padding: 15px;
  }

  .comment-input-container {
    flex-direction: column;
  }

  .comment-submit-button {
    width: 100%;
  }
}
</style>

<script setup>
import axios from "axios";
import { ref, onMounted, inject } from "vue";
import { useRouter } from "vue-router";
import Post from "../components/Post.vue";

const { logout } = inject("auth");
const router = useRouter();
const avatarInput = ref(null);

// 用户信息
const user = ref({
  userId: 0,
  username: "",
  headPicture: "",
});

// 编辑状态
const editingUsername = ref(false);
const editForm = ref({
  username: "",
  headPicture: "",
});
const isUpdating = ref(false);

// 获取用户信息
const getUser = async () => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) throw new Error("未找到登录信息");

    const res = await axios.get("http://47.108.183.86/home/user", {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 5000,
    });

    if (res.data.code === 1) {
      user.value = res.data.data;
      // 初始化编辑表单的值
      editForm.value = {
        username: user.value.username,
        headPicture: user.value.headPicture,
      };
    } else {
      throw new Error(res.data.msg || "获取用户信息失败");
    }
  } catch (error) {
    console.error("获取用户信息失败:", error);
    alert(error.response?.data?.msg || error.message);
    if (error.response?.status === 401) {
      logout(); // 强制登出
    }
  }
};

// 更新用户信息
const updateUser = async () => {
  isUpdating.value = true;
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      router.push("/");
      return;
    }

    const response = await axios.put(
      `http://47.108.183.86/home/user/${user.value.userId}`,
      {
        userId: user.value.userId,
        username: editForm.value.username,
        headPicture: editForm.value.headPicture,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data.code === 1) {
      const usernameChanged = user.value.username !== editForm.value.username;
      user.value.username = editForm.value.username;
      user.value.headPicture = editForm.value.headPicture;

      alert("信息更新成功");

      if (usernameChanged) {
        localStorage.removeItem("jwtToken");
        router.push("/");
      }
    } else {
      throw new Error(response.data.msg || "更新失败");
    }
  } catch (error) {
    console.error("更新失败:", error);
    alert("更新失败: " + (error.response?.data?.msg || error.message));

    if (error.response?.status === 401) {
      localStorage.removeItem("jwtToken");
      router.push("/");
    }
  } finally {
    isUpdating.value = false;
    editingUsername.value = false;
  }
};

// 触发头像上传
const triggerAvatarUpload = () => {
  avatarInput.value.click();
};

// 处理头像变更
const handleAvatarChange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const validTypes = ["image/jpeg", "image/jpg", "image/png"];
  const maxSize = 10 * 1024 * 1024;

  if (!validTypes.includes(file.type)) {
    alert("请上传 jpg、jpeg 或 png 格式的图片");
    return;
  }

  if (file.size > maxSize) {
    alert("图片大小不能超过 10MB");
    return;
  }

  try {
    const newAvatarUrl = await uploadAvatar(file);
    editForm.value.headPicture = newAvatarUrl;
    await updateUser();
  } catch (error) {
    console.error("头像上传失败:", error);
    alert("头像上传失败: " + (error.response?.data?.msg || error.message));
  }
};

// 上传头像到服务器
const uploadAvatar = async (file) => {
  const token = localStorage.getItem("jwtToken");
  if (!token) {
    router.push("/");
    return;
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await axios.post(
    "http://47.108.183.86/home/upload/pictures",
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    }
  );

  if (response.data.code === 1) {
    return response.data.data.url;
  } else {
    throw new Error(response.data.msg || "上传失败");
  }
};

// 切换用户名编辑状态
const toggleUsernameEdit = async () => {
  if (editingUsername.value) {
    if (editForm.value.username.trim() === "") {
      alert("用户名不能为空");
      return;
    }

    if (editForm.value.username === user.value.username) {
      editingUsername.value = false;
      return;
    }

    const confirmed = confirm("修改用户名需要重新登录，确定要继续吗？");
    if (!confirmed) {
      editForm.value.username = user.value.username;
      editingUsername.value = false;
      return;
    }

    await updateUser();
  } else {
    editingUsername.value = true;
    editForm.value.username = user.value.username; // 确保编辑时显示当前用户名
  }
};

// 处理退出登录
const handleLogout = () => {
  if (confirm("确定要退出登录吗？")) {
    logout();
    router.push("/");
  }
};

const posts = ref([]); // 存储帖子数据

const fetchForumPosts = async () => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      router.push("/");
      return;
    }
    const res = await axios.get("http://47.108.183.86/home/forum", {
      params: {
        pageNum: 1,
        pageSize: 4,
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    posts.value = res.data.data.list; // 将获取的数据存储到 posts
  } catch (error) {
    console.error("Error fetching forum posts:", error);
  }
};

// 跳转到帖子详情页
const goToPostDetails = (postId) => {
  router.push(`/post-details/${postId}`);
};
// 初始化获取用户信息
onMounted(() => {
  getUser();
  fetchForumPosts();
});
</script>


<template>
  <div class="profile-container">
    <div class="profile-header">
      <div class="avatar-container">
        <img
          :src="user.headPicture || 'https://via.placeholder.com/150'"
          alt="用户头像"
          class="avatar"
        />
        <input
          type="file"
          ref="avatarInput"
          @change="handleAvatarChange"
          accept="image/*"
          style="display: none"
        />
        <button @click="triggerAvatarUpload" class="edit-avatar-btn">
          更换头像
        </button>
      </div>
      <div class="user-info">
        <div class="username-edit">
          <h2 class="username" v-if="!editingUsername">{{ user.username }}</h2>
          <el-input
            v-else
            v-model="editForm.username"
            class="username-input"
            maxlength="20"
            placeholder="请输入用户名"
          />
          <button
            @click="toggleUsernameEdit"
            class="edit-btn"
            :disabled="isUpdating"
          >
            {{ editingUsername ? (isUpdating ? "保存中..." : "保存") : "编辑" }}
          </button>
        </div>
        <p class="bio">这个用户很神秘，什么也没有留下。</p>
        <div class="stats">
          <div class="stat-item">
            <span class="stat-value">{{ posts.length }}</span>
            <span class="stat-label">帖子数</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">200</span>
            <span class="stat-label">关注者</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">150</span>
            <span class="stat-label">关注中</span>
          </div>
        </div>
      </div>
    </div>

    <div class="posts-section">
      <h3 class="section-title">发布的帖子</h3>
      <div class="posts-wrapper">
        <div
          class="forum-post-item"
          v-for="post in posts"
          :key="post.postId"
          @click="goToPostDetails(post.postId)"
        >
          <Post :post="post" />
        </div>
        <div v-if="posts.length === 0" class="empty-posts">
          <p>暂无发布的帖子</p>
        </div>
      </div>
    </div>

    <div class="logout-section">
      <el-button type="danger" plain @click="handleLogout" class="logout-btn">
        退出登录
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.profile-container {
  max-width: 800px;
  margin: 80px auto 40px;
  padding: 30px;
  background: #fff; /* 改为白色背景 */
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08); /* 阴影颜色改回黑色 */
  color: #333; /* 文字颜色改为深灰色 */
}

.profile-header {
  display: flex;
  align-items: flex-start;
  gap: 30px;
  padding-bottom: 25px;
  border-bottom: 1px solid #eaeaea; /* 分割线颜色改为浅灰色 */
  margin-bottom: 25px;
}

.avatar-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #eaeaea; /* 头像边框颜色改为浅灰色 */
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); /* 阴影颜色改回黑色 */
}

.edit-avatar-btn {
  padding: 6px 12px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s ease;
}

.edit-avatar-btn:hover {
  background-color: #66b1ff;
  transform: translateY(-1px);
}

.user-info {
  flex-grow: 1;
}

.username-edit {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 8px;
}

.username {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  color: #333; /* 文字颜色改为深灰色 */
}

.username-input {
  font-size: 28px;
  font-weight: 600;
  color: #333; /* 输入框文字颜色改为深灰色 */
  background-color: #fff; /* 输入框背景颜色改为白色 */
  border: 1px solid #eaeaea; /* 输入框边框颜色改为浅灰色 */
}

.edit-btn {
  padding: 6px 15px;
  background-color: #67c23a;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s ease;
}

.edit-btn:hover {
  background-color: #85ce61;
  transform: translateY(-1px);
}

.edit-btn:disabled {
  background-color: #b3e19d;
  cursor: not-allowed;
}

.bio {
  font-size: 14px;
  color: #666; /* 简介文字颜色改为灰色 */
  margin: 5px 0 15px;
}

.stats {
  display: flex;
  gap: 30px;
}

.stat-item {
  text-align: center;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.stat-item:hover {
  transform: translateY(-2px);
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #333; /* 文字颜色改为深灰色 */
  display: block;
}

.stat-label {
  font-size: 13px;
  color: #666; /* 标签文字颜色改为灰色 */
}

.posts-section {
  margin-top: 30px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333; /* 文字颜色改为深灰色 */
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eaeaea; /* 分割线颜色改为浅灰色 */
}

.posts-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.forum-post-item {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #eaeaea; /* 帖子项边框颜色改为浅灰色 */
}

.forum-post-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); /* 阴影颜色改回黑色 */
}

.empty-posts {
  text-align: center;
  padding: 40px 0;
  color: #666; /* 提示文字颜色改为灰色 */
  font-size: 14px;
}

.logout-section {
  margin-top: 40px;
  text-align: center;
}

.logout-btn {
  width: 200px;
  padding: 10px 0;
  border-radius: 20px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  transform: translateY(-1px);
}
</style>
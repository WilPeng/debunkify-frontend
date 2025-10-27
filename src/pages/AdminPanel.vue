<template>
  <div class="admin-panel">
    <h1>管理员界面</h1>

    <!-- 添加用户表单 -->
    <div class="add-user-form">
      <h2>添加用户</h2>
      <el-input
        v-model="newUser.username"
        placeholder="用户名"
        class="input-item"
      />
      <el-input
        v-model="newUser.password"
        placeholder="密码"
        class="input-item"
      />
      <el-button type="primary" @click="addUser">添加</el-button>
    </div>

    <!-- 用户列表 -->
    <div class="user-list-container">
      <h2>用户列表</h2>
      <div class="user-list">
        <el-table :data="users" style="width: 100%" height="300">
          <el-table-column prop="userId" label="用户 ID" />
          <el-table-column prop="username" label="用户名" />
          <el-table-column prop="password" label="密码" />
          <!-- 添加头像列 -->
          <el-table-column label="头像">
            <template #default="scope">
              <img
                :src="scope.row.headPicture"
                alt="用户头像"
                style="width: 50px; height: 50px; border-radius: 50%"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button type="danger" @click="deleteUser(scope.row.userId)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 意见反馈列表 -->
    <div class="feedback-list-container">
      <h2>意见反馈列表</h2>
      <div class="feedback-list">
        <el-collapse v-model="activeFeedbackId">
          <el-collapse-item
            v-for="feedback in feedbackList"
            :key="feedback.feedbackId"
            :name="feedback.feedbackId"
          >
            <template #title>
              <div
                class="feedback-title"
                @click="fetchFeedbackDetail(feedback.feedbackId)"
              >
                <span>{{ feedback.title }}</span>
                <span class="feedback-time">{{ feedback.createTime }}</span>
              </div>
            </template>
            <div class="feedback-detail">
              <p><strong>意见类名：</strong>{{ feedback.typeName }}</p>
              <p><strong>意见标题：</strong>{{ feedback.title }}</p>
              <p><strong>详细内容：</strong>{{ feedback.message || "无" }}</p>
              <p><strong>提交时间：</strong>{{ feedback.createTime }}</p>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";
const router = useRouter();

// 用户数据
let users = ref([
  {
    userId: 1,
    username: "张三",
    password: "zhangsan@example.com",
    headPicture: "../assets/xiaoba.jpg", // 添加头像字段
  },
  {
    userId: 2,
    username: "李四",
    password: "lisi@example.com",
    headPicture: "../assets/xiaoba.jpg", // 添加头像字段
  },
  {
    userId: 3,
    username: "王五",
    password: "wangwu@example.com",
    headPicture: "../assets/xiaoba.jpg", // 添加头像字段
  },
]);

// 新用户数据
const newUser = ref({
  username: "",
  password: "",
});

//获取用户信息
const getUsers = async () => {
  try {
    // 从 localStorage 获取 JWT 令牌
    const token = localStorage.getItem("ajwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      router.push("/");
      return;
    }
    // 发送带有 JWT 令牌的请求
    const res = await axios.get("http://47.108.183.86/admin/users", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    users.value = res.data.data;
    console.log(users.value);
  } catch (err) {
    console.error("请求失败:", err);
    // 处理令牌过期或无效的情况
    if (err.response && err.response.status === 401) {
      console.error("令牌无效或已过期，请重新登录");
      localStorage.removeItem("jwtToken"); // 清除无效的令牌
      // 跳转到登录页面
      router.push("/");
    }
  }
};

// 添加用户
const addUser = async () => {
  try {
    // 从 localStorage 获取 JWT 令牌
    const token = localStorage.getItem("ajwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      router.push("/");
      return;
    }

    const res = await axios.post(
      "http://47.108.183.86/admin/users",
      {
        username: newUser.value.username,
        password: newUser.value.password,
        headPicture:
          "https://news-verify.oss-cn-chengdu.aliyuncs.com/2025/03/1.png", // 假设 headPicture 是数字类型的头像 ID
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // 根据接口文档，data 为 null，不需要添加到 users
    if (res.data.code === 1) {
      console.log("添加用户成功");
      // 清空表单
      getUsers();
      newUser.value.username = "";
      newUser.value.password = "";
    } else {
      console.error("添加用户失败:", res.data.msg);
    }
  } catch (err) {
    console.error("请求失败:", err);

    // 处理令牌过期或无效的情况
    if (err.response && err.response.status === 401) {
      console.error("令牌无效或已过期，请重新登录");
      localStorage.removeItem("ajwtToken"); // 清除无效的令牌
      // 跳转到登录页面
      router.push("/");
    }
  }
};

// 删除用户
const deleteUser = async (userId) => {
  try {
    // 从 localStorage 获取 JWT 令牌
    const token = localStorage.getItem("ajwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      router.push("/");
      return;
    }

    const res = await axios.delete(
      `http://47.108.183.86/admin/users/${userId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    // 根据接口文档，data 为 null，不需要添加到 users
    if (res.data.code === 1) {
      console.log(`删除用户${userId}成功`);
      getUsers();
    } else {
      console.error("删除用户失败:", res.data.msg);
    }
  } catch (err) {
    console.error("请求失败:", err);

    // 处理令牌过期或无效的情况
    if (err.response && err.response.status === 401) {
      console.error("令牌无效或已过期，请重新登录");
      localStorage.removeItem("jwtToken"); // 清除无效的令牌
      // 跳转到登录页面
      router.push("/");
    }
  }
};

// 意见反馈列表数据
const feedbackList = ref([]);

// 当前展开的反馈项
const activeFeedbackId = ref(null);

const feedbackDetail = ref({
  feedbackId: null,
  typeId: null,
  typeName: "",
  title: "",
  message: "",
  createTime: "",
});

// 获取意见反馈列表
const fetchFeedbacks = async () => {
  try {
    // 从 localStorage 获取 JWT 令牌
    const token = localStorage.getItem("ajwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      router.push("/");
      return;
    }

    // 请求参数
    const params = {
      page: 1, // 页码
      pageSize: 10, // 每页记录数
      begin: "2010-01-01", // 开始时间
      end: "2025-03-01", // 结束时间
    };

    // 发送 GET 请求
    const res = await axios.get("http://47.108.183.86/admin/feedbacks", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params, // 将参数添加到查询字符串
    });

    // 更新 feedbackList
    if (res.data.code === 1) {
      feedbackList.value = res.data.data;
    } else {
      console.error("获取意见反馈列表失败:", res.data.msg);
    }
  } catch (err) {
    console.error("请求失败:", err);

    // 处理令牌过期或无效的情况
    if (err.response && err.response.status === 401) {
      console.error("令牌无效或已过期，请重新登录");
      localStorage.removeItem("ajwtToken"); // 清除无效的令牌
      // 跳转到登录页面
      router.push("/");
    }
  }
};

const fetchFeedbackDetail = async (feedbackId) => {
  try {
    // 从 localStorage 获取 JWT 令牌
    const token = localStorage.getItem("ajwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      router.push("/");
      return;
    }

    // 发送 GET 请求
    const res = await axios.get(
      `http://47.108.183.86/admin/feedbacks/${feedbackId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    console.log(res);
  } catch (err) {
    console.error("请求失败:", err);

    // 处理令牌过期或无效的情况
    if (err.response && err.response.status === 401) {
      console.error("令牌无效或已过期，请重新登录");
      localStorage.removeItem("ajwtToken"); // 清除无效的令牌
      // 跳转到登录页面
      router.push("/");
    }
  }
};

// 在组件挂载时获取意见反馈列表
onMounted(() => {
  getUsers();
  fetchFeedbacks();
});
</script>

<style scoped>
.admin-panel {
  position: relative;
  top: 80px;
  color: #000;
  padding: 20px;
  font-family: Arial, sans-serif;
  width: 100%; /* 修改为百分比 */
}

h1 {
  font-size: 24px;
  margin-bottom: 20px;
}

h2 {
  font-size: 20px;
  margin-bottom: 10px;
}

.add-user-form {
  margin-bottom: 20px;
}

.input-item {
  margin-right: 10px;
  margin-bottom: 10px;
  width: 100%; /* 修改为百分比 */
  max-width: 200px; /* 保留最大宽度 */
}

.user-list-container {
  max-width: 80%; /* 修改为百分比 */
  margin: 0 auto 20px;
}

.user-list {
  background-color: #ccc;
  padding: 20px;
  border-radius: 8px;
}

.feedback-list-container {
  max-width: 80%; /* 修改为百分比 */
  margin: 0 auto;
}

.feedback-list {
  background-color: #ccc;
  padding: 20px;
  border-radius: 8px;
}

.feedback-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.feedback-time {
  font-size: 14px;
  color: #999;
}

.feedback-detail {
  padding: 10px;
  background-color: #fff;
  border-radius: 4px;
  margin-top: 10px;
}

.feedback-detail p {
  margin: 5px 0;
}
</style>

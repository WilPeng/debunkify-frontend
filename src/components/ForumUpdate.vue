<template>
  <div class="forum-post-container">
    <h2 class="title">发布新帖子</h2>

    <!-- 成功提示 -->
    <transition name="fade">
      <div v-if="successMessage" class="success-message">
        {{ successMessage }}
      </div>
    </transition>

    <div class="form-group">
      <label for="post-title">标题</label>
      <input
        id="post-title"
        v-model="form.title"
        type="text"
        placeholder="请输入帖子标题(至少5个字)"
        class="input-field"
        :disabled="isSubmitting"
      />
    </div>

    <div class="form-group">
      <label for="post-content">内容</label>
      <textarea
        id="post-content"
        v-model="form.content"
        placeholder="请输入帖子内容(至少10个字)"
        rows="6"
        class="input-field textarea"
        :disabled="isSubmitting"
      ></textarea>
    </div>

    <div class="form-group">
      <label>标签 (按回车添加)</label>
      <div class="tags-input-container">
        <div v-for="(tag, index) in form.tags" :key="index" class="tag-item">
          {{ tag.tag }}
          <span @click="removeTag(index)" class="tag-remove">×</span>
        </div>
        <input
          v-model="tagInput"
          @keydown.enter="addTag"
          placeholder="输入标签后按回车"
          class="tag-input"
          :disabled="isSubmitting"
        />
      </div>
    </div>

    <button
      @click="handleSubmit"
      class="submit-btn"
      :disabled="shouldDisableSubmit"
    >
      <span v-if="isSubmitting">提交中...</span>
      <span v-else>提交帖子</span>
    </button>

    <!-- 错误提示 -->
    <transition name="fade">
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

const router = useRouter();
const props = defineProps({
  recordId: {
    type: String,
    required: true,
  },
});

const form = reactive({
  title: "",
  content: "",
  recordId: computed(() => Number(props.recordId)),
  tags: [],
});

const tagInput = ref("");
const isSubmitting = ref(false);
const errorMessage = ref("");
const successMessage = ref("");
const newPostId = ref(null);

// 表单验证
const isFormValid = computed(() => {
  return form.title.trim().length >= 5 && form.content.trim().length >= 10;
});

// 提交按钮禁用逻辑
const shouldDisableSubmit = computed(() => {
  return !isFormValid.value || isSubmitting.value;
});

const addTag = () => {
  if (
    tagInput.value.trim() &&
    !form.tags.some((t) => t.tag === tagInput.value.trim())
  ) {
    form.tags.push({ tag: tagInput.value.trim() });
    tagInput.value = "";
  }
};

const removeTag = (index) => {
  form.tags.splice(index, 1);
};

const handleSubmit = async () => {
  if (!isFormValid.value) {
    errorMessage.value = "标题至少5个字，内容至少10个字";
    return;
  }

  isSubmitting.value = true;
  errorMessage.value = "";
  successMessage.value = "";

  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      errorMessage.value = "请先登录";
      router.push("/");
      return;
    }

    const response = await axios.post(
      "http://47.108.183.86/home/forum",
      {
        title: form.title,
        content: form.content,
        recordId: props.recordId,
        tags: form.tags,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.data?.code === 1) {
      newPostId.value = response.data.data.postId;
      successMessage.value = "帖子发布成功!";
      form.title = "";
      form.content = "";
      form.tags = [];
    } else {
      throw new Error(response.data?.msg || "提交失败");
    }
  } catch (error) {
    if (error.response?.status === 401) {
      errorMessage.value = "登录已过期，请重新登录";
      router.push("/");
    } else if (error.response) {
      errorMessage.value =
        error.response.data?.msg || error.response.statusText;
    } else if (error.request) {
      errorMessage.value = "网络错误，请检查您的连接";
    } else {
      errorMessage.value = error.message || "发生未知错误";
    }
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.forum-post-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  background-color: #ffffff; /* 改为白色背景 */
  color: #333333; /* 文字颜色改为深灰色 */
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); /* 阴影颜色变浅 */
  border: 1px solid #e0e0e0; /* 添加浅灰色边框 */
}

.title {
  color: #121212; /* 标题颜色改为深黑色 */
  margin-bottom: 1.5rem;
  text-align: center;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #444; /* 标签颜色改为深灰色 */
}

.input-field {
  width: 100%;
  max-width: 1100px;
  padding: 0.75rem;
  background-color: #f9f9f9; /* 输入框背景改为浅灰色 */
  border: 1px solid #d0d0d0; /* 边框颜色改为浅灰色 */
  border-radius: 4px;
  color: #333333; /* 输入文字颜色改为深灰色 */
  font-size: 1rem;
  transition: all 0.3s ease;
}

.input-field:focus {
  outline: none;
  border-color: #646cff;
  box-shadow: 0 0 0 2px rgba(100, 108, 255, 0.2);
}

.textarea {
  resize: vertical;
  min-height: 120px;
}

.submit-btn {
  width: 100%;
  padding: 0.75rem;
  background-color: #646cff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.submit-btn:hover:not(:disabled) {
  background-color: #535bf2;
  transform: translateY(-1px);
}

.submit-btn:disabled {
  background-color: #cccccc; /* 禁用状态背景改为浅灰色 */
  color: #666666; /* 禁用状态文字颜色 */
  cursor: not-allowed;
  opacity: 0.7;
}

.error-message {
  margin-top: 1rem;
  padding: 0.75rem;
  background-color: #ff4444;
  color: white;
  border-radius: 4px;
  animation: shake 0.5s;
}

.success-message {
  margin-top: 1rem;
  padding: 0.75rem;
  background-color: #4caf50;
  color: white;
  border-radius: 4px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20%,
  60% {
    transform: translateX(-5px);
  }
  40%,
  80% {
    transform: translateX(5px);
  }
}

.tags-input-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 8px;
  background-color: #f9f9f9; /* 标签容器背景改为浅灰色 */
  border: 1px solid #d0d0d0; /* 边框颜色改为浅灰色 */
  border-radius: 4px;
  min-height: 44px;
}

.tag-item {
  display: flex;
  align-items: center;
  padding: 4px 8px;
  background-color: #646cff;
  color: white;
  border-radius: 4px;
  font-size: 0.9rem;
}

.tag-remove {
  margin-left: 6px;
  cursor: pointer;
  font-size: 1.1rem;
  color: white;
}

.tag-remove:hover {
  color: #ffdddd; /* 移除按钮悬停颜色改为浅红色 */
}

.tag-input {
  flex: 1;
  min-width: 100px;
  background: transparent;
  border: none;
  color: #333333; /* 输入文字颜色改为深灰色 */
  padding: 8px;
  outline: none;
}
</style>
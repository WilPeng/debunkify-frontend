<template>
  <div class="footer-section">
    <!-- 原有页脚内容保持不变 -->
    <div class="footer-background"></div>
    <div
      class="footer-link about-link"
      @mouseenter="onLinkHover"
      @mouseleave="onLinkLeave"
    >
      <div class="link-text"><span>联系我们</span></div>
    </div>
    <div
      class="footer-link download-link"
      @mouseenter="onLinkHover"
      @mouseleave="onLinkLeave"
    >
      <div class="link-text" @click="feedbackOn"><span>意见反馈</span></div>
    </div>
    <div
      class="footer-link help-link"
      @mouseenter="onLinkHover"
      @mouseleave="onLinkLeave"
    >
      <div class="link-text" @click="goToAdminLogin">
        <span>管理员登录</span>
      </div>
    </div>
    <div class="copyright-text">
      <div class="copyright-content">
        <span>Copyrights 2025 </span>
      </div>
    </div>
  </div>

  <!-- 反馈表单背景遮罩 -->
  <div class="feedback-overlay" v-if="isFeedbackOn" @click="closeFeedback"></div>

  <!-- Feedback Form Section -->
  <div class="feedback-section" v-if="isFeedbackOn" @click.stop>
    <button class="close-btn" @click="closeFeedback">×</button>
    <h3>意见反馈</h3>
    <form @submit.prevent="submitFeedback">
      <div class="form-group">
        <label for="feedback-type">反馈类型</label>
        <select id="feedback-type" v-model="feedback.typeId" required>
          <option value="" disabled>请选择反馈类型</option>
          <option value="1">功能建议</option>
          <option value="2">内容问题</option>
          <option value="3">用户体验</option>
          <option value="4">其他问题</option>
        </select>
      </div>

      <div class="form-group">
        <label for="feedback-title">标题</label>
        <input
          id="feedback-title"
          type="text"
          v-model="feedback.title"
          maxlength="20"
          placeholder="请输入反馈标题"
          required
        />
        <span class="char-count">{{ feedback.title.length }}/20</span>
      </div>

      <div class="form-group">
        <label for="feedback-message">详细描述</label>
        <textarea
          id="feedback-message"
          v-model="feedback.message"
          maxlength="200"
          placeholder="请输入您的宝贵意见（200字以内）"
          rows="4"
        ></textarea>
        <span class="char-count">{{ feedback.message.length }}/200</span>
      </div>

      <button type="submit" class="submit-btn">提交反馈</button>
    </form>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

const router = useRouter();

const isFeedbackOn = ref(false);

const feedbackOn = function () {
  isFeedbackOn.value = true;
};

const closeFeedback = function () {
  isFeedbackOn.value = false;
  // 重置表单数据
  feedback.value = {
    typeId: null,
    typeName: "",
    message: "",
    title: "",
  };
};

const goToAdminLogin = function () {
  router.push("/admin-login");
};

const feedback = ref({
  typeId: null,
  typeName: "",
  message: "",
  title: "",
});

const getTypeName = (typeId) => {
  const types = {
    1: "功能建议",
    2: "内容问题",
    3: "用户体验",
    4: "其他问题",
  };
  return types[typeId] || "";
};

const submitFeedback = async () => {
  try {
    const typeId = Number(feedback.value.typeId);
    if (isNaN(typeId)) {
      throw new Error("请选择有效的反馈类型");
    }

    const submitData = {
      typeId: typeId,
      typeName: getTypeName(typeId),
      title: feedback.value.title,
      message: feedback.value.message,
    };

    console.log("准备提交的反馈数据:", JSON.stringify(submitData, null, 2));

    const token = localStorage.getItem("jwtToken");
    if (!token) {
      alert("请先登录后再提交反馈");
      return;
    }

    const response = await axios.post(
      "http://47.108.183.86/home/feedbacks",
      submitData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );

    if (response.data.code === 1) {
      alert("反馈提交成功！感谢您的意见。");
      closeFeedback(); // 使用统一的关闭方法
    } else {
      throw new Error(response.data.msg || "提交反馈失败");
    }
  } catch (error) {
    console.error("提交反馈出错:", error);
    console.error("错误详情:", error.response?.data);
    alert(`提交反馈失败: ${error.message}`);
  }
};
</script>

<style scoped>
.footer-section {
  position: absolute;
  z-index: 1;
  width: 100%;
  height: 144px;
  mix-blend-mode: normal;
}

.footer-background {
  position: absolute;
  z-index: 0;
  left: 0px;
  top: 0px;
  width: 100%;
  height: 144px;
  background-blend-mode: normal;
  mix-blend-mode: normal;
  background: rgba(13, 14, 17, 1);
}

.footer-link {
  position: absolute;
  display: flex;
  flex-direction: column;
  z-index: 1;
  justify-content: start;
  height: 16px;
  mix-blend-mode: normal;
  color: rgba(255, 255, 255, 1);
  letter-spacing: -0.3px;
  font-size: 12px;
  line-height: 16px;
  font-weight: 700;
  opacity: 1;
  font-family: "Montserrat-Bold";
  white-space: nowrap;
}

.about-link {
  left: 10%;
  top: calc(50% - 16px / 2 + 24px);
}

.download-link {
  left: 25%;
  top: calc(50% - 16px / 2 + 24px);
  z-index: 2;
}

.help-link {
  left: 40%;
  top: calc(50% - 16px / 2 + 24px);
  z-index: 3;
}

.link-text {
  display: inline;
  margin: 0px;
  width: 100%;
  text-align: center;
}

.link-text span {
  text-decoration-line: none;
}

.copyright-text {
  position: absolute;
  display: flex;
  flex-direction: column;
  z-index: 4;
  justify-content: start;
  right: 10%;
  top: calc(50% - 20px / 2 + 22px);
  height: 20px;
  mix-blend-mode: normal;
  color: rgba(93, 108, 118, 1);
  letter-spacing: 0.3199999928474426px;
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  opacity: 1;
  font-family: "Roboto-Regular";
  white-space: nowrap;
}

.copyright-content {
  display: inline;
  margin: 0px;
  width: 100%;
  text-align: right;
}

.copyright-content span {
  text-decoration-line: none;
}

.footer-link {
  cursor: pointer;
}

/* 反馈表单样式 */
.feedback-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  backdrop-filter: blur(3px);
}

.feedback-section {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 90%;
  max-width: 500px;
  background: rgba(30, 35, 40, 0.95);
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  z-index: 1000;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translate(-50%, -60%); }
  to { opacity: 1; transform: translate(-50%, -50%); }
}

.feedback-section h3 {
  color: #fff;
  margin-bottom: 1.5rem;
  text-align: center;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  position: relative;
  padding-bottom: 0.5rem;
}

.feedback-section h3::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #007bff, #00d4ff);
  border-radius: 3px;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #a0aec0;
  font-size: 0.9rem;
  font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  background-color: rgba(15, 20, 25, 0.7);
  color: #fff;
  font-size: 0.95rem;
  box-sizing: border-box;
  transition: all 0.3s ease;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
}

.form-group textarea {
  resize: vertical;
  min-height: 120px;
  line-height: 1.5;
}

.char-count {
  display: block;
  text-align: right;
  font-size: 0.75rem;
  color: #718096;
  margin-top: 0.25rem;
}

.submit-btn {
  width: 100%;
  padding: 0.875rem;
  background: linear-gradient(135deg, #007bff, #00b4ff);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  transition: all 0.3s ease;
  margin-top: 1rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.submit-btn:hover {
  background: linear-gradient(135deg, #0069d9, #0095ff);
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.submit-btn:active {
  transform: translateY(0);
}

.close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 30px;
  height: 30px;
  background: transparent;
  border: none;
  color: #a0aec0;
  font-size: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.close-btn:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
  transform: rotate(90deg);
}

@media (max-width: 576px) {
  .feedback-section {
    width: 95%;
    padding: 1.5rem;
  }
  
  .feedback-section h3 {
    font-size: 1.25rem;
  }
}
</style>
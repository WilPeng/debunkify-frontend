<template>
  <div class="login-container">
    <div class="email-input-container">
      <input v-model="username" class="input-background" />
      <!-- 绑定 username -->
      <div class="email-label">
        <div class="label-text">
          <span class="label">用户名 </span>
          <span class="required">*</span>
        </div>
      </div>
    </div>
    <div class="password-input-container">
      <input
        v-model="password"
        :type="passwordFieldType"
        class="input-background"
      />
      <!-- 绑定 password -->
      <div class="password-label">
        <div class="label-text mima">
          <span class="label">密码 </span>
          <span class="required">*</span>
        </div>
      </div>
      <div
        class="iconfont password-toggle-icon"
        :class="passwordToggleIcon"
        @click="togglePasswordVisibility"
      ></div>
    </div>
    <div class="forgot-password-link">
      <div class="link-text">
        <span class="text">忘记密码?</span>
      </div>
    </div>
    <div class="login-button-container" @click="goToProfile">
      <div class="button-background"></div>
      <div class="button-text">
        <div class="text"><span class="label">登录</span></div>
      </div>
    </div>
    <div class="login-title">
      <div class="title-text"><span class="text">登录</span></div>
    </div>
    <div class="signup-link">
      <div class="link-text">
        <span class="text">没有账号? </span>
        <!-- 点击调用父组件的 checkLogin 方法 -->
        <span class="highlight" @click="checkLogin(1)">前往注册</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject, defineProps } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

// 定义接收的 props
const props = defineProps({
  checkLogin: {
    type: Function,
    required: true,
  },
});

// --- 输入框数据 ---
const username = ref("");
const password = ref("");
const passwordVisible = ref(false); // 控制密码是否可见

// --- 计算属性 ---
// 动态返回 input 的 type（password/text）
const passwordFieldType = computed(() => {
  return passwordVisible.value ? "text" : "password";
});

// 动态切换密码显示/隐藏的图标
const passwordToggleIcon = computed(() => {
  return passwordVisible.value
    ? "icon-yanjing_xianshi_o" // 睁眼图标（明文）
    : "icon-yanjing_yincang_o"; // 闭眼图标（密文）
});

// --- 方法 ---
// 切换密码可见性
const togglePasswordVisibility = () => {
  passwordVisible.value = !passwordVisible.value;
};

// --- 登录逻辑 ---
const { login } = inject("auth");
const router = useRouter();

const goToProfile = async () => {
  if (!username.value || !password.value) {
    alert("用户名和密码不能为空");
    return;
  }

  try {
    const response = await axios.post("http://47.108.183.86/home/login", {
      username: username.value,
      password: password.value,
      userType: 1,
    });

    if (response.data.code === 1) {
      const token = response.data.data;
      login(token); // 调用全局登录方法
      router.push("/profile");
    } else {
      alert("登录失败: " + (response.data.msg || "账号或密码错误"));
    }
  } catch (error) {
    console.error("登录请求失败:", error);
    alert(`登录失败: ${error.response?.data?.msg || error.message}`);
  }
};

// --- 注册页面跳转 ---
const goToRegister = () => {
  // 调用父组件的 checkLogin 方法
  props.checkLogin();
};
</script>

<style scoped>
@font-face {
  font-family: "iconfont"; /* Project id 4849634 */
  src: url("//at.alicdn.com/t/c/font_4849634_wa2t9ov25w.woff2?t=1741319160588")
      format("woff2"),
    url("//at.alicdn.com/t/c/font_4849634_wa2t9ov25w.woff?t=1741319160588")
      format("woff"),
    url("//at.alicdn.com/t/c/font_4849634_wa2t9ov25w.ttf?t=1741319160588")
      format("truetype");
}

.login-container .iconfont {
  font-family: "iconfont" !important;
  font-size: 25px;
  font-style: normal;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  width: 100%;
  height: 100%;
}

.login-container .icon-yanjing_xianshi_o:before {
  content: "\ebcc";
}

.login-container .icon-yanjing_yincang_o:before {
  content: "\ebcd";
}

/* 样式部分可以根据新的类名进行调整 */
.login-container {
  position: relative;
  z-index: 2;
  height: 411px;
  mix-blend-mode: normal;
  background: rgba(33, 37, 43, 1);
  overflow: hidden;
}

.login-container .email-input-container,
.login-container .password-input-container {
  position: absolute;
  z-index: 1;
  left: 21px;
  width: 335px;
  height: 75px;
  mix-blend-mode: normal;
}

.login-container .email-input-container {
  top: 94px;
}

.login-container .password-input-container {
  top: 189px;
}

.login-container .input-background {
  position: absolute;
  z-index: 0;
  left: 0%;
  top: 33.33333333333333%;
  width: 100%;
  height: 50px;
  border-radius: 2px;
  mix-blend-mode: normal;
  box-sizing: border-box;
  opacity: 1;
  background: transparent;
  font-size: 24px;
  border: 1px solid rgba(94, 101, 111, 1);
  outline: none;
  padding: 10px; /* 根据需要调整内边距 */
  color: rgba(156, 165, 180, 1);
  font-family: "SourceHanSansCN-Regular";
}

.login-container .input-background::after {
  display: block;
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  z-index: 999;
  pointer-events: none;
  border-radius: 2px;
  border: 1px solid rgba(94, 101, 111, 1);
}

.login-container .email-label,
.login-container .password-label {
  position: absolute;
  display: flex;
  flex-direction: column;
  z-index: 1;
  justify-content: start;
  left: 0%;
  top: calc(50% - 15px / 2 - 30px);
  height: 15px;
  mix-blend-mode: normal;
  color: rgba(156, 165, 180, 1);
  font-size: 13px;
  line-height: 15px;
  font-weight: 400;
  opacity: 1;
  font-family: "SourceHanSansCN-Regular";
  letter-spacing: 0px;
  white-space: nowrap;
}

.login-container .email-label {
  right: 86.86567164179104%;
}

.login-container .password-label {
  right: 79.40298507462687%;
}

.login-container .password-toggle-icon {
  position: absolute;
  z-index: 2;
  border: unset !important;
  box-shadow: unset;
  width: auto;
  height: auto;
  mix-blend-mode: normal;
  right: 4.477611940298507%;
  bottom: 24%;
  color: white;
  font-size: 25px;
  top: 39px;
  left: 295px;
}

.login-container .forgot-password-link {
  position: absolute;
  display: flex;
  flex-direction: column;
  z-index: 2;
  justify-content: start;
  left: 209px;
  top: 284px;
  height: 20px;
  mix-blend-mode: normal;
  color: rgba(156, 165, 180, 1);
  font-size: 13px;
  line-height: 20px;
  font-weight: 700;
  text-decoration: underline;
  opacity: 1;
  font-family: "SourceHanSansCN-Bold";
  letter-spacing: 0px;
  white-space: nowrap;
  cursor: pointer;
}

.login-container .login-button-container {
  position: absolute;
  z-index: 4;
  left: 21px;
  top: 344px;
  width: 335px;
  height: 50px;
  mix-blend-mode: normal;
  cursor: pointer;
}

.login-container .button-background {
  position: absolute;
  z-index: 0;
  left: 0%;
  top: 0%;
  width: auto;
  height: auto;
  border-radius: 2px;
  mix-blend-mode: normal;
  background: rgba(0, 113, 223, 1);
  right: 0%;
  bottom: 0%;
}

.login-container .button-text {
  position: absolute;
  display: flex;
  flex-direction: column;
  z-index: 1;
  justify-content: start;
  left: 43.582089552238806%;
  top: calc(50% - 20px / 2 + 0px);
  height: 20px;
  mix-blend-mode: normal;
  color: rgba(255, 255, 255, 1);
  font-size: 16px;
  line-height: 20px;
  font-weight: 700;
  opacity: 1;
  font-family: "SourceHanSansCN-Bold";
  letter-spacing: 0px;
  white-space: nowrap;
  right: 42.09188432835821%;
}

.login-container .login-title {
  position: absolute;
  display: flex;
  flex-direction: column;
  z-index: 4;
  justify-content: start;
  left: 21px;
  top: 29px;
  height: 25px;
  mix-blend-mode: normal;
  color: rgba(255, 255, 255, 1);
  font-size: 23px;
  line-height: 25px;
  font-weight: 700;
  opacity: 1;
  font-family: "SourceHanSansCN-Bold";
  letter-spacing: 0px;
  white-space: nowrap;
}

.login-container .signup-link {
  position: absolute;
  display: flex;
  flex-direction: column;
  z-index: 5;
  justify-content: start;
  left: 151px;
  top: 29px;
  height: 25px;
  mix-blend-mode: normal;
  color: rgba(156, 165, 180, 1);
  font-size: 13px;
  line-height: 25px;
  font-weight: 400;
  opacity: 1;
  font-family: "SourceHanSansCN-Regular";
  letter-spacing: 0px;
  white-space: nowrap;
}

.login-container .signup-link .highlight {
  font-family: "SourceHanSansCN-Bold";
  font-weight: 700;
  text-decoration-line: underline;
  color: rgba(3, 168, 124, 1);
  cursor: pointer;
}

.login-container .required {
  color: rgba(255, 122, 89, 1);
}

.login-container ::-webkit-scrollbar {
  display: none;
}

.link-text {
  position: relative;
  left: 88px;
}
.mima {
  position: relative;
  left: -16px;
}
</style>

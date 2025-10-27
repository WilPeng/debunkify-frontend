<template>
  <div class="pricing-page">
    <!-- 引入页脚组件 -->
    <Footer />
    <div class="main-content">
      <div class="content-background"></div>

      <!-- 添加Lottie动画容器 -->
      <div
        class="lottie-container"
        ref="lottieContainer"
        :style="{
          right: isLogin === 0 ? '200px' : 'auto',
          left: isLogin === 1 ? '200px' : 'auto',
        }"
      ></div>

      <div class="login-container">
        <div class="premium-plan">
          <transition name="slide-fade" mode="out-in">
            <Login v-if="isLogin === 0" key="login" :checkLogin="checkLogin" />
          </transition>
        </div>

        <div class="basic-plan">
          <transition name="slide-fade" mode="out-in">
            <Register
              v-if="isLogin === 1"
              key="register"
              :checkLogin="checkLogin"
            />
          </transition>
        </div>
      </div>

      <div class="plan-intro">
        <div class="intro-title">
          <div class="title-content">
            <span
              @mouseenter="onTitleHover('login')"
              @mouseleave="onTitleLeave('login')"
              @click="checkLogin(0)"
              :style="{ color: isLoginHover ? 'rgb(0, 113, 223)' : 'inherit' }"
            >
              登录
            </span>
            |
            <span
              @mouseenter="onTitleHover('register')"
              @mouseleave="onTitleLeave('register')"
              @click="checkLogin(1)"
              :style="{
                color: isRegisterHover ? 'rgb(3, 168, 124)' : 'inherit',
              }"
            >
              注册
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import Login from "../components/Login.vue";
import Register from "../components/Register.vue";
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import lottie from "lottie-web";

const isLoginHover = ref(false);
const isRegisterHover = ref(false);
const isLogin = ref(0);
const lottieContainer = ref(null);
let anim = null;

const onTitleHover = (type) => {
  if (type === "login") {
    isLoginHover.value = true;
  } else if (type === "register") {
    isRegisterHover.value = true;
  }
};

const onTitleLeave = (type) => {
  if (type === "login") {
    isLoginHover.value = false;
  } else if (type === "register") {
    isRegisterHover.value = false;
  }
};

const checkLogin = (l) => {
  isLogin.value = l === 2 ? 1 - isLogin.value : l;
};

// 初始化Lottie动画
const initLottieAnimation = async () => {
  try {
    const animationFileName = isLogin.value === 0 ? "login" : "register";
    const animationData = await import(
      `../../public/lottie/${animationFileName}.json`
    );
    if (anim) {
      anim.destroy();
    }
    anim = lottie.loadAnimation({
      container: lottieContainer.value,
      renderer: "svg",
      loop: true,
      autoplay: true,
      animationData: animationData.default,
    });
    anim.setSpeed(1);
  } catch (error) {
    console.error("Error loading Lottie animation:", error);
  }
};

// 组件挂载时初始化动画
onMounted(() => {
  initLottieAnimation();
});

// 监听isLogin的变化，更新动画
watch(isLogin, () => {
  initLottieAnimation();
});

// 组件卸载前销毁动画
onBeforeUnmount(() => {
  if (anim) {
    anim.destroy();
  }
});
</script>

<style scoped>
.pricing-page {
  position: relative;
  z-index: 2;
  min-height: 905px;
  mix-blend-mode: normal;
  background: rgba(255, 255, 255, 1);
  overflow: hidden;
}

/* Lottie动画容器样式 */
.lottie-container {
  position: absolute;
  width: 100%;
  height: 100%;
  max-width: 800px;
  max-height: 600px;
  z-index: 1;
  pointer-events: none; /* 确保不会阻挡点击事件 */
  opacity: 0.6; /* 适当透明度 */
}

.main-content {
  position: absolute;
  z-index: 2;
  left: 0px;
  top: 0px;
  width: 100%;
  height: 760px;
  mix-blend-mode: normal;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.content-background {
  position: absolute;
  z-index: 0;
  left: 0px;
  top: 0px;
  width: auto;
  height: auto;
  background-image: linear-gradient(
    180deg,
    rgba(245, 249, 251, 1) 0%,
    rgba(205, 215, 220, 1) 100%
  );
  background-blend-mode: normal;
  mix-blend-mode: normal;
  right: 0px;
  bottom: 0px;
}

.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 150px;
  z-index: 3; /* 确保在动画层之上 */
}

.premium-plan {
  width: 380px;
  height: 404px;
  mix-blend-mode: normal;
}

.basic-plan {
  width: 380px;
  height: 404px;
  mix-blend-mode: normal;
}

.plan-intro {
  position: absolute;
  z-index: 4;
  top: 100px;
  width: 80%;
  min-width: 300px;
  height: 108px;
  mix-blend-mode: normal;
  text-align: center;
}

.intro-title {
  color: rgba(18, 19, 23, 1);
  letter-spacing: -0.24px;
  font-size: 28px;
  line-height: 36px;
  font-weight: 700;
  opacity: 1;
  font-family: "Montserrat-Bold";
  white-space: pre-wrap;
}

.title-content span {
  cursor: pointer;
}

/* 过渡动画效果 */
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 860px) {
  .login-container {
    flex-direction: column;
    gap: 50px;
  }

  .plan-intro {
    top: 50px;
  }

  .lottie-container {
    max-width: 100%;
    max-height: 400px;
  }
}

@media (max-width: 480px) {
  .lottie-container {
    max-height: 300px;
  }
}

::-webkit-scrollbar {
  display: none;
}
</style>

<template>
  <div class="streaming-platform-page">
    <div class="main-content">
      <div class="hero-image">
        <div class="lottie-animation" ref="lottieContainer"></div>
      </div>
      <div class="content-section">
        <div class="main-heading">
          <div class="heading-text">
            <span class="heading-span">Debunkify</span>
          </div>
        </div>
        <div class="description-text">
          <div class="description-content">
            <span class="description-span">在信息泛滥的时代，</span>
            <span class="highlighted-text">虚假新闻</span>
            <span class="description-span">
              肆意传播，误导大众。我们依托AI智能检测技术，为您提供
            </span>
            <span class="highlighted-text">快速、准确、可靠</span>
            <span class="description-span">
              的新闻真伪鉴别服务。一键操作，即刻验真。</span
            >
          </div>
        </div>
        <div class="action-buttons">
          <div class="primary-button-wrapper">
            <button class="primary-button" @click="goToNewsVerify()">
              Get Started
            </button>
          </div>
          <div class="secondary-button-wrapper" @click="goToCaseLiberary()">
            <button class="secondary-button">Learn More</button>
          </div>
        </div>

        <div class="artist-grid-container">
          <div
            class="nav-arrow left-arrow"
            @click="handlePrevPage"
            :class="{ disabled: currentPage === 1 }"
          >
            &lt;
          </div>
          <div class="artist-grid">
            <NewsBlock
              v-for="(record, index) in detectionRecords"
              :key="index"
              :record="record"
              :newsWidth="'190.67px'"
              :newsHeight="'237px'"
            />
          </div>

          <div
            class="nav-arrow right-arrow"
            @click="handleNextPage"
            :class="{ disabled: isLastPage }"
          >
            &gt;
          </div>
        </div>
      </div>
    </div>

    <div class="howToWork" v-if="isLoggedIn"><HowToWork /></div>
    <div class="echarts" v-if="isLoggedIn"><ECharts /></div>
    <div class="login" v-if="!isLoggedIn"><Login ref="loginRef" /></div>
    <div class="about"><About /></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed, inject, watch } from "vue";
import lottie from "lottie-web";
import axios from "axios";
import { useRouter } from "vue-router";
import NewsBlock from "../components/NewsBlock.vue";
import HowToWork from "../components/HowToWork.vue";
import Login from "./Login.vue";
import About from "./About.vue";
import ECharts from "./ECharts.vue";

const auth = inject("auth");
const isLoggedIn = computed(() => auth?.isLoggedIn?.value ?? false);
const router = useRouter();
const lottieContainer = ref(null);
const detectionRecords = ref([]);
const currentPage = ref(1);
const totalRecords = ref(0);
const pageSize = 6;
let anim = null;
const loginRef = ref(null);

// Watch for login state changes
watch(isLoggedIn, (newVal) => {
  if (newVal) {
    fetchDetectionRecords(currentPage.value, pageSize);
  }
});

const isLastPage = computed(() => {
  return (
    detectionRecords.value.length < pageSize ||
    currentPage.value * pageSize >= totalRecords.value
  );
});

const goToNewsVerify = function () {
  if (!isLoggedIn.value) {
    loginRef.value?.$el?.scrollIntoView({ behavior: "smooth" });
  } else {
    router.push("/news-verify");
  }
};

const goToCaseLiberary = function () {
  if (!isLoggedIn.value) {
    loginRef.value?.$el?.scrollIntoView({ behavior: "smooth" });
  } else {
    router.push("/case-liberary");
  }
};

const fetchDetectionRecords = async (pageNum, size, retryCount = 3) => {
  if (!isLoggedIn.value) return;
  
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      auth.logout();
      return;
    }

    const response = await axios.get(
      "http://47.108.183.86/home/detection/records",
      {
        params: { pageNum, pageSize: size },
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.data?.code === 1) {
      detectionRecords.value = response.data.data?.list || [];
      totalRecords.value = response.data.data?.total || 0;
    } else {
      throw new Error(response.data?.msg || "API 返回格式异常");
    }
  } catch (err) {
    console.error("请求失败:", err);

    if (retryCount > 0) {
      return fetchDetectionRecords(pageNum, size, retryCount - 1);
    }

    detectionRecords.value = [];
    throw err;
  }
};

const handlePrevPage = async () => {
  if (currentPage.value > 1) {
    currentPage.value--;
    await fetchDetectionRecords(currentPage.value, pageSize);
  }
};

const handleNextPage = async () => {
  if (!isLastPage.value) {
    currentPage.value++;
    await fetchDetectionRecords(currentPage.value, pageSize);
  }
};

const initLottieAnimation = async () => {
  try {
    const animationData = await import("../../public/lottie/run.json");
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

onMounted(() => {
  initLottieAnimation();
  if (isLoggedIn.value) {
    fetchDetectionRecords(currentPage.value, pageSize);
  }
});

onBeforeUnmount(() => {
  if (anim) {
    anim.destroy();
  }
});
</script>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Montserrat:wght@700&display=swap");
/* Your existing styles remain unchanged */
.streaming-platform-page {
  position: relative;
  background-color: rgb(245, 249, 251);
  overflow: hidden;
  width: 100%;
  min-width: 1200px;
}

.page-background {
  position: absolute;
  top: 1030px;
  left: 0;
  right: 0;
  height: calc(100% - 1030px);
  background-color: rgb(245, 249, 251);
  transform: rotateX(180deg);
}

.main-content {
  position: relative;
  left: 50%;
  transform: translateX(-50%);
  width: 1440px;
  height: 930px;
  padding-bottom: 60px;
}

.hero-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 1030px;
  overflow: hidden;
  background-color: rgb(245, 249, 251);
}

.lottie-animation {
  position: absolute;
  top: -100px;
  left: 190px;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.content-section {
  position: relative;
  left: 7.5%;
  top: 214px;
  width: 736px;
  font-family: "Montserrat", sans-serif;
  z-index: 2;
}

.main-heading {
  width: 720px;
  color: #121317;
  font-size: 64px;
  line-height: 72px;
  font-weight: 700;
  font-family: "Montserrat", sans-serif;
  margin-bottom: 24px;
}

.description-text {
  width: 736px;
  color: #5d6c76;
  font-size: 16px;
  line-height: 24px;
  font-weight: 300;
  opacity: 0.8;
  margin-bottom: 40px;
}

.highlighted-text {
  font-weight: 700;
  color: #0149ff;
}

.action-buttons {
  width: 394px;
  height: 40px;
  display: flex;
  gap: 12px;
}

.primary-button-wrapper,
.secondary-button-wrapper {
  width: 191px;
  height: 40px;
  font-weight: 700;
  font-family: "Montserrat", sans-serif;
}

.primary-button,
.secondary-button {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  outline: none;
  font-family: "Montserrat", sans-serif;
}

.primary-button {
  background-color: #0149ff;
  color: white;
}

.primary-button:hover {
  background-color: #003acc;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(1, 73, 255, 0.2);
}

.secondary-button {
  border: 1px solid #0149ff;
  color: #0149ff;
  background-color: transparent;
}

.secondary-button:hover {
  background-color: rgba(1, 73, 255, 0.1);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(1, 73, 255, 0.1);
}

.artist-grid {
  position: relative;
  top: -380px;
  left: 7.5%;
  width: 85%;
  max-width: 1224px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-bottom: 60px;
  z-index: 2;
}

::-webkit-scrollbar {
  display: none;
}

.artist-grid-container {
  position: absolute;
  top: 810px;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  margin: 0 auto;
}

.artist-grid {
  position: relative;
  top: -380px;
  left: 0;
  width: calc(100% - 80px);
  max-width: 1224px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin: 0 auto;
  z-index: 2;
}

.nav-arrow {
  position: absolute;
  top: -100%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: bold;
  color: #000000;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  z-index: 3;
  user-select: none;
}

.nav-arrow:hover {
  background-color: #000000;
  color: white;
  transform: translateY(-50%) scale(1.1);
}

.nav-arrow.disabled {
  opacity: 0.3;
  cursor: not-allowed;
  background-color: rgba(255, 255, 255, 0.5);
}

.nav-arrow.disabled:hover {
  background-color: rgba(255, 255, 255, 0.5);
  color: #0149ff;
  transform: translateY(-50%);
}

.left-arrow {
  left: -10px;
}

.right-arrow {
  right: -580px;
}

.echarts {
  position: relative;
  height: 850px;
  top: 0;
  left: 0;
}

.howToWork {
  position: relative;
  top: 0;
  left: 0;
}

.login {
  position: relative;
  top: 0;
  left: 0;
  transition: all 0.3s ease;
}

.about {
  position: relative;
  top: -145px;
  left: 0;
  z-index: 99;
}
</style>
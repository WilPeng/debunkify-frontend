<template>
  <div
    class="hot-search-container"
    :style="{ height: isHotSearchVisible ? '100vh' : '0px' }"
  >
    <!-- 替换为 el-button -->
    <el-button
      type="primary"
      @mousedown="startDrag"
      @mouseup="endDrag"
      :style="{
        top: buttonTop + 'px',
        left: 0,
        position: 'fixed',
        zIndex: 10,
      }"
      @click="toggleHotSearch"
    >
      {{ isHotSearchVisible ? "收起热榜" : "展开热榜"
      }}<el-icon class="el-icon--right"><ArrowRight /></el-icon>
    </el-button>
    <!-- 半透明遮罩层 -->
    <transition name="overlay-fade">
      <div
        v-if="isHotSearchVisible"
        class="overlay"
        @click="toggleHotSearch"
        :style="{ display: isHotSearchVisible ? 'block' : 'none' }"
      ></div>
    </transition>
    <!-- 热榜组件 -->
    <transition name="hot-search-slide">
      <div
        v-if="isHotSearchVisible"
        class="hot-search-content"
        :style="{
          display: isHotSearchVisible ? 'block' : 'none',
          height: isHotSearchVisible ? '100vh' : '0px',
          width: '30%',
        }"
      >
        <el-skeleton :loading="!hotSearchData.output?.length" animated>
          <template #template>
            <div class="loading-container">
              <el-icon class="is-loading"><Loading /></el-icon>
              <span>正在加载热搜数据...</span>
            </div>
          </template>

          <template #default>
            <div class="carousel-wrapper">
              <el-carousel
                :autoplay="false"
                arrow="always"
                trigger="click"
                :height="carouselHeight"
                @change="handleSlideChange"
                :before-change="beforeChange"
              >
                <!-- 遍历处理后的数据 -->
                <el-carousel-item
                  v-for="(item, index) in filteredHotSearchData"
                  :key="index"
                >
                  <!-- 假设正确的组件路径为 ../components/HotSearchItem.vue -->
                  <HotSearchItem
                    :hot-search-data="item"
                    @content-loaded="updateCarouselHeight"
                  />
                </el-carousel-item>
              </el-carousel>
            </div>
          </template>
        </el-skeleton>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, computed } from "vue";
import { debounce } from "lodash-es";
import { CozeAPI } from "@coze/api";
import { Loading, ArrowRight } from "@element-plus/icons-vue";
import HotSearchItem from "../components/HotSearch.vue";

const hotSearchData = ref({ output: [] });
const currentIndex = ref(0);
const carouselHeight = ref("100vh");
const prevIndex = ref(0);
const isHotSearchVisible = ref(false);
const isDragging = ref(false);
const initialY = ref(0);
const buttonTop = ref(0);

// 过滤出下标为0 1 3 6的数据
const filteredHotSearchData = computed(() => {
  const output = hotSearchData.value.output;
  return [output[0], output[1], output[3], output[6]].filter((item) => item);
});

const handleSlideChange = (index) => {
  currentIndex.value = index;
};

const updateCarouselHeight = debounce(() => {
  nextTick(() => {
    const activeItem = document.querySelector(".el-carousel__item.is-active");
    if (activeItem) {
      const content = activeItem.querySelector(".hot-search-content"); // 修改为查找 .hot-search-content
      if (content) {
        carouselHeight.value = `${content.clientHeight}px`;
      }
    }
  });
}, 200);

const beforeChange = (prev, next) => {
  prevIndex.value = prev;
};

// 切换热榜可见状态
const toggleHotSearch = () => {
  isHotSearchVisible.value = !isHotSearchVisible.value;
  console.log("isHotSearchVisible:", isHotSearchVisible.value); // 添加调试信息
  // 在切换状态时更新高度
  if (isHotSearchVisible.value) {
    nextTick(updateCarouselHeight);
  }
};

// 开始拖拽
const startDrag = (event) => {
  isDragging.value = true;
  initialY.value = event.clientY - buttonTop.value;
  // 防止拖拽时选中文字
  event.preventDefault();
  window.addEventListener("mousemove", drag);
};

// 结束拖拽
const endDrag = () => {
  isDragging.value = false;
  window.removeEventListener("mousemove", drag);
};

// 拖拽过程
const drag = (event) => {
  if (isDragging.value) {
    const newTop = event.clientY - initialY.value;
    const minTop = 0;
    const maxTop = window.innerHeight - 30;
    buttonTop.value = Math.min(Math.max(newTop, minTop), maxTop);
  }
};

async function getHotSearchData() {
  const apiClient = new CozeAPI({
    token:
      "pat_lAbCjqfnZB8Lnje5Uz1B4pP4cKoDXuhByOSzaN3QzLm8O4Nmlm1c6wLKuXmZLJpS",
    baseURL: "https://api.coze.cn",
    allowPersonalAccessTokenInBrowser: true,
  });

  try {
    const stream = await apiClient.workflows.runs.stream({
      workflow_id: "7483086682268745778",
      parameters: {},
    });

    for await (const chunk of stream) {
      if (chunk.event === "Message" && chunk.data?.content) {
        try {
          const data = JSON.parse(chunk.data.content);
          hotSearchData.value = data;
          nextTick(updateCarouselHeight);
        } catch (e) {
          console.error("JSON解析失败:", e);
        }
      }
    }
  } catch (error) {
    console.error("API请求失败:", error);
  }
}

onMounted(() => {
  getHotSearchData();
  window.addEventListener("resize", updateCarouselHeight);
  // 初始位置在页面左侧，距离顶部20%可视窗口高度
  buttonTop.value = window.innerHeight * 0.2;
});
</script>

<style scoped>
.hot-search-container {
  position: relative;
  transition: height 0.3s ease;
  overflow: hidden; /* 防止内容溢出 */
  z-index: 999;
  border-radius: 5px;
  background-color: #fff; /* 背景为白色 */
  color: #000; /* 文字为黑色 */
}

.el-button {
  position: fixed;
  left: 0;
  z-index: 10;
  background-color: #fff; /* 按钮背景为白色 */
  color: #000; /* 按钮文字为黑色 */
  border-color: #000; /* 按钮边框为黑色 */
}

.el-button:hover {
  background-color: #f0f0f0; /* 按钮悬停背景为浅灰色 */
}

.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.5); /* 遮罩层半透明白色 */
  z-index: 9;
}

.hot-search-content {
  position: fixed;
  left: 0;
  top: 0;
  background-color: #fff; /* 热榜内容背景为白色 */
  z-index: 10;
  overflow-y: auto;
  transition: height 0.3s ease;
  color: #000; /* 热榜内容文字为黑色 */
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  color: #000; /* 加载提示文字为黑色 */
  gap: 15px;
}

.loading-container :deep(.el-icon) {
  font-size: 32px;
  color: #000; /* 加载图标为黑色 */
}

.carousel-wrapper {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: var(--el-box-shadow-light);
  background-color: #fff; /* 轮播图背景为白色 */
}

:deep(.el-carousel),
:deep(.el-carousel__container),
:deep(.el-carousel__item) {
  transition: height 0.3s ease;
  background-color: #fff; /* 轮播图容器背景为白色 */
  color: #000; /* 轮播图文字为黑色 */
}

:deep(.el-carousel__arrow) {
  width: 30px;
  height: 30px;
  background: rgba(255, 255, 255, 0.6);
  box-shadow: var(--el-box-shadow-light);
  color: #000; /* 轮播图箭头文字为黑色 */
}

:deep(.el-carousel__arrow:hover) {
  background: rgba(255, 255, 255, 0.8);
}

:deep(.el-carousel__indicator button) {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: rgb(245, 249, 251);
}

:deep(.el-carousel__indicator.is-active button) {
  background-color: rgb(245, 249, 251);
}

.hot-search-item-wrapper {
  display: flex;
  gap: 10px;
}

.hot-search-item-wrapper > * {
  flex-basis: calc(50% - 5px);
  max-width: calc(50% - 5px);
}

/* 优化左右切换动画 */
:deep(.el-carousel__item) {
  transition: transform 0.3s ease-in-out;
}

:deep(.el-carousel__item.is-active) {
  transform: translateX(0);
}

:deep(.el-carousel__item.is-leaving) {
  transform: translateX(-100%);
}

:deep(.el-carousel__item.is-entering) {
  transform: translateX(100%);
}

:deep(.el-carousel__item.is-entering.is-active) {
  transform: translateX(0);
}

/* 遮罩层淡入淡出动画 */
.overlay-fade-enter-active,
.overlay-fade-leave-active {
  transition: opacity 0.3s;
}
.overlay-fade-enter,
.overlay-fade-leave-to {
  opacity: 0;
}

/* 热榜组件滑动动画 */
.hot-search-slide-enter-active {
  animation: slide-in 0.3s ease;
}
.hot-search-slide-leave-active {
  animation: slide-out 0.3s ease;
}
@keyframes slide-in {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(0);
  }
}
@keyframes slide-out {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-100%);
  }
}
</style>
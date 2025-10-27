<template>
  <div>
    <!-- Lottie 动画容器 -->
    <div v-if="showLoader" class="lottie-loader" :class="{ fadeOut: isFading }">
      <div ref="lottieContainer" class="lottie-container"></div>
    </div>
    <div v-else>
      <!-- 页面内容 -->
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import lottie from "lottie-web";
import animationData from "../../public/lottie/in.json"; // 直接导入JSON数据

const showLoader = ref(true);
const isFading = ref(false);
const animation = ref(null);
const lottieContainer = ref(null);

onMounted(() => {
  // ✅ 关键修改：使用 animationData 替代 path
  animation.value = lottie.loadAnimation({
    container: lottieContainer.value,
    renderer: "svg",
    loop: false,
    autoplay: true,
    animationData: animationData, // 直接传入JSON对象
  });

  animation.value.addEventListener("complete", onAnimationComplete);
});

// 动画完成后的回调函数
const onAnimationComplete = () => {
  // 触发淡出效果
  isFading.value = true;

  // 延迟隐藏 Lottie 动画容器
  setTimeout(() => {
    showLoader.value = false;
  }, 1000); // 延迟 1 秒（与 CSS 过渡时长一致）
};

// 组件卸载前销毁动画实例
onBeforeUnmount(() => {
  if (animation.value) {
    animation.value.destroy();
  }
});
</script>

<style scoped>
.lottie-loader {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgb(245, 249, 251); /* 背景色 */
  z-index: 1000; /* 确保在最上层 */
  opacity: 1; /* 初始透明度 */
  transition: opacity 1s ease-in-out; /* 添加透明度过渡效果 */
}

.lottie-loader.fadeOut {
  opacity: 0; /* 淡出效果 */
}

.lottie-container {
  width: 1920px; /* 动画容器大小 */
  height: 1080px;
}
</style>
<template>
  <div
    class="dataAnalysis"
    :style="{ transform: `scale(${scale})`, transformOrigin: 'top left' }"
  >
    <ECharts />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import HotSearch from "./HotSearch.vue";
import ECharts from "./ECharts.vue";

// 定义初始缩放比例为 1
const scale = ref(1);

// 计算缩放比例的函数
const calculateScale = () => {
  const containerWidth = 1920; // 组件的原始宽度
  const windowWidth = window.innerWidth;
  scale.value = windowWidth / containerWidth;
};

onMounted(() => {
  // 初始化时计算缩放比例
  calculateScale();
  // 监听窗口大小变化事件
  window.addEventListener("resize", calculateScale);
});

onUnmounted(() => {
  // 移除窗口大小变化事件监听器
  window.removeEventListener("resize", calculateScale);
});
</script>

<style scoped>
.dataAnalysis {
  position: relative;
  top: 80px;
  left: 0;
  width: 1920px;
  height: 820px;
  overflow: hidden;
}
</style>

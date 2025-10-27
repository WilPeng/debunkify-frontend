<template>
  <div class="echart-container">
    <div class="echart1"><EChart1 /></div>
    <div class="echart2"><EChart2 /></div>
    <div class="echart3"><EChart3 /></div>
  </div>
</template>

<script setup>
import EChart1 from "../components/EChart1.vue";
import EChart2 from "../components/EChart2.vue";
import EChart3 from "../components/EChart3.vue";
</script>

<style scoped>
.echart-container {
  display: grid;
  grid-template-columns: 1fr 0.5fr;
  grid-template-rows: auto auto;
  gap: 20px;
  padding: 20px;
}

.echart1 {
  grid-column: 1 / 2;
  grid-row: 1 / 2;
  height: 400px;
}

.echart2 {
  grid-column: 2 / 3;
  grid-row: 1 / 2;
  height: 400px;
}

.echart3 {
  grid-column: 1 / 3;
  grid-row: 2 / 3;
  height: 300px;
}

/* 小屏幕设备样式调整 */
@media (max-width: 1200px) {
  .echart-container {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto;
  }

  .echart1 {
    grid-column: 1 / 2;
    grid-row: 1 / 2;
  }

  .echart2 {
    grid-column: 1 / 2;
    grid-row: 2 / 3;
  }

  .echart3 {
    grid-column: 1 / 2;
    grid-row: 3 / 4;
  }
}
</style>

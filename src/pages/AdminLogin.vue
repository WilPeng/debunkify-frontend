<template>
  <div class="home">
    <div class="long-content">
      <div class="bigTitle">
        <div class="box"><AdminLogin /></div>
      </div>

      <div class="newsPic">
        <div class="column"><NewsColumn /></div>
        <div class="column" style="margin-top: -320px; left: 350px">
          <NewsColumn />
        </div>
        <div class="column" style="margin-top: -390px; left: 700px">
          <NewsColumn />
        </div>
        <div class="topShadow"></div>
        <div class="bottomShadow"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import AdminLogin from "../components/AdminLogin.vue";
</script>

<style scoped>
.home {
  position: relative;
  top: 80px;
  width: 100vw;
  height: 820px;
  overflow: hidden;
  margin: 0 auto;
}

.long-content {
  display: flex;
  width: 100%;
  height: 100%;
  justify-content: center;
}

.bigTitle {
  width: 90%; /* 修改为百分比 */
  max-width: 1070px; /* 保留最大宽度 */
  height: 100%;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.bigTitle .box {
  width: 80%; /* 修改为百分比 */
  max-width: 377px; /* 保留最大宽度 */
  height: auto; /* 修改为自动高度 */
  border-radius: 15px;
  overflow: hidden;
  position: relative;
}

.newsPic {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}

.column {
  width: 30%; /* 修改为百分比 */
  margin: 10px; /* 调整间距 */
}
</style>

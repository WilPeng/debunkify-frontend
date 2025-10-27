<template>
  <LottieLoader>
    <!-- 页面内容 -->
    <div class="page-content"></div>
  </LottieLoader>
</template>

<script>
import LottieLoader from "./LottieLoader.vue";

export default {
  components: {
    LottieLoader,
  },
};
</script>

  <style scoped>
.page-content {
  text-align: center;
}
</style>
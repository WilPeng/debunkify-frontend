<template>
  <div id="app">
    <Header />
    <router-view></router-view>
  </div>
  <HotSearch />
</template>

<script setup>
import Header from "./components/Header.vue";
import Lottie from "./pages/Lottie.vue";
import HotSearch from "./pages/HotSearch.vue";
import { ref, provide, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";
import Home from "./pages/Home.vue";

const router = useRouter();
const isLoggedIn = ref(false);

// 登录方法：存储 token 并更新状态
const login = (token) => {
  localStorage.setItem("jwtToken", token);
  isLoggedIn.value = true;
};

// 登出方法：清除 token 并跳转
const logout = () => {
  localStorage.removeItem("jwtToken");
  isLoggedIn.value = false;
  router.push("/");
};

// 组件挂载时检查 localStorage 中的 jwtToken
onMounted(() => {
  const token = localStorage.getItem("jwtToken");
  if (token) {
    isLoggedIn.value = true;
  }
});

// 提供全局方法
provide("auth", {
  isLoggedIn,
  login,
  logout,
});
</script>

<style scoped>
.header {
  position: fixed;
  z-index: 10;
}
* {
  padding: 0;
  margin: 0;
  background-color: rgb(245, 249, 251);
}

a {
  text-decoration: none;
  font-family: "Microsoft YaHei";
  color: #333333;
}
</style>
<style>
html {
  background-color: rgb(245, 249, 251);
}
</style>

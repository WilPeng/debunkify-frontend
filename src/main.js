import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';

const app = createApp(App);
app.use(router);
app.use(ElementPlus);
app.mount('#app');

// 修复 Lottie 的 XHR 兼容性问题
const originalXHROpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function () {
  this.responseType = 'text'; // 强制改为 text
  originalXHROpen.apply(this, arguments);
};
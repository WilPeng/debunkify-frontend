import { createRouter, createWebHistory } from 'vue-router';
import Home from '../pages/Home.vue';
import NewsVerify from '../pages/NewsVerify.vue';
import CaseLiberary from '../pages/CaseLiberary.vue';
import DataAnalysis from '../pages/DataAnalysis.vue';
import Forum from '../pages/Forum.vue';
import AdminLogin from '../pages/AdminLogin.vue';
import PostDetails from '../pages/PostDetails.vue';
import AdminPanel from '../pages/AdminPanel.vue';
import Profile from '../pages/Profile.vue';
import VerifyResult from '../pages/VerifyResult.vue';

// 定义路由配置
const routes = [
  {
    path: '/', // 根路径
    name: 'Home', // 路由名称
    component: Home // 对应的组件
  },
  {
    path: '/news-verify', // 新闻审核页面路径
    name: 'NewsVerify', // 路由名称
    component: NewsVerify // 对应的组件
  },
  {
    path: '/case-liberary', // 案例库页面路径
    name: 'CaseLiberary', // 路由名称
    component: CaseLiberary // 对应的组件
  },
  {
    path: '/data-analysis', // 数据分析页面路径
    name: 'DataAnalysis', // 路由名称
    component: DataAnalysis // 对应的组件
  },
  {
    path: '/forum', // 论坛页面路径
    name: 'Forum', // 路由名称
    component: Forum // 对应的组件
  },
  {
    path: '/admin-login', // 管理员登陆页面路径
    name: 'AdminLogin', // 路由名称
    component: AdminLogin // 对应的组件
  },
  {
    path: '/post-details/:postId', // 帖子详细页面路径
    name: 'PostDetails', // 路由名称
    component: PostDetails // 对应的组件
  },
  {
    path: '/profile', // 个人主页页面路径
    name: 'Profile', // 路由名称
    component: Profile // 对应的组件
  },
  {
    path: '/admin-panel', // 管理员界面页面路径
    name: 'AdminPanel', // 路由名称
    component: AdminPanel // 对应的组件
  },
  {
    path: '/verify-result', // 检验结果页面路径
    name: 'VerifyResult', // 路由名称
    component: VerifyResult // 对应的组件
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});



export default router;

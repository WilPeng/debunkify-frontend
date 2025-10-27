# Debunkify - 前端项目

## 项目简介

Debunkify 是一个基于人工智能的虚假新闻检测平台，支持文本、图片、视频等多模态内容真伪检测，并提供用户社区互动、新闻存档、数据分析等功能。

本仓库为 **Debunkify 前端项目**，基于 Vue3 + Vite 构建，采用响应式设计，支持多端访问。

## 技术栈

- **框架**: Vue 3 + Composition API
- **构建工具**: Vite 4
- **路由**: Vue Router
- **状态管理**: Pinia
- **UI 组件库**: Element Plus
- **HTTP 请求**: Axios
- **可视化**: ECharts
- **动画**: Lottie
- **样式预处理**: Less
- **代码规范**: ESLint + Prettier

## 项目结构

```
src/
├── assets/          # 静态资源（图片、样式等）
├── components/      # 公共组件
├── views/           # 页面组件
│   ├── Home.vue     # 首页
│   ├── Detection.vue # 新闻检测页
│   ├── Forum.vue    # 讨论区
│   ├── CaseLib.vue  # 案例库
│   ├── Analysis.vue # 数据分析
│   ├── Profile.vue  # 个人中心
│   └── About.vue    # 关于我们
├── router/          # 路由配置
├── store/           # 状态管理
├── utils/           # 工具函数
├── api/             # 接口封装
├── styles/          # 全局样式
└── main.js          # 入口文件
```

## 安装与运行

### 环境要求

- Node.js >= 16.0.0
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

### 代码检查

```bash
npm run lint
```

## 主要功能模块

- ✅ 用户登录/注册
- ✅ 多模态新闻检测（文本/图片/视频/链接）
- ✅ 检测记录管理与案例库
- ✅ 讨论区发帖、评论、点赞、收藏
- ✅ 数据分析与可视化（词云、类型分布、访问趋势）
- ✅ 个人信息维护与反馈提交
- ✅ 响应式布局，支持移动端

## 接口说明

前端通过 RESTful API 与后端交互，使用 JWT 进行身份认证。所有接口均封装在 `src/api/` 目录下，包括：

- 用户认证（登录/注册）
- 新闻检测提交与记录获取
- 帖子与评论管理
- 数据统计与图表
- 文件上传（图片/视频）

## UI 设计特点

- 采用 Element Plus 组件库，风格统一
- 响应式布局，适配 PC / 平板 / 手机
- 使用 ECharts 实现数据可视化
- Lottie 动画提升交互体验
- 自定义指令实现通用动画效果

## 部署说明

项目可通过以下方式部署：

### 构建静态文件

```bash
npm run build
```

将 `dist` 目录部署至 Nginx 或静态托管服务（如 GitHub Pages、Vercel 等）

### Nginx 配置示例

```nginx
server {
  listen 80;
  server_name your-domain.com;
  root /path/to/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

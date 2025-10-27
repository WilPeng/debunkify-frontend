<template>
  <div class="news-verify-container">
    <!-- 主内容区域 -->
    <div class="main-content">
      <!-- 输入方式选择 -->
      <div class="input-mode-selector">
        <el-radio-group v-model="activeInputType" @change="switchInputType">
          <el-radio-button label="link">链接输入</el-radio-button>
          <el-radio-button label="text">文本输入</el-radio-button>
          <el-radio-button label="image">图片上传</el-radio-button>
          <el-radio-button label="video">视频上传</el-radio-button>
        </el-radio-group>
      </div>

      <!-- 动态内容区域 -->
      <div class="content-area">
        <component
          :is="currentComponent"
          @switch-to-text="() => switchInputType('text')"
          @file-update="handleFileUpdate"
          v-model="currentInputValue"
        />
      </div>

      <!-- 右侧设置区域 -->
      <div class="settings-area">
        <!-- 新闻类型选择 -->
        <div class="setting-group">
          <h3>新闻类型</h3>
          <el-select
            v-model="classData"
            placeholder="请选择新闻类型"
            size="large"
            @change="handleClassChange"
          >
            <el-option
              v-for="item in newsClassData"
              :key="item.name"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </div>

        <!-- 深入判断开关 -->
        <div class="setting-group">
          <h3>联网分析</h3>
          <el-switch
            v-model="isNet"
            inline-prompt
            active-text="启用"
            inactive-text="关闭"
            @change="handleDeepCheckChange"
          />
        </div>

        <!-- 提交按钮 -->
        <div class="submit-area">
          <el-button type="primary" size="large" @click="startVerify">
            开始验证
          </el-button>
        </div>
      </div>
    </div>

    <!-- 新闻类型选择浮层 -->
    <div
      ref="newsTypePopup"
      class="choose"
      :class="{ visible: chooseIsVisible }"
      @transitionend="handleTransitionEnd"
    >
      <el-button class="jump" @click="jump('jump')">跳过</el-button>

      <div class="text">请选择你想要检测的新闻类型</div>

      <div class="classChoose">
        <div
          v-for="(item, index) in newsClassData"
          :key="index"
          class="class"
          @click="jump(index)"
        >
          <NewsClass :data="item" />
        </div>
      </div>
    </div>

    <!-- 验证结果区域 -->
    <div v-if="verifyEnd">
      <VerifyResult :data="verifyData" :result="verificationResult" />
      <ForumUpdate :recordId="thisRecordId" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import NewsClass from "../components/NewsClass.vue";
import PicUpdate from "../components/PicUpdate.vue";
import VideoUpdate from "../components/VideoUpdate.vue";
import LinkPreview from "../components/LinkPreview.vue";
import TextInput from "../components/TextInput.vue";
import VerifyResult from "../components/VerifyResult.vue";
import ForumUpdate from "../components/ForumUpdate.vue";
import { CozeAPI } from "@coze/api";
import { ElMessage, ElLoading } from "element-plus";
import axios from "axios";

const apiClient = {
  workflows: {
    runs: {
      stream: async (endpoint, config) => {
        try {
          const response = await fetch(
            `${
              import.meta.env.VITE_API_BASE_URL || "https://api.coze.com"
            }${endpoint}`,
            {
              method: config.method,
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${import.meta.env.VITE_COZE_API_KEY}`,
              },
              body: config.body,
            }
          );

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          return response;
        } catch (error) {
          console.error("API请求失败:", error);
          throw error;
        }
      },
    },
  },
};

// 新闻分类数据
const newsClassData = ref([
  { id: 1, name: "时政", icon: "🏛️" },
  { id: 2, name: "经济", icon: "📈" },
  { id: 3, name: "社会", icon: "👥" },
  { id: 4, name: "国际", icon: "🌍" },
  { id: 5, name: "科技", icon: "🤖" },
  { id: 6, name: "文化", icon: "🎬" },
  { id: 7, name: "体育", icon: "⚽" },
  { id: 8, name: "娱乐", icon: "🎤" },
  { id: 9, name: "环境", icon: "💧" },
  { id: 10, name: "健康", icon: "💊" },
  { id: 11, name: "教育", icon: "🎓" },
  { id: 12, name: "军事", icon: "🛡️" },
]);

// 控制渐显的状态
const chooseIsVisible = ref(false);
const newsTypePopup = ref(null);

// 组件加载后触发渐显
onMounted(() => {
  setTimeout(() => {
    chooseIsVisible.value = true;
  }, 100);
  updateScale();
  window.addEventListener("resize", updateScale);
});

// 离开页面时重置状态
onBeforeUnmount(() => {
  chooseIsVisible.value = false;
  window.removeEventListener("resize", updateScale);
});

const updateScale = () => {
  const windowWidth = window.innerWidth;
  const baseWidth = 1920;
  const scale = windowWidth / baseWidth;
  if (newsTypePopup.value) {
    newsTypePopup.value.style.transform = `scale(${scale})`;
    newsTypePopup.value.style.transformOrigin = "top left";
  }
};

const jump = function (index) {
  chooseIsVisible.value = false;

  if (index !== "jump") {
    const selectedType = newsClassData.value[index].name;
    classData.value = selectedType;
    console.log("已选择新闻分类:", selectedType);
  } else {
    console.log("跳过了分类选择");
  }
};

// 处理过渡结束事件
const handleTransitionEnd = (event) => {
  if (event.propertyName === "opacity" && !chooseIsVisible.value) {
    event.target.style.display = "none";
  }
};

// 输入数据
const text = ref("");
const a = ref("");
const img = ref("");
const video = ref("");
const activeInputType = ref("link");
const classData = ref("");
const isNet = ref(false);
const thisRecordId = ref("");

// 动态组件值管理
const currentInputValue = computed({
  get() {
    return activeInputType.value === "link"
      ? a.value
      : activeInputType.value === "text"
      ? text.value
      : "";
  },
  set(newValue) {
    if (activeInputType.value === "link") {
      a.value = newValue;
    } else if (activeInputType.value === "text") {
      text.value = newValue;
    }
  },
});

// 动态组件
const currentComponent = computed(() => {
  return activeInputType.value === "image"
    ? PicUpdate
    : activeInputType.value === "video"
    ? VideoUpdate
    : activeInputType.value === "link"
    ? LinkPreview
    : TextInput;
});

// 切换输入类型
const switchInputType = (type) => {
  if (type === "link") {
    text.value = "";
    video.value = "";
    img.value = "";
  } else if (type === "text") {
    a.value = "";
    video.value = "";
    img.value = "";
  } else if (type === "image") {
    a.value = "";
    text.value = "";
    video.value = "";
  } else if (type === "video") {
    a.value = "";
    text.value = "";
    img.value = "";
  }

  activeInputType.value = type;
};

// 处理文件更新
const handleFileUpdate = (fileUrl) => {
  if (activeInputType.value === "image") {
    img.value = fileUrl;
    console.log("更新图片URL:", img.value);
  } else if (activeInputType.value === "video") {
    video.value = fileUrl;
    console.log("更新视频URL:", video.value);
  }
};

// 新闻类型选择
const handleClassChange = (value) => {
  console.log("选择的新闻类型:", value);
  classData.value = value;
};

// 处理深入判断切换
const handleDeepCheckChange = (value) => {
  console.log("是否深入判断:", value ? "是" : "否");
  isNet.value = value;
};

function transformVerificationData(verificationData) {
  return {
    input: verificationData.content || "",
    isNet: verificationData.deepCheck || false,
    isPic: !!verificationData.images && verificationData.images.length > 0,
    isVideo: activeInputType.value === "video",
    isText: verificationData.inputType === "text",
  };
}

// 验证结果数据
const verificationResult = ref({
  probability: null,
  reason: null,
  references: [],
});
const verifyData = ref({});
const verifyEnd = ref(false);

const startVerify = async () => {
  verifyEnd.value = false;

  // 验证逻辑 - 四选一
  let contentValid = false;
  if (activeInputType.value === "link" && a.value) {
    contentValid = true;
  } else if (activeInputType.value === "text" && text.value) {
    contentValid = true;
  } else if (activeInputType.value === "image" && img.value) {
    contentValid = true;
  } else if (activeInputType.value === "video" && video.value) {
    contentValid = true;
  }

  if (!contentValid) {
    ElMessage.warning("请至少提供链接、文本、图片或视频中的一种内容");
    return;
  }

  const verificationData = {
    inputType: activeInputType.value,
    content:
      activeInputType.value === "link"
        ? a.value
        : activeInputType.value === "text"
        ? text.value
        : activeInputType.value === "image"
        ? img.value
        : video.value,
    images: activeInputType.value === "image" ? [img.value] : [],
    videos: activeInputType.value === "video" ? [video.value] : [],
    category: classData.value,
    deepCheck: isNet.value,
  };

  console.log(
    "验证通过，提交数据:",
    transformVerificationData(verificationData)
  );
  verifyData.value = transformVerificationData(verificationData);

  const apiClient = new CozeAPI({
    token:
      "pat_lAbCjqfnZB8Lnje5Uz1B4pP4cKoDXuhByOSzaN3QzLm8O4Nmlm1c6wLKuXmZLJpS",

    baseURL: "https://api.coze.cn",

    allowPersonalAccessTokenInBrowser: true,
  });

  const loadingInstance = ElLoading.service({
    lock: true,
    text: "正在验证新闻...",
    background: "rgba(0, 0, 0, 0.7)",
  });

  try {
    const asyncGenerator = await apiClient.workflows.runs.stream({
      workflow_id: "7478299972145070095",
      parameters: transformVerificationData(verificationData),
    });

    for await (const chunk of asyncGenerator) {
      if (chunk.event === "Message" && chunk.data?.content) {
        try {
          const result = JSON.parse(chunk.data.content);

          verificationResult.value.probability = result.probability;
          verificationResult.value.reason = result.reason;

          if (result.web && Array.isArray(result.web)) {
            verificationResult.value.references = result.web.map((item) => ({
              title: item.title,
              source: item.sitename,
              url: item.url,
              summary: item.summary,
              hasImage: item.has_image,
              imageUrl: item.image_url,
              logoUrl: item.logo_url,
            }));
          }

          verifyEnd.value = true;
          submitDetection();
        } catch (e) {
          console.error("解析content失败:", e);
        }
      }
    }

    ElMessage.success("验证完成");
    return true;
  } catch (error) {
    console.error("验证过程出错:", error);
    ElMessage.error(`验证失败: ${error.message}`);
    return false;
  } finally {
    loadingInstance?.close();
  }
};

const submitDetection = async () => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      return;
    }

    const requestData = {
      originalContent: {
        input: verifyData.value.input,
        isNet: verifyData.value.isNet,
        type: verifyData.value.isPic
          ? "pic"
          : verifyData.value.isVideo
          ? "video"
          : verifyData.value.isText
          ? "text"
          : "link",
      },
      result: {
        probability: verificationResult.value.probability,
        reason: verificationResult.value.reason,
        references: verificationResult.value.references,
      },
    };

    requestData.coverImage = getImageUrl(requestData);

    const response = await axios.post(
      "http://47.108.183.86/home/detection/submit",
      requestData,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("提交成功:", response.data.data.recordId);
    thisRecordId.value = response.data.data.recordId;
  } catch (err) {
    console.error("提交失败:", err);
    if (err.response?.status === 401) {
      localStorage.removeItem("jwtToken");
    } else if (err.response?.status === 400) {
      console.error("请求参数错误:", err.response.data);
    }
  }
};

function getImageUrl(requestData) {
  // 图片类型直接返回
  if (requestData?.originalContent?.type === "pic") {
    return requestData.originalContent.input;
  }

  // 视频类型返回默认封面
  if (requestData?.originalContent?.type === "video") {
    return "https://n.sinaimg.cn/sinakd2020629s/305/w640h465/20200629/668e-ivrxcex2363523.jpg";
  }

  // 从引用中查找图片
  if (Array.isArray(requestData?.result?.references)) {
    const referenceWithImage = requestData.result.references.find(
      (r) => r?.hasImage === true
    );
    if (referenceWithImage) {
      return referenceWithImage.imageUrl;
    }
  }

  // 默认返回
  return "https://n.sinaimg.cn/sinakd2020629s/305/w640h465/20200629/668e-ivrxcex2363523.jpg";
}
</script>

<style scoped>
.news-verify-container {
  position: relative;
  top: 80px;
  max-width: 1200px;
  margin: 20px auto;
  padding: 20px;
  background-color: #ffffff; /* 白色背景 */
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1); /* 更浅的阴影 */
  color: #333333; /* 深灰色文字 */
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 30px;
}

.input-mode-selector {
  grid-column: 1 / -1;
  margin-bottom: 20px;
}

.input-mode-selector :deep(.el-radio-button) {
  --el-radio-button-checked-bg-color: #f0f0f0;
  --el-radio-button-checked-text-color: #333;
  --el-radio-button-hover-color: #e0e0e0;
}

.content-area {
  min-height: 500px;
  border: 1px solid #e0e0e0; /* 更浅的边框 */
  border-radius: 8px;
  padding: 20px;
  background-color: rgb(245, 249, 251);
}

.settings-area {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.setting-group {
  background-color: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.setting-group h3 {
  margin-top: 0;
  margin-bottom: 15px;
  color: #555555; /* 深灰色标题 */
  font-size: 16px;
}

/* 下拉选择器浅色样式 */
.setting-group :deep(.el-select) {
  --el-select-input-focus-border-color: #c0c0c0;
  --el-select-border-color-hover: #c0c0c0;
}
.setting-group :deep(.el-input__wrapper) {
  background-color: rgb(245, 249, 251);
  box-shadow: 0 0 0 1px #e0e0e0 inset;
}
.setting-group :deep(.el-input__inner) {
  color: #333333;
}

/* 开关浅色样式 */
.setting-group :deep(.el-switch) {
  --el-switch-on-color: #409eff;
  --el-switch-off-color: #c0c0c0;
}

.submit-area {
  margin-top: auto;
  text-align: center;
  z-index: 999;
}

.submit-area .el-button {
  width: 100%;
  padding: 15px;
  font-size: 16px;
  background-color: #409eff;
  border: none;
  color: white;
}

.submit-area .el-button:hover {
  background-color: #66b1ff;
}

/* 新闻类型选择浮层样式 */
.choose {
  position: fixed;
  top: 80px;
  left: 0;
  width: 1920px;
  height: 900px;
  opacity: 0;
  transition: opacity 1s ease-in-out;
  background-color: rgb(245, 249, 251);
  transform-origin: top left;
  z-index: 1000;
}

.choose.visible {
  opacity: 1;
}

.choose .text {
  position: absolute;
  top: 75px;
  left: 700px;
  font-size: 40px;
  font-weight: 600;
  color: #333333;
}

.choose .classChoose {
  position: absolute;
  top: 230px;
  left: 210px;
  display: grid;
  width: 1500px;
  height: 600px;
  grid-template-columns: repeat(6, 1fr);
  grid-template-rows: repeat(2, 1fr);
}

.choose .classChoose .class {
  display: flex;
  justify-content: center;
}

.jump {
  position: absolute;
  top: 50px;
  left: 1600px;
  border-radius: 16px;
  background-color: #e0e0e0;
  color: #333333;
  cursor: pointer;
}

/* 浅色滚动条 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: #f0f0f0;
}
::-webkit-scrollbar-thumb {
  background: #c0c0c0;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #a0a0a0;
}

/* 响应式调整 */
@media (max-width: 992px) {
  .main-content {
    grid-template-columns: 1fr;
  }

  .settings-area {
    margin-top: 30px;
  }
}

@media (max-width: 768px) {
  .news-class-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }
}
</style>
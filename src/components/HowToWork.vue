<template>
  <div class="how-it-works-container" ref="containerRef">
    <div class="header">
      <h1 class="title" :class="{ 'fade-in': isVisible }">{{ title }}</h1>
      <p class="subtitle" :class="{ 'fade-in': isVisible }">{{ subtitle }}</p>
    </div>

    <div class="divider-line"></div>

    <div class="steps-container">
      <div
        v-for="(step, index) in steps"
        :key="index"
        class="step"
        @mouseenter="handleMouseEnter(index)"
        @mouseleave="handleMouseLeave(index)"
        :class="{ 'fade-in': isVisible }"
      >
        <div class="step-number">{{ String(index + 1).padStart(2, '0') }}</div>
        <div class="step-image" :class="{ 'full-image': index === 1 }">
          <slot :name="`step-image-${index + 1}`">
            <img
              :src="getImageUrl(step.imageName)"
              :alt="step.title"
              :class="{ 'full-size': index === 1, 'spin':!isHovered[index] }"
            >
          </slot>
        </div>
        <h3 class="step-title" :class="{ 'fade-in': isVisible }">{{ step.title }}</h3>
        <p class="step-desc" :class="{ 'fade-in': isVisible }">{{ step.description }}</p>
      </div>
    </div>

    <div class="accent-line"></div>
  </div>
</template>

<script setup>
import { defineProps, ref, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  title: {
    type: String,
    default: "如何使用？"
  },
  subtitle: {
    type: String,
    default: "我们通过自动检测数字内容是否由AI生成，为您节省时间、消除疑虑"
  },
  steps: {
    type: Array,
    default: () => [
      {
        title: "上传内容",
        description: "通过网站或API提交您的文件（图片、链接、文本等）",
        imageName: "upload"
      },
      {
        title: "智能分析",
        description: "系统自动检测AI伪造痕迹，识别深度合成技术特征",
        imageName: "analyse"
      },
      {
        title: "真伪判定",
        description: "快速生成鉴定结果，明确提示内容是否被篡改或合成",
        imageName: "judgement"
      },
      {
        title: "可视化报告",
        description: "展示篡改区域的可视化分析，直观呈现检测依据",
        imageName: "visualization"
      }
    ]
  }
});

const getImageUrl = (name) => {
  try {
    return new URL(`../assets/${name}.png`, import.meta.url).href;
  } catch (error) {
    console.warn(`图片加载失败: ${name}.png`);
    return '';
  }
};

const isHovered = ref(Array(props.steps.length).fill(false));

const handleMouseEnter = (index) => {
  isHovered.value[index] = true;
};

const handleMouseLeave = (index) => {
  isHovered.value[index] = false;
};

const containerRef = ref(null);
const isVisible = ref(false);

let observer;

onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        isVisible.value = true;
        observer.unobserve(entry.target);
      }
    });
  });

  if (containerRef.value) {
    observer.observe(containerRef.value);
  }
});

onUnmounted(() => {
  if (observer) {
    observer.disconnect();
  }
});
</script>

<style scoped>
.how-it-works-container {
  max-width: 1920px;
  width: 100%;
  height: 820px;
  padding: 80px;
  margin: 0 auto;
  position: relative;
  overflow: hidden;
  color: #000;
  box-sizing: border-box;
  background-color: rgb(245, 249, 251);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in {
  animation: fadeIn 5s ease;
}

.header {
  text-align: center;
  margin-bottom: 80px;
}

.title {
  font-size: 48px;
  font-weight: 300;
  letter-spacing: 2px;
  margin-bottom: 20px;
}

.subtitle {
  font-size: 22px;
  font-weight: 300;
  opacity: 0.8;
  max-width: 800px;
  margin: 0 auto;
  line-height: 1.6;
}

.steps-container {
  display: flex;
  justify-content: space-between;
  margin-top: 60px;
}

.step {
  width: 22%;
  text-align: center;
  position: relative;
  padding: 20px;
  border-radius: 12px;
  transition: background-color 0.3s ease, box-shadow 0.3s ease;
}

.step:hover {
  background-color: rgba(0, 0, 0, 0.05);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.step-number {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 25px;
  color: rgba(0, 0, 0, 0.7);
}

.step-image {
  width: 160px;
  height: 160px;
  margin: 0 auto 30px;
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  padding: 15px;
  box-sizing: border-box;
  transition: transform 0.3s ease;
}

.step:hover .step-image {
  transform: scale(1.05);
}

.step-image.full-image {
  padding: 0;
}

.step-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease;
}

.step-image.full-image img.full-size {
  object-fit: cover;
}

.step-title {
  font-size: 24px;
  font-weight: 400;
  margin-bottom: 20px;
  letter-spacing: 1px;
}

.step-desc {
  font-size: 16px;
  line-height: 1.6;
  opacity: 0.7;
  font-weight: 300;
}

.divider-line {
  position: absolute;
  top: 240px;
  left: 50%;
  transform: translateX(-50%);
  width: 78%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.2), transparent);
}

.accent-line {
  position: absolute;
  bottom: 60px;
  left: 0;
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.4), transparent);
}

/* 响应式调整 */
@media (max-width: 1200px) {
  .how-it-works-container {
    padding: 80px 40px;
    height: auto;
  }

  .steps-container {
    flex-wrap: wrap;
    justify-content: center;
    gap: 40px;
  }

  .step {
    width: 45%;
    margin-bottom: 40px;
  }

  .divider-line {
    display: none;
  }
}

@media (max-width: 768px) {
  .how-it-works-container {
    padding: 60px 20px;
  }

  .title {
    font-size: 36px;
  }

  .subtitle {
    font-size: 18px;
  }

  .step {
    width: 100%;
  }

  .step-image {
    width: 140px;
    height: 140px;
  }
}
</style>    
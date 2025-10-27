<template>
  <div class="linkPreview">
    <div class="linkInput">
      <el-input
        v-model="webLink"
        placeholder="请输入网页链接"
        @input="updatePreview"
      />
    </div>
    <div class="previewContainer">
      <iframe
        v-if="webLink"
        :src="webLink"
        width="100%"
        height="100%"
        frameborder="0"
      ></iframe>
      <div v-else class="placeholder">请输入网页链接以预览</div>
      <div class="info-tip">
        请检查输入格式是否正确，若要网址访问可以尝试
        <span 
          class="upload-text"
          @click="switchToTextInput"
        >
          手动上传内容
        </span>
        。
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue', 'switch-to-text']);

const webLink = ref(props.modelValue);

// 监听外部传入的 modelValue 变化
watch(() => props.modelValue, (newVal) => {
  webLink.value = newVal;
});

const updatePreview = () => {
  if (
    !webLink.value.startsWith("http://") &&
    !webLink.value.startsWith("https://")
  ) {
    webLink.value = "https://" + webLink.value;
  }
  emit('update:modelValue', webLink.value);
};

const switchToTextInput = () => {
  emit('switch-to-text');
};
</script>

<style scoped>
/* 原有样式保持不变 */
.linkPreview {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.linkInput {
  width: 100%;
}

.previewContainer {
  width: 100%;
  height: 479px;
  background-color: #f0f0f0;
  border: 1px solid #ccc;
  overflow: hidden;
  position: relative;
}

.placeholder {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #666;
  font-size: 20px;
}

.info-tip {
  position: absolute;
  bottom: 10px;
  left: 0;
  right: 0;
  text-align: center;
  color: #666;
  font-size: 14px;
  padding: 8px;
  background-color: rgba(255, 255, 255, 0.7);
}

.upload-text {
  text-decoration: underline;
  cursor: pointer;
  color: #409eff;
  transition: color 0.3s;
}

.upload-text:hover {
  color: #66b1ff;
  text-decoration: underline;
}
</style>
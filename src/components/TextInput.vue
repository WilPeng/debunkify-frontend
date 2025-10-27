<template>
  <div class="textInput">
    <el-input
      v-model="inputText"
      type="textarea"
      :rows="25"
      placeholder="请输入一大段文字"
      resize="none"
      class="fullSizeTextarea"
      @input="handleInput"
    />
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

const emit = defineEmits(['update:modelValue']);

const inputText = ref(props.modelValue);

// 监听外部传入的 modelValue 变化
watch(() => props.modelValue, (newVal) => {
  inputText.value = newVal;
});

// 处理输入变化
const handleInput = () => {
  emit('update:modelValue', inputText.value);
};
</script>

<style scoped>
/* 原有样式保持不变 */
.textInput {
  width: 100%;
  height: 100%;
  display: flex;
}

.fullSizeTextarea {
  width: 100%;
  height: 540px;
}

.el-textarea {
  width: 100%;
  height: 100%;
}

.el-textarea__inner {
  width: 100%;
  height: 100%;
  resize: none;
  background-color: #f0f0f0;
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 10px;
  box-sizing: border-box;
  font-size: 16px;
  line-height: 1.5;
}
</style>
<template>
  <div class="scene-container">
    <ParticleSystem />
    <ShaderEffect />
    <button @click="handleLoadModel">加载模型</button>  <!-- 修改点击事件名称 -->
  </div>
</template>

<script setup>
import { useModelLoader } from '@/composables/useModelLoader'
import ParticleSystem from '@/components/ParticleSystem.vue'
import ShaderEffect from '@/components/ShaderEffect.vue'

// 这里解构出来的loadModel是加载器方法
const { loadModel } = useModelLoader()

// 修改方法名避免冲突
const handleLoadModel = async () => {
  const model = await loadModel('/models/particle1.glb')  // 这里使用的是useModelLoader返回的loadModel
  // 添加到场景...
}
</script>
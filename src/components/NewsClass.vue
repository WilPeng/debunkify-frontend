<template>
  <div class="box">
    <div class="icon">{{data.icon}}</div>
    <div class="name">{{data.name}}</div>
  </div>
</template>

<script>
import { defineComponent } from 'vue';

export default defineComponent({
  props: {
    data: {
      type: Object, // 接收一个对象作为 props
      required: true, // 必传
    },
  },
});
</script>

<style scoped>
.box {
  position: relative;
  top: 0;
  left: 0;
  width: 150px;
  height: 190px;
  border: 10px #f0f0f0 solid; /* Changed to light gray border */
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border-radius: 15px;
  cursor: pointer;
  background-color: rgb(245, 249, 251);
}

.box:hover {
  transform: scale(1.3);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2); /* Changed to black shadow with lower opacity */
  z-index: 10; /* Added to ensure hovered item appears above others */
}

.icon {
  position: absolute;
  top: 18px;
  left: 33px;
  font-size: 60px;
  color: #333333; /* Added dark color for icon */
}

.name {
  position: absolute;
  top: 110px;
  left: 38px;
  color: #333333; /* Changed to dark text */
  font-weight: 600;
  font-size: 35px;
}
</style>
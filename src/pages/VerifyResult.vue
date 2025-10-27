<template>
  <div class="box">
    <VerifyResult
      :data="verifyData"
      :result="verificationResult"
      v-if="verifyEnd"
    />
  </div>
</template>

<script setup>
import VerifyResult from "../components/VerifyResult.vue";
import { useRoute } from "vue-router";
import { onMounted, ref } from "vue";
import axios from "axios";

const verifyData = ref({
  input: "",
  isNet: "",
  isPic: "",
  isText: "",
  isVideo: "",
});
const verificationResult = ref({
  probability: null,
  reason: null,
  references: [],
});
const verifyEnd = ref(false);

const route = useRoute();
const recordId = route.query.recordId;

const getVerifyData = async (recordId) => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      console.error("未登录，请先登录");
      router.push("/");
      return;
    }
    const response = await axios.get(
      `http://47.108.183.86/home/detection/records/${recordId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.data.code === 1) {
      verifyData.value.input = response.data.data.originalContent.input;
      verifyData.value.isNet = response.data.data.originalContent.net;
      verifyData.value.isText =
        response.data.data.originalContent.type === "text";
      verifyData.value.isPic =
        response.data.data.originalContent.type === "pic";
      verifyData.value.isVideo =
        response.data.data.originalContent.type === "video";
      verificationResult.value = response.data.data.result;

      verifyEnd.value = true;
    } else {
      console.error("获取详情失败:", response.data.msg);
    }
  } catch (err) {
    console.error("获取检测记录详情失败:", {
      message: err.message,
      response: err.response?.data,
    });
    if (err.response?.status === 401) {
      localStorage.removeItem("jwtToken");
      router.push("/");
    }
  }
};

onMounted(() => {
  getVerifyData(recordId);
});
</script>

<style scoped>
.box {
  position: relative;
  top: 80px;
}
</style>
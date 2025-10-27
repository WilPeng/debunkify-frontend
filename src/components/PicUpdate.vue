<template>
  <div class="upload-container">
    <h1>上传图片</h1>
    <div
      class="upload-box"
      @dragover.prevent="handleDragOver"
      @dragleave="handleDragLeave"
      @drop.prevent="handleDrop"
    >
      <input
        type="file"
        id="fileInput"
        accept="image/*"
        @change="handleFileChange"
      />
      <label for="fileInput" class="upload-label">
        <span>点击选择图片</span>
        <p>或将图片拖拽到此处</p>
      </label>
    </div>
    <div class="preview-area">
      <div v-if="file" class="preview-item">
        <img :src="file.previewUrl" alt="图片预览" class="preview-image" />
        <button class="remove-btn" @click="removeImage">×</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

const emit = defineEmits(["file-update"]);

const router = useRouter();
const file = ref(null);
const uploadedUrl = ref("");

const handleFileChange = async (event) => {
  const selectedFiles = event.target.files;
  if (selectedFiles.length > 0) {
    await processFile(selectedFiles[0]);
  }
};

const handleDrop = async (event) => {
  const droppedFiles = event.dataTransfer.files;
  if (droppedFiles.length > 0) {
    await processFile(droppedFiles[0]);
  }
  event.currentTarget.style.borderColor = "#ccc";
};

const processFile = async (fileObj) => {
  if (!fileObj.type.startsWith("image")) {
    alert("请上传图片文件");
    return;
  }

  const reader = new FileReader();

  reader.onload = async (e) => {
    file.value = {
      name: fileObj.name,
      type: fileObj.type,
      previewUrl: e.target.result,
      file: fileObj,
    };

    const url = await uploadFile(fileObj);
    if (url) {
      uploadedUrl.value = url;
      console.log("上传的图片链接:", uploadedUrl.value); // 输出到控制台
      emit("file-update", uploadedUrl.value);
    }
  };
  reader.readAsDataURL(fileObj);
};

const uploadFile = async (file) => {
  const token = localStorage.getItem("jwtToken");
  if (!token) {
    console.error("未找到 JWT 令牌，请先登录");
    router.push("/");
    return null;
  }

  const formData = new FormData();
  formData.append("image", file);

  try {
    const response = await axios.post(
      "http://47.108.183.86/home/upload/pictures",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("上传成功，文件URL:", response.data.data.url);
    return response.data.data.url;
  } catch (error) {
    console.error("上传出错:", error);
    if (error.response && error.response.status === 401) {
      alert("登录已过期，请重新登录");
      router.push("/");
    } else {
      alert("上传失败: " + (error.response?.data?.message || error.message));
    }
    return null;
  }
};

const removeImage = () => {
  file.value = null;
  uploadedUrl.value = "";
  console.log("已移除图片，当前链接:", uploadedUrl.value); // 输出到控制台
  emit("file-update", "");
  document.getElementById("fileInput").value = "";
};

const handleDragOver = (event) => {
  event.currentTarget.style.borderColor = "#007bff";
};

const handleDragLeave = (event) => {
  event.currentTarget.style.borderColor = "#ccc";
};
</script>

<style scoped>
.upload-container {
  font-family: Arial, sans-serif;
  background-color: #fff;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
  width: 100%;
  width: 790px;
  height: 495px;
  margin: 0 auto;
}

.upload-container h1 {
  font-size: 24px;
  margin-bottom: 20px;
  color: #333;
}

.upload-box {
  border: 2px dashed #ccc;
  border-radius: 10px;
  padding: 40px 20px;
  background-color: #f9f9f9;
  cursor: pointer;
  transition: border-color 0.3s ease;
  margin-bottom: 20px;
}

.upload-box:hover {
  border-color: #007bff;
}

.upload-label {
  display: block;
  color: #666;
  font-size: 16px;
}

.upload-label span {
  font-weight: bold;
  color: #007bff;
}

.upload-label p {
  margin: 10px 0 0;
  font-size: 14px;
}

#fileInput {
  display: none;
}

.preview-area {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

.preview-item {
  position: relative;
  max-width: 100%;
}

.preview-image {
  max-width: 100%;
  max-height: 300px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: block;
  margin: 0 auto;
}

.remove-btn {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 24px;
  height: 24px;
  background-color: #ff4d4f;
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 16px;
  line-height: 24px;
  cursor: pointer;
  transition: all 0.3s;
}

.remove-btn:hover {
  transform: scale(1.1);
  background-color: #ff7875;
}
</style>
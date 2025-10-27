<template>
  <div ref="chart" style="width: 100%; height: 300px"></div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import * as echarts from "echarts";
import "echarts-wordcloud";

const chart = ref(null); // 用于绑定 DOM 元素
const yData = ref([]); // 存储百分比

// 词云图数据
const words = ref([]);

// 获取数据
const getData = async () => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      router.push("/");
      return;
    }
    const result = await axios.get(`http://47.108.183.86/home/word-cloud`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    words.value = result.data.data; // 确保 data 被正确赋值
    generateData();
    initChart();
  } catch (err) {
    console.error("请求失败:", err);
  }
};

const generateData = () => {
  words.value.forEach((w) => {
    yData.value.push({
      name: w.word, // 数据项的名称
      value: w.frequency, // 数据项的值
    });
  });
};

// 初始化图表
const initChart = () => {
  const chartInstance = echarts.init(chart.value);

  const option = {
    title: {
      text: "热点话题词云",
      left: "center",
      textStyle: {
        color: "#ccc",
        fontSize: 24,
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
      },
    },
    tooltip: {
      show: true,
    },
    series: [
      {
        type: "wordCloud",
        shape: "circle", // 词云形状，可选 'circle', 'cardioid', 'diamond', 'triangle', 'pentagon', 'star'
        sizeRange: [12, 60], // 词语字体大小范围
        rotationRange: [0, 0], // 词语旋转角度范围
        rotationStep: 45, // 旋转步长
        gridSize: 8, // 词语间距
        drawOutOfBound: false, // 是否允许词语超出画布
        textStyle: {
          color: () => {
            // 随机颜色
            return `rgb(${[
              Math.round(Math.random() * 160),
              Math.round(Math.random() * 160),
              Math.round(Math.random() * 160),
            ].join(",")})`;
          },
        },
        emphasis: {
          focus: "self", // 高亮当前词语
          textStyle: {
            shadowBlur: 10,
            shadowColor: "#333",
          },
        },
        data: yData.value, // 词云数据
      },
    ],
  };

  chartInstance.setOption(option);

  // 窗口大小变化时调整图表大小
  window.addEventListener("resize", () => {
    chartInstance.resize();
  });
};

onMounted(() => {
  getData();
});
</script>
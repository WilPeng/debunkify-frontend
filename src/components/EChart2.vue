<template>
  <div ref="chart" style="width: 100%; height: 400px"></div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import * as echarts from "echarts";
import { useRouter } from "vue-router";

const router = useRouter();
const chart = ref(null); // 用于绑定 DOM 元素
const data = ref([]); // 存储接口返回的数据
const xData = ref([]); // 存储类型名称
const yData = ref([]); // 存储百分比

// 获取数据
const getData = async () => {
  try {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      router.push("/");
      return;
    }
    const result = await axios.get(
      `http://47.108.183.86/home/type-distribution`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    data.value = result.data.data; // 确保 data 被正确赋值
    generateData();
    initChart();
  } catch (err) {
    console.error("请求失败:", err);
  }
};

const generateData = () => {
  data.value.forEach((d) => {
    xData.value.push(d.typeName); // 用于图例
    yData.value.push({
      name: d.typeName, // 数据项的名称
      value: d.percentage, // 数据项的值
    });
  });
};

// 初始化图表
const initChart = () => {
  if (xData.value.length === 0 || yData.value.length === 0) {
    console.error("数据未准备好，无法初始化图表");
    return;
  }
  const chartInstance = echarts.init(chart.value);
  const option = {
    title: {
      text: "虚假新闻类型分布",
      left: "center",
      textStyle: {
        color: "#ccc",
        fontSize: 24,
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
      },
    },
    tooltip: {
      trigger: "item",
      formatter: "{a} <br/>{b}: {c} ({d}%)",
    },
    legend: {
      orient: "vertical",
      left: "left",
      data: xData.value, // 使用 xData.value
    },
    series: [
      {
        name: "类别",
        type: "pie",
        radius: "50%",
        data: yData.value, // 使用 yData.value
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: "rgba(0, 0, 0, 0.5)",
          },
        },
      },
    ],
  };
  chartInstance.setOption(option);
  window.addEventListener("resize", () => {
    chartInstance.resize();
  });
};

// 组件挂载时初始化图表
onMounted(() => {
  getData();
});
</script>

<template>
  <div ref="chart" style="width: 100%; height: 400px"></div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import * as echarts from "echarts";

const res = ref({
  code: 1,
  msg: "success",
  data: [
    {
      date: "2024-03-18",
      value: 120,
    },
    {
      date: "2024-03-17",
      value: 110,
    },
  ],
});

const chart = ref(null);
const Ydata = ref([]); // 用于存储生成的数据

// 获取数据
const getData = async () => {
  try {
    // 从 localStorage 获取 JWT 令牌
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      console.error("未找到 JWT 令牌，请先登录");
      router.push("/");
      return;
    }
    // 发送 GET 请求
    const result = await axios.get(`http://47.108.183.86/home/recent-data`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    res.value = result.data;
    generateData(); // 数据获取成功后生成图表数据
    initChart(); // 初始化图表
  } catch (err) {
    console.error("请求失败:", err);
  }
};

// 生成过去30天的日期（格式为 "M.D"）
const getPastDates = () => {
  const dates = [];
  const today = new Date(); // 获取当前日期
  for (let i = 29; i >= 0; i--) {
    // 从今天往前推29天，共30天
    const date = new Date(today);
    date.setDate(today.getDate() - i); // 设置日期

    // 获取月份和日期，去掉前导零
    const month = date.getMonth() + 1; // 月份（1-12）
    const day = date.getDate(); // 日期（1-31）

    // 格式化为 "月.日"
    dates.push(`${month}.${day}`);
  }
  return dates;
};

// 生成图表数据
const generateData = () => {
  const data = new Array(30).fill(0);
  const x = getPastDates();
  res.value.data.forEach((r) => {
    // 将接口返回的日期格式化为 "M.D"
    const dateParts = r.date.split("-");
    const month = parseInt(dateParts[1], 10); // 去掉前导零
    const day = parseInt(dateParts[2], 10); // 去掉前导零
    const formattedDate = `${month}.${day}`;

    const index = x.indexOf(formattedDate); // 找到日期对应的索引
    if (index !== -1) {
      data[index] = r.value; // 将接口返回的值填充到对应位置
    }
  });
  Ydata.value = data; // 将生成的数据赋值给 Ydata
};

// 初始化图表
const initChart = () => {
  const chartInstance = echarts.init(chart.value);
  const option = {
    title: {
      text: "近30日虚假新闻传播趋势",
      left: "center",
      textStyle: {
        color: "#ccc",
        fontSize: 24,
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
      },
    },
    tooltip: {
      trigger: "axis",
    },
    xAxis: {
      type: "category",
      data: getPastDates(), // 使用生成的日期作为横坐标
      name: "日期",
    },
    yAxis: {
      type: "value",
      name: "数值",
    },
    series: [
      {
        name: "数据",
        type: "line",
        data: Ydata.value, // 使用生成的数据作为纵坐标
        smooth: true, // 平滑曲线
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
  getData(); // 组件挂载时获取数据
});
</script>
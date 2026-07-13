/* ===== ECharts 图表模块 ===== */

const CHART_COLORS = [
  '#0071e3', '#5856d6', '#34c759', '#ff9f0a',
  '#ff3b30', '#0077c8', '#af52de', '#00c7be',
];

function initChart(domId, option) {
  const dom = document.getElementById(domId);
  if (!dom) return null;
  if (typeof echarts === 'undefined') {
    dom.innerHTML = '<div style=\"display:flex;align-items:center;justify-content:center;height:100%;color:#aeaeb2;font-size:14px\">图表组件加载中...</div>';
    return null;
  }
  const chart = echarts.init(dom);
  // 默认设置
  const defaults = {
    textStyle: { fontFamily: 'inherit' },
    backgroundColor: 'transparent',
    animation: true,
    animationDuration: 600,
  };
  chart.setOption({ ...defaults, ...option });
  return chart;
}

/** 概览页 GDP 趋势折线图 */
function chartOverviewGDP() {
  // 模拟历年 GDP 数据用于趋势展示
  const years = ['2020', '2021', '2022', '2023', '2024'];
  const gdpData = [14230.77, 16093.24, 16588.52, 17211.79, 18024.32];
  const growthData = [1.5, 6.6, 1.0, 4.3, 5.1]; // 增速

  return initChart('chart-overview-gdp', {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#e8e8ed',
      textStyle: { color: '#1d1d1f', fontSize: 13 },
      extraCssText: 'box-shadow: 0 4px 12px rgba(0,0,0,0.08); border-radius: 10px;',
    },
    legend: { bottom: 0, textStyle: { color: '#6e6e73' } },
    grid: { top: 8, right: 60, bottom: 32, left: 48 },
    xAxis: { type: 'category', data: years, axisLine: { lineStyle: { color: '#e8e8ed' } },
      axisLabel: { color: '#6e6e73' } },
    yAxis: [
      { type: 'value', name: 'GDP（亿元）', nameTextStyle: { color: '#6e6e73' },
        axisLabel: { color: '#6e6e73' }, splitLine: { lineStyle: { color: '#f0f0f2' } } },
      { type: 'value', name: '增速（%）', nameTextStyle: { color: '#6e6e73' },
        axisLabel: { color: '#6e6e73' }, splitLine: { show: false } },
    ],
    series: [
      { name: 'GDP', type: 'bar', data: gdpData, itemStyle: { color: CHART_COLORS[0], borderRadius: [6, 6, 0, 0] },
        barWidth: '40%' },
      { name: '增速', type: 'line', yAxisIndex: 1, data: growthData,
        itemStyle: { color: CHART_COLORS[3] }, lineStyle: { width: 3 },
        symbol: 'circle', symbolSize: 8 },
    ],
  });
}

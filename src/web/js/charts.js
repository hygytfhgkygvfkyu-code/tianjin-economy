/* ===== ECharts 图表模块 ===== */

const CHART_COLORS = [
  '#0071e3', '#5856d6', '#34c759', '#ff9f0a',
  '#ff3b30', '#aeaeb2', '#af52de', '#00c7be',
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
    grid: { top: 60, right: 60, bottom: 50, left: 48 },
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

/** Layer 1: GDP 对比 + 人均/增速/城镇化率 */
function chartLayer1GDP() {
  const dom = document.getElementById('layer1Charts');
  if (!dom) return;
  dom.innerHTML = `
    <div class="chart-container" id="chart-l1-gdp" style="min-height:380px">
      <div class="chart-title">GDP 总量对比（亿元）</div>
    </div>
    <div class="chart-container" id="chart-l1-ratio" style="min-height:380px">
      <div class="chart-title">人均GDP · 增速 · 城镇化率 对比</div>
    </div>`;
  // 图1: GDP
  initChart('chart-l1-gdp', {
    tooltip: { trigger: 'axis' },
    legend: { bottom: 0 },
    grid: { top: 60, right: 24, bottom: 50, left: 80 },
    xAxis: { type: 'category', data: ['GDP（亿元）'] },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f0f0f2' } } },
    series: [
      { name: '天津', type: 'bar', data: [18024.32], barWidth: '35%',
        itemStyle: { color: CHART_COLORS[0], borderRadius: [6,6,0,0] },
        label: { show: true, position: 'top', formatter: '{c}', fontSize: 16, fontWeight: 600 } },
      { name: '全国城市均值', type: 'bar', data: [9500], barWidth: '35%',
        itemStyle: { color: CHART_COLORS[5], borderRadius: [6,6,0,0] },
        label: { show: true, position: 'top', formatter: '{c}', fontSize: 16 } },
    ],
  });
  // 图2: 人均GDP / 增速 / 城镇化率（合并到一个图，但量级接近）
  initChart('chart-l1-ratio', {
    tooltip: { trigger: 'axis' },
    legend: { bottom: 0 },
    grid: { top: 60, right: 24, bottom: 50, left: 48 },
    xAxis: { type: 'category', data: ['人均GDP\n（万元）', 'GDP增速\n（%）', '城镇化率\n（%）'] },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f0f0f2' } } },
    series: [
      { name: '天津', type: 'bar', data: [13.21, 5.1, 86.01], barWidth: '30%',
        itemStyle: { color: CHART_COLORS[0], borderRadius: [6,6,0,0] },
        label: { show: true, position: 'top', fontSize: 14 } },
      { name: '全国', type: 'bar', data: [9.5, 5.0, 66.16], barWidth: '30%',
        itemStyle: { color: CHART_COLORS[5], borderRadius: [6,6,0,0] },
        label: { show: true, position: 'top', fontSize: 14 } },
    ],
  });
}

/** Layer 2: 三次产业环形图 */
function chartLayer2Industry() {
  const dom = document.getElementById('layer2Charts');
  if (!dom) return;
  dom.innerHTML = `
    <div class="chart-container" id="chart-l2-pie" style="min-height:400px">
      <div class="chart-title">三次产业结构（2024年）</div>
    </div>
    <div class="chart-container" id="chart-l2-top5" style="min-height:400px">
      <div class="chart-title">工业 TOP5 行业营收（亿元）</div>
    </div>`;
  initChart('chart-l2-pie', {
    tooltip: { trigger: 'item', formatter: '{b}: {c}亿元 ({d}%)' },
    series: [{
      type: 'pie', radius: ['50%', '75%'],
      label: { formatter: '{b}\n{d}%' },
      data: [
        { value: 284.28, name: '第一产业', itemStyle: { color: CHART_COLORS[2] } },
        { value: 6214.27, name: '第二产业', itemStyle: { color: CHART_COLORS[0] } },
        { value: 11525.77, name: '第三产业', itemStyle: { color: CHART_COLORS[1] } },
      ],
    }],
  });
  initChart('chart-l2-top5', {
    tooltip: { trigger: 'axis' },
    grid: { top: 8, right: 40, bottom: 8, left: 120 },
    xAxis: { type: 'value', splitLine: { lineStyle: { color: '#f0f0f2' } } },
    yAxis: { type: 'category', inverse: true, data: ['医药制造','黑色金属','电子信息','装备制造','石油化工'],
      axisLabel: { color: '#6e6e73' } },
    series: [{
      type: 'bar', data: [{ value: 779.14, itemStyle: { color: CHART_COLORS[2] } },
        { value: 2627.9, itemStyle: { color: CHART_COLORS[4] } },
        { value: 2146.06, itemStyle: { color: CHART_COLORS[5] } },
        { value: 1930, itemStyle: { color: CHART_COLORS[0] } },
        { value: 4500, itemStyle: { color: CHART_COLORS[3] } }],
      barWidth: '50%', borderRadius: [0,6,6,0],
      label: { show: true, position: 'right', formatter: '{c}亿' },
    }],
  });
}

/** Layer 3: 老龄化 vs 全国 */
function chartLayer3Aging() {
  const dom = document.getElementById('layer3Charts');
  if (!dom) return;
  dom.innerHTML = `
    <div class="chart-container" id="chart-l3-age" style="min-height:400px">
      <div class="chart-title">老龄化对比（65岁以上占比 %）</div>
    </div>
    <div class="chart-container" id="chart-l3-tax" style="min-height:400px">
      <div class="chart-title">税与非税收入结构</div>
    </div>`;
  initChart('chart-l3-age', {
    tooltip: { trigger: 'axis' },
    grid: { top: 8, right: 16, bottom: 50, left: 48 },
    xAxis: { type: 'category', data: ['65岁以上占比','劳动年龄占比'] },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f0f0f2' } } },
    series: [
      { name: '天津', type: 'bar', data: [20.47, 53.4], itemStyle: { color: CHART_COLORS[0], borderRadius: [6,6,0,0] } },
      { name: '全国', type: 'bar', data: [15.4, 62.0], itemStyle: { color: CHART_COLORS[5], borderRadius: [6,6,0,0] } },
    ],
  });
  initChart('chart-l3-tax', {
    tooltip: { trigger: 'item', formatter: '{b}: {c}亿元 ({d}%)' },
    series: [{
      type: 'pie', radius: ['45%', '70%'],
      data: [
        { value: 1621.25, name: '税收收入(76.0%)', itemStyle: { color: CHART_COLORS[2] } },
        { value: 512.95, name: '非税收入(24.0%)', itemStyle: { color: CHART_COLORS[3] } },
      ],
    }],
  });
}

/** Layer 4: 项目投资 + 企业梯度 */
function chartLayer4Projects() {
  const dom = document.getElementById('layer4Charts');
  if (!dom) return;
  dom.innerHTML = `
    <div class="chart-container" id="chart-l4-enterprise" style="min-height:400px">
      <div class="chart-title">企业梯度金字塔</div>
    </div>`;
  initChart('chart-l4-enterprise', {
    tooltip: { trigger: 'axis' },
    grid: { top: 8, right: 40, bottom: 8, left: 80 },
    xAxis: { type: 'value', splitLine: { lineStyle: { color: '#f0f0f2' } } },
    yAxis: { type: 'category', inverse: true,
      data: ['IPO储备','上市企业','单项冠军','省级专精特新','小巨人'],
      axisLabel: { color: '#6e6e73' } },
    series: [{
      type: 'bar', barWidth: '50%', borderRadius: [0,6,6,0],
      label: { show: true, position: 'right' },
      data: [
        { value: 30, itemStyle: { color: CHART_COLORS[2] } },
        { value: 93, itemStyle: { color: CHART_COLORS[1] } },
        { value: 38, itemStyle: { color: CHART_COLORS[3] } },
        { value: 2500, itemStyle: { color: CHART_COLORS[5] } },
        { value: 283, itemStyle: { color: CHART_COLORS[0] } },
      ],
    }],
  });
}

/* ===== 数据加载模块 ===== */

const DATA_BASE = '../../data/processed';

async function loadData() {
  // 优先使用内嵌数据（支持直接双击打开）
  if (window.__EMBEDDED_DATA__) {
    console.log('Using embedded data');
    return window.__EMBEDDED_DATA__;
  }

  // 回退到 fetch（需 HTTP 服务器）
  async function loadJSON(filename) {
    const url = `${DATA_BASE}/${filename}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Failed to load ${filename}: HTTP ${resp.status}`);
    return resp.json();
  }

  try {
    const [indicators, comparison, assessment] = await Promise.all([
      loadJSON('indicators.json'),
      loadJSON('comparison.json'),
      loadJSON('assessment.json'),
    ]);
    return { indicators, comparison, assessment };
  } catch (err) {
    console.error('Data loading failed:', err);
    throw err;
  }
}

/* ===== 数据加载模块 ===== */

const DATA_BASE = '../../data/processed';

async function loadJSON(filename) {
  const url = `${DATA_BASE}/${filename}`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`Failed to load ${filename}: HTTP ${resp.status}`);
  return resp.json();
}

async function loadData() {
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

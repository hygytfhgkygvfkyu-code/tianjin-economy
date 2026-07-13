/* ===== 工具函数 ===== */

/** 格式化大数字：18024.32 → "18,024.32" */
function formatNumber(val) {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'string') {
    // 已经是格式化后的文字（如"约 2.2 万亿元"、"是"等）
    if (isNaN(parseFloat(val))) return val;
    val = parseFloat(val);
  }
  if (isNaN(val)) return '—';
  const parts = val.toFixed(2).split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  // 去掉尾部多余的零
  if (parts[1] === '00') return parts[0];
  if (parts[1].endsWith('0')) return parts[0] + '.' + parts[1].replace(/0+$/, '');
  return parts.join('.');
}

/** 趋势箭头 */
function formatTrend(val, trend) {
  if (!trend && typeof val === 'number' && val > 0) trend = 'up';
  if (!trend && typeof val === 'number' && val < 0) trend = 'down';
  const map = { up: '↑', down: '↓', flat: '→' };
  const cls = { up: 'trend-up', down: 'trend-down', flat: 'trend-flat' };
  return `<span class="${cls[trend] || ''}">${map[trend] || ''}</span>`;
}

/** 置信度标签 HTML */
function confidenceTag(level) {
  const cls = { '高': 'tag-high', '中': 'tag-mid', '低': 'tag-low', '缺失': 'tag-missing' };
  return `<span class="tag ${cls[level] || 'tag-missing'}">${level}</span>`;
}

/** 评级徽章颜色类 */
function ratingClass(rating) { return `rating-${rating}`; }

/** 评级描述 */
function ratingLabel(rating) {
  const map = { A: '优质', B: '良好', C: '一般', D: '关注', E: '预警' };
  return map[rating] || rating;
}

/** 生成对比标签 */
function vsLabel(vsResult) {
  if (!vsResult) return '';
  if (vsResult === '优于') return '<span class="tag tag-positive">优于</span>';
  if (vsResult === '劣于') return '<span class="tag tag-negative">劣于</span>';
  if (vsResult === '持平') return '<span class="tag" style="background:#f0f0f2;color:#aeaeb2">持平</span>';
  return '';
}

/** 截断过长文字 */
function truncate(str, max) {
  if (!str || typeof str !== 'string') return str || '';
  return str.length > max ? str.slice(0, max) + '...' : str;
}

/** 判断是否是"越低越好"的指标 */
function isLowerBetter(iid) {
  const ids = ['L1_INC_003', 'L3_POP_001', 'L3_RSC_004', 'L3_DBT_001', 'L3_DBT_002'];
  return ids.includes(iid);
}

/** 从 indicators.json 的 value 生成适合展示的字符串 */
function displayValue(val, unit) {
  if (val === null || val === undefined) return '<span class="cell-missing">数据暂缺</span>';
  if (typeof val === 'string') return val;
  if (typeof val === 'number') {
    const s = formatNumber(val);
    return unit ? `${s} ${unit}` : s;
  }
  return String(val);
}

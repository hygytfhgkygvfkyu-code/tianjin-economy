/* ===== DOM 渲染模块 ===== */

// 全局数据引用（由 main.js 设置）
let DATA = null;

function setData(d) { DATA = d; }

/* ----- 基础工厂函数 ----- */

/** 指标卡片 */
function createCard(ind) {
  const val = ind.value;
  const isMissing = val === null || val === undefined;
  const displayVal = isMissing ? '—' : formatNumber(val);
  const trend = ind.trend || '';
  const trendIcon = trend ? formatTrend(null, trend) : '';

  return `
    <div class="indicator-card">
      <div class="card-label">${ind.name}</div>
      <div class="card-value">${displayVal}<span class="card-unit">${isMissing ? '' : ind.unit}</span></div>
      <div class="card-meta">
        ${trendIcon}
        ${ind.note ? `<span style="font-size:12px;color:var(--color-text-tertiary)">${truncate(ind.note, 40)}</span>` : ''}
        ${confidenceTag(ind.confidence || '缺失')}
      </div>
    </div>`;
}

/** 数据表格 */
function createTable(indicators, title) {
  const rows = indicators.map(ind => {
    const val = ind.value;
    const isMissing = val === null || val === undefined;
    const display = isMissing ? '<span class="cell-missing">数据暂缺</span>' : displayValue(val, '');
    const source = ind.source || '';
    return `
      <tr>
        <td>${ind.name}</td>
        <td>${display}</td>
        <td>${ind.unit}</td>
        <td>${confidenceTag(ind.confidence || '缺失')}</td>
      </tr>`;
  }).join('');

  return `
    <div class="section-block">
      ${title ? `<h3>${title}</h3>` : ''}
      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>指标名称</th><th>数值</th><th>单位</th><th>置信度</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="table-source">来源：${indicators[0]?.source || '天津统计年鉴2025'}</div>
    </div>`;
}

/** 研判结论框 */
function createAssessmentBox(title, highlights, risks, text) {
  const hTags = (highlights || []).map(h => `<span class="tag-item highlight">✓ ${h}</span>`).join('');
  const rTags = (risks || []).map(r => `<span class="tag-item risk">⚠ ${r}</span>`).join('');

  return `
    <div class="assessment-box">
      <div class="assess-title">◆ ${title}</div>
      ${text ? `<div class="assess-text">${text}</div>` : ''}
      <div class="assess-tags">
        ${hTags}${rTags}
      </div>
    </div>`;
}

/** section 容器 */
function createSection(id, title, subtitle, content) {
  return `
    <div class="section-block" id="${id}">
      ${title ? `<h3>${title}</h3>` : ''}
      ${subtitle ? `<div class="section-desc">${subtitle}</div>` : ''}
      ${content}
    </div>`;
}

/* ----- Overview 渲染 ----- */

function renderOverview() {
  const assessment = DATA.assessment;
  const indicators = DATA.indicators;
  const L1 = indicators.layers.layer1_核心总量.sections;

  // 选取 8 个核心指标
  const picks = [
    findIndicator(L1, 'L1_ECO_001'),  // GDP
    findIndicator(L1, 'L1_ECO_002'),  // 增速
    findIndicator(L1, 'L1_ECO_003'),  // 人均GDP
    findIndicator(L1, 'L1_POP_001'),  // 常住人口
    findIndicator(L1, 'L1_FIN_001'),  // 财政收入
    findIndicator(L1, 'L1_INC_001'),  // 城镇居民收入
    findIndicator(L1, 'L1_DMD_001'),  // 消费品零售
    findIndicator(L1, 'L1_DMD_004'),  // 进出口
  ].filter(Boolean);

  const cardsHTML = picks.map(ind => createCard(ind)).join('');

  const rating = assessment.overall_rating;
  const ratingCls = ratingClass(rating);
  const strengthsHTML = (assessment.strengths || []).map(s => `<span class="tag tag-positive">${s.slice(0, 12)}</span>`).join(' ');
  const risksHTML = (assessment.risks || []).map(r => `<span class="tag tag-negative">${r.slice(0, 12)}</span>`).join(' ');

  return `
    <div class="hero-area">
      <div class="hero-badge ${ratingCls}">${rating}</div>
      <div style="font-size:13px;color:var(--color-text-tertiary);margin-bottom:16px">总体评级 · ${ratingLabel(rating)}</div>
      <h1 class="hero-title">${indicators.meta.region}经济综合分析</h1>
      <p class="hero-subtitle">
        ${assessment.county_type} · ${assessment.development_stage} · 评级 ${rating}（${assessment.rating_score}/100分）
      </p>
      <div class="hero-strengths">${strengthsHTML}</div>
      <div class="hero-risks" style="margin-bottom:32px">${risksHTML}</div>
      <div class="card-grid cols-4">${cardsHTML}</div>
      <div class="chart-row single">
        <div class="chart-container full-width" id="chart-overview-gdp" style="min-height:320px"></div>
      </div>
    </div>`;
}

/* ----- 工具函数 ----- */

/** 从 sections 中按 id 查找指标 */
function findIndicator(sections, iid) {
  for (const sec of Object.values(sections)) {
    for (const ind of sec.indicators) {
      if (ind.id === iid) return ind;
    }
  }
  return null;
}

/** 收集一层中所有指标（展平） */
function flattenIndicators(sections) {
  const result = [];
  for (const [secName, sec] of Object.entries(sections)) {
    for (const ind of sec.indicators) {
      result.push({ ...ind, _section: secName });
    }
  }
  return result;
}

/** 生成图表容器 HTML */
function chartContainer(id, title) {
  return `
    <div class="chart-container" id="${id}" style="min-height:380px">
      ${title ? `<div class="chart-title">${title}</div>` : ''}
    </div>`;
}

/** 生成指标卡片网格 */
function renderCardGrid(indicators, cols) {
  const cls = cols === 3 ? 'card-grid cols-3' : cols === 2 ? 'card-grid cols-2' : 'card-grid';
  const cards = indicators.map(ind => createCard(ind)).join('');
  return `<div class="${cls}">${cards}</div>`;
}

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
        ${ind.note ? `<div class="card-note">${truncate(ind.note, 80)}</div>` : ''}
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

/* ----- 逐层渲染 ----- */

/** 通用层渲染 */
function renderLayer(layerKey, layerTitle, layerSubtitle, assessmentText) {
  const layer = DATA.indicators.layers[layerKey];
  if (!layer) return '<div class="error-bar">层数据未找到</div>';

  const sections = layer.sections;
  let html = '';

  for (const [secName, secData] of Object.entries(sections)) {
    const indicators = secData.indicators;
    html += `<div class="section-block"><h3>${secName}</h3>`;

    // 按值类型分组：数值→卡片，文字→文本块
    // 每组内有值在前，缺失在后
    const numIndicators = [];
    const textIndicators = [];

    for (const ind of indicators) {
      if (typeof ind.value === 'number') {
        numIndicators.push(ind);
      } else {
        textIndicators.push(ind);
      }
    }

    // 缺失值排到末尾
    numIndicators.sort((a, b) => {
      if (a.value === null && b.value !== null) return 1;
      if (a.value !== null && b.value === null) return -1;
      return 0;
    });

    // 数值指标 → 卡片网格
    if (numIndicators.length > 0) {
      html += renderCardGrid(numIndicators);
    }

    // 文字指标 → 文本块（有值在前，缺失在后）
    textIndicators.sort((a, b) => {
      if (a.value === null && b.value !== null) return 1;
      if (a.value !== null && b.value === null) return -1;
      return 0;
    });

    for (const ind of textIndicators) {
      if (ind.value !== null && ind.value !== undefined) {
        html += `<div class="text-value"><strong>${ind.name}</strong>：${String(ind.value)}</div>`;
      } else {
        html += `<div class="text-value text-value-missing"><strong>${ind.name}</strong>：数据暂缺</div>`;
      }
    }

    html += '</div>';
  }

  // 研判结论
  html += createAssessmentBox(`${layerTitle}研判`, [], [], assessmentText);

  // 核心指标解读
  const layerNum = parseInt(layerKey.match(/\d+/)[0]);
  const analyses = CORE_ANALYSES[`layer${layerNum}`];
  if (analyses && analyses.length > 0) {
    html += '<div class="analysis-section"><h3>核心指标解读</h3>';
    analyses.forEach((a, i) => {
      const isFirst = i === 0;
      html += `
        <details class="analysis-item" ${isFirst ? 'open' : ''}>
          <summary class="analysis-header">
            <span class="analysis-name">${a.name}</span>
            <span class="analysis-value">${a.val}</span>
          </summary>
          <div class="analysis-body">
            <div class="analysis-sig"><strong>分析作用：</strong>${a.sig}</div>
            <div class="analysis-judge"><strong>天津判断：</strong>${a.judge}</div>
          </div>
        </details>`;
    });
    html += '</div>';
  }

  return html;
}

const LAYER_ASSESSMENTS = {
  layer1: '经济体量处于全国城市第12位，人均GDP 13.21万元高于全国均值。财政自给率58.8%处于中等水平，人口净流入169万支撑总量稳定，但自然增长率-1.97‰已进入负增长阶段。消费增速受统计口径修订影响为负，实际消费市场基本平稳。',
  layer2: '三二一产业结构(1.6:34.5:63.9)，服务业主导特征显著。12条重点产业链体系完整，工业利润同比增长7.8%，制造业投资增长12.7%为投资核心拉动力。一产就业占比极低与产值占比相匹配，无显著农业隐性失业。高新技术企业突破1.2万家，数字经济占GDP 7.2%。',
  layer3: '税收占比76%处于健康区间，但土地出让收入连续三年下行(612→546→476亿)。法定债务率约320%偏高，城投有息负债/GDP约112%，化债为当前财政首要任务。深度老龄化(65岁以上20.47%)是中长期最大隐忧。R&D占GDP 3.44%全国领先，技术合同成交额1862.5亿(+15.2%)创新转化活跃。',
  layer4: '43个省级以上开发区工业产值占全市规上80%，产业集聚效应显著。1060个重点项目总投资2.01万亿，年度计划投资2465.78亿创历年新高。高铁覆盖14个行政区，天津港货物吞吐量5.79亿吨为北方最大港口。专精特新"小巨人"283家，A股上市公司71家总市值1.47万亿。',
  layer5: '三甲医院30家、千人床位5.37张，公共服务设施完善。5G乡级以上全覆盖、千兆宽带全覆盖，新基建水平全国前列。本科30所+高职26所在校生71万，高校资源丰富。技术人才缺口超16万、毕业生留存率约55%偏低，受北京虹吸效应人才结构性问题突出。',
};


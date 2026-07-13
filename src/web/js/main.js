/* ===== 主入口 ===== */

(async function main() {
  const mainEl = document.getElementById('mainContent');

  // 显示加载状态
  const overviewEl = document.getElementById('overviewContent');
  if (overviewEl) {
    overviewEl.innerHTML = '<div class="loading-bar">正在加载数据...</div>';
  }

  try {
    const data = await loadData();
    setData(data);
    console.log('Data loaded:', {
      indicators: Object.keys(data.indicators.layers).length + ' layers',
      comparisons: data.comparison.comparisons.length + ' comparisons',
      assessment: data.assessment.county_type,
    });
  } catch (err) {
    console.error('Load error:', err);
    if (overviewEl) {
      overviewEl.innerHTML = `<div class="error-bar">数据加载失败：${err.message}。请检查 data/processed/ 目录下 JSON 文件是否完整。</div>`;
    }
    return;
  }

  // 渲染概览
  if (overviewEl) {
    overviewEl.innerHTML = renderOverview();
    // 延迟初始化图表（等 DOM 就位）
    setTimeout(() => {
      try { chartOverviewGDP(); } catch (e) { console.warn('Chart init failed:', e); }
    }, 100);
  }

  // 页脚更新时间
  const footerEl = document.getElementById('footerUpdate');
  if (footerEl && DATA.indicators.meta.updated) {
    footerEl.textContent = `数据更新于 ${DATA.indicators.meta.updated}`;
  }

  // 渲染五层
  const layerConfigs = [
    { key: 'layer1_核心总量', num: 1, title: '第一层：核心总量指标', sub: '县域经济基本面画像 —— 2024年度天津市全市口径' },
    { key: 'layer2_产业结构占比', num: 2, title: '第二层：产业结构占比', sub: '县域经济支柱拆解 —— 识别核心支撑产业与就业载体' },
    { key: 'layer3_发展潜力与风险', num: 3, title: '第三层：发展潜力与风险研判', sub: '可持续性评估 —— 跳出当期数据，判断中长期增长动力与潜在风险' },
    { key: 'layer4_空间格局与产业载体', num: 4, title: '第四层：空间格局与产业载体', sub: '增量落地的承载力 —— 评估承载产业落地的物理空间、通道条件与项目储备' },
    { key: 'layer5_社会发展与人才生态', num: 5, title: '第五层：社会发展与人才生态', sub: '软环境与人力资本评估 —— 公共服务承载力、人才供给质量、供需匹配' },
  ];

  for (const cfg of layerConfigs) {
    const el = document.getElementById(`layer${cfg.num}Sections`);
    if (el) {
      el.innerHTML = renderLayer(cfg.key, cfg.title, cfg.sub, LAYER_ASSESSMENTS[`layer${cfg.num}`]);
    }
  }

  // 各层图表（延迟初始化）
  setTimeout(() => {
    try { chartLayer1GDP(); } catch(e) { console.warn(e); }
    try { chartLayer2Industry(); } catch(e) { console.warn(e); }
    try { chartLayer3Aging(); } catch(e) { console.warn(e); }
    try { chartLayer4Projects(); } catch(e) { console.warn(e); }
  }, 200);

  // 综合研判页
  const assessEl = document.getElementById('assessmentTable');
  if (assessEl) {
    const a = DATA.assessment;
    const ratingCls = ratingClass(a.overall_rating);

    // 五层摘要
    const layerSummaries = [
      {name:'第一层·经济总量', icon:'1', text:'经济体量全国第12位，人均GDP（13.21万元）高于全国均值39%，人口净流入169万支撑劳动力池，但自然增长率-1.97‰已进入负增长阶段。财政自给率58.8%处中游水平，民营经济占比37.6%且增速快于GDP，市场化活力在增强。'},
      {name:'第二层·产业结构', icon:'2', text:'三二一结构（63.9:34.5:1.6），服务业主导但工业底子不弱——12条重点产业链增加值占规上工业82.1%，工业利润率6.57%持续改善。高新企业突破1.2万家、数字经济占GDP 7.2%，产业转型正在加速，制造业投资增长12.7%领跑固定资产投资。'},
      {name:'第三层·潜力风险', icon:'3', text:'税收占比76%处健康区间，但土地出让连续三年下行（612→476亿），财政对土地依赖持续降低。法定债务率约320%偏高是核心风险，化债是当前首要任务。深度老龄化（65岁以上20.47%）是中长期最大隐忧，但R&D占GDP 3.44%全国领先、技术合同成交额1862.5亿（+15.2%），创新驱动特征明显。'},
      {name:'第四层·空间载体', icon:'4', text:'43个省级以上开发区承载全市80%工业产值，产业集聚效应强。1060个重点项目总投资2.01万亿、年度计划投资2465.78亿均创历年新高，增量可见度清晰。专精特新小巨人283家、A股上市公司71家，企业梯度培育体系完整。亩均税收约30万元/亩，与长三角先进园区仍有差距。'},
      {name:'第五层·社会人才', icon:'5', text:'三甲医院约30家、千人床位5.37张，公共服务设施完善。本科30所+高职26所在校生71万，人才供给池充足。但毕业生本地留存率仅约55%受北京虹吸，技术人才缺口超16万，高校王牌专业与产业紧缺方向存在结构性错配，是制约产业升级的关键瓶颈。'},
    ];

    // 维度评估表
    const dimensions = [
      ['经济量级','GDP 18,024亿，全国城市第12位','体量居全国前列',''],
      ['富裕程度','人均GDP 13.21万，高于全国39%','居民收入高于全国均值','城乡差距仍存'],
      ['财政健康','自给率58.8%，税收占比76%','税收质量健康','债务率320%偏高'],
      ['人口趋势','净流入169万，城镇化86%','人口吸引力强','自然增长-1.97‰，深度老龄化'],
      ['产业属性','三产63.9%，12条产业链完整','服务业主导+工业底子不弱','石化占比偏高'],
      ['产业质量','高新企业1.2万家，R&D 3.44%','创新驱动特征明显','战新产业占比无全口径数据'],
      ['集中度风险','12条产业链占82.1%','适度多元，抗风险能力强','石化+装备前两大占比偏高'],
      ['土地依赖','土地出让收入占综合财力14.7%','土地依赖持续降低','土地出让三年连降'],
      ['园区承载力','43个开发区，产值占规上80%','产业集聚效应强','亩均税收与先进园区有差距'],
      ['区位红利','京津冀核心，距京120km/30min','都市圈核心城市','北京虹吸效应显著'],
      ['增长动能','GDP增速5.1%，工业投资+8.7%','制造业投资领跑','消费增速受统计修订影响为负'],
      ['基础设施','三甲30家，5G全覆盖','公共服务设施完善','空气质量73.2%有改善空间'],
      ['人才供给','高校56所在校生71万','人才供给池充足','毕业生留存率55%偏低'],
      ['头部企业','A股71家，总市值1.47万亿','企业梯队完整','制造业利润承压'],
      ['人才匹配','校招起薪7000元/月','工科重合度高','技术人才缺口超16万'],
    ];

    const dimHTML = dimensions.map(([name, status, hl, risk]) => `
      <tr>
        <td class="dim-name">${name}</td>
        <td class="dim-status">${status}</td>
        <td class="dim-hl">${hl ? '✓ '+hl : ''}</td>
        <td class="dim-risk">${risk ? '⚠ '+risk : ''}</td>
      </tr>`).join('');

    // 核心建议
    const suggestions = [
      {title:'加快化债与财政结构优化', text:'债务率约320%是首要风险，建议积极争取化债政策额度，同时加快培育替代财源（数字经济、战新产业税收），降低对土地出让的依赖。'},
      {title:'实施积极应对老龄化战略', text:'65岁以上占比20.47%、劳动年龄人口仅53.4%，建议大力发展银发经济、加快产业自动化改造、适度放宽人才落户政策，缓解劳动力供给压力。'},
      {title:'提高人才留存与供需匹配度', text:'毕业生留存率仅55%、技术人才缺口超16万，建议加强校企定向培养、提高重点产业薪酬竞争力、扩大人才公寓供给，缩小与北京的薪资落差。'},
      {title:'提升园区土地产出效率', text:'亩均税收约30万元/亩与长三角先进园区（50-80万元/亩）差距明显，建议推进"亩均论英雄"改革，淘汰低效用地企业，加大标准厂房供给。'},
    ];

    const sugHTML = suggestions.map(s => `
      <div class="suggest-item">
        <div class="suggest-title">${s.title}</div>
        <div class="suggest-text">${s.text}</div>
      </div>`).join('');

    assessEl.innerHTML = `
      <!-- 板块1: 总体画像 -->
      <div class="assess-hero">
        <div class="hero-badge ${ratingCls}">${a.overall_rating}</div>
        <div style="font-size:13px;color:var(--color-text-tertiary);margin:8px 0">总体评级 · ${ratingLabel(a.overall_rating)} · ${a.rating_score}/100分</div>
        <h2 style="font-size:28px;font-weight:600;margin:8px 0">${a.county_type} · ${a.development_stage}</h2>
        <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:12px">
          ${(a.strengths||[]).map(s=>`<span class="tag tag-positive">✓ ${s.slice(0,24)}</span>`).join('')}
          ${(a.risks||[]).map(r=>`<span class="tag tag-negative">⚠ ${r.slice(0,24)}</span>`).join('')}
        </div>
      </div>

      <!-- 板块2: 五层摘要 -->
      <div class="analysis-section" style="margin-top:var(--space-xl)">
        <h3>五层研判摘要</h3>
        ${layerSummaries.map(ls => `
          <details class="analysis-item" open>
            <summary class="analysis-header">
              <span class="analysis-name">${ls.name}</span>
            </summary>
            <div class="analysis-body">
              <div class="analysis-judge">${ls.text}</div>
            </div>
          </details>
        `).join('')}
      </div>

      <!-- 板块3: 15维度评估表 -->
      <div class="analysis-section" style="margin-top:var(--space-xl)">
        <h3>15 维度综合评估</h3>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>维度</th><th>现状</th><th>亮点</th><th>风险</th></tr>
            </thead>
            <tbody>${dimHTML}</tbody>
          </table>
        </div>
      </div>

      <!-- 板块4: 核心建议 -->
      <div class="analysis-section" style="margin-top:var(--space-xl)">
        <h3>发展建议</h3>
        ${sugHTML}
      </div>`;
  }

  // 数据来源页
  const sourcesEl = document.getElementById('sourcesTable');
  if (sourcesEl) {
    const layers = DATA.indicators.layers;
    let srcHTML = '<table class="data-table"><thead><tr><th>层级</th><th>指标数</th><th>已填充</th><th>覆盖率</th></tr></thead><tbody>';
    for (const [lk, l] of Object.entries(layers)) {
      let filled = 0, total = 0;
      for (const s of Object.values(l.sections)) {
        for (const ind of s.indicators) { total++; if (ind.value !== null) filled++; }
      }
      srcHTML += `<tr><td>${l.title}</td><td>${total}</td><td>${filled}</td><td>${(filled/total*100).toFixed(1)}%</td></tr>`;
    }
    srcHTML += '</tbody></table>';
    sourcesEl.innerHTML = srcHTML;
  }

  console.log('Overview rendered successfully');
})();

/* ----- 导航交互 ----- */
document.addEventListener('DOMContentLoaded', () => {
  // 移动端汉堡菜单
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
  }
  // 点击导航项关闭菜单
  links?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => links.classList.remove('open'));
  });

  // 导航高亮（IntersectionObserver）
  const navLinks = document.querySelectorAll('#navLinks a');
  const sections = document.querySelectorAll('section[id]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => observer.observe(s));

  // 回到顶部
  const btn = document.getElementById('backToTop');
  if (btn) {
    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 500);
    });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // 暗色模式
  const themeBtn = document.getElementById('themeToggle');
  const themeIcon = themeBtn?.querySelector('.theme-icon');
  if (themeBtn) {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      if (themeIcon) themeIcon.textContent = '☀️';
    }
    themeBtn.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      document.documentElement.setAttribute('data-theme', isDark ? '' : 'dark');
      localStorage.setItem('theme', isDark ? 'light' : 'dark');
      if (themeIcon) themeIcon.textContent = isDark ? '🌙' : '☀️';
    });
  }
});

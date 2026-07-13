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
    assessEl.innerHTML = `
      <div class="assessment-box">
        <div class="assess-title">◆ 综合研判结论</div>
        <div class="assess-text">${a.county_type} · ${a.development_stage}</div>
        <div class="assess-tags">
          ${(a.strengths||[]).map(s=>`<span class="tag-item highlight">✓ ${s.slice(0,20)}</span>`).join('')}
          ${(a.risks||[]).map(r=>`<span class="tag-item risk">⚠ ${r.slice(0,20)}</span>`).join('')}
        </div>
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

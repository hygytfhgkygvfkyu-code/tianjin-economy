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

    // 就业指南
    const industryRank = [
      {tier:'第一档', color:'#0071e3', items:[
        {name:'信息技术 / 软件 / 数字经济', why:'软件业收入3508亿（+12.5%）、数字经济占GDP 7.2%，增速最快，信创产业（飞腾、麒麟、曙光等链主）是国家级战略布局', salary:'研发岗15-30万，校招起薪8000-12000元'},
        {name:'生物医药', why:'增加值增速+10.5%，凯莱英等龙头利润率领先，高技术制造业核心赛道，产业园区集中（滨海高新区、经开区）', salary:'研发岗15-25万，质检/工艺岗10-15万'},
      ]},
      {tier:'第二档', color:'#5856d6', items:[
        {name:'航空航天', why:'空客A320总装线、中航直升机等链主企业，国家战略产业，天津为中国航空航天重要基地之一', salary:'技术岗12-20万，工程师10-18万'},
        {name:'汽车制造（新能源方向）', why:'天津最大制造业集群，一汽丰田/一汽-大众/长城汽车三大整车厂，营收2693亿，新能源汽车转型带来新岗位', salary:'工程师10-18万，技术工8-12万'},
        {name:'装备制造 / 电气工程', why:'增加值占规上工业33.7%，体量最大、技改投资+15.1%，自动化工程师需求旺盛', salary:'技术岗8-15万，高级技师12万+'},
      ]},
      {tier:'第三档', color:'#34c759', items:[
        {name:'石油化工', why:'产值4500亿全市最大产业，中海油/中石化/渤化等央企，传统但稳定，适合求稳', salary:'工程师10-15万，操作岗8-12万'},
        {name:'现代服务业（金融/商务/物流）', why:'租赁商务服务+17.4%、物流园区43个、天津港吞吐5.79亿吨，港口经济和金融服务提供大量白领岗位', salary:'中位数约7.7万/年，金融岗15万+'},
      ]},
      {tier:'第四档', color:'#ff9f0a', items:[
        {name:'文旅 / 商贸 / 电商', why:'旅游收入+32.3%、2.61亿人次，直播电商零售额435.7亿（+29.3%），弹性大、门槛适中、创业机会多', salary:'基层5-8万，管理层及电商运营10-15万'},
      ]},
    ];

    const industryHTML = industryRank.map(rank => `
      <div class="industry-tier">
        <div class="tier-badge" style="background:${rank.color}">${rank.tier}</div>
        <div class="tier-items">
          ${rank.items.map(item => `
            <div class="industry-item">
              <div class="industry-name">${item.name}</div>
              <div class="industry-why">${item.why}</div>
              <div class="industry-salary">💰 ${item.salary}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');

    // 核心建议
    const suggestions = [
      {title:'加快化债与财政结构优化', text:'债务率约320%是首要风险，建议积极争取化债政策额度，同时加快培育替代财源（数字经济、战新产业税收），降低对土地出让的依赖。'},
      {title:'实施积极应对老龄化战略', text:'65岁以上占比20.47%、劳动年龄人口仅53.4%，建议大力发展银发经济、加快产业自动化改造、适度放宽人才落户政策，缓解劳动力供给压力。'},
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

      <!-- 板块4: 就业指南 -->
      <div class="analysis-section" style="margin-top:var(--space-xl)">
        <h3>就业指南 · 天津重点行业梯度排序</h3>
        <p class="section-subtitle">基于产业数据、薪资调查和企业招聘需求综合排序。紧缺专业 TOP5：集成电路、航空航天、电气工程自动化、生物医药、软件与信息技术（技术人才缺口超 16 万）。</p>
        ${industryHTML}
        <div class="employment-tips">
          <h4>给大学生的务实建议</h4>
          <div class="tip-item"><strong>1. 找准赛道：</strong>第一档和第二档行业是天津当前增长最快、待遇最好的方向，对应12条重点产业链。紧缺专业TOP5与这些行业高度重合，选对专业等于选对未来。校企合作项目3000+个（订单班/产业学院），在校期间就可以通过这些渠道提前锁定方向。</div>
          <div class="tip-item"><strong>2. 主动弥补专业错配：</strong>天津高校王牌专业（化工、化学、材料、临床、纺织）与产业最急需方向（集成电路、航空航天、软件）存在结构性错配。如果自己的专业不在紧缺方向，建议选修相关课程、参加产业实训、考取行业认证，不要只靠学校课程。</div>
          <div class="tip-item"><strong>3. 务实看待天津 vs 北京：</strong>本科起薪7000元/月在天津过得不错（租房成本约为北京的1/3），但高端岗位3-5年后与北京差距可能拉大到30-50%。建议"天津起步积累经验→2-3年后评估是否向北京或长三角跳"的路径，或者选择天津的央企/国企/链主企业获取稳定成长。</div>
          <div class="tip-item"><strong>4. 关注链主企业及其生态圈：</strong>12条重点产业链均认定了核心链主企业（飞腾/麒麟/曙光→信创，一汽丰田/长城→汽车，空客→航空，中海油/中石化→石化，凯莱英→医药）。链主企业不仅待遇好，其上下游配套企业也构成庞大的就业生态圈，是求职的首选目标。</div>
        </div>
      </div>

      <!-- 板块5: 高考志愿参考 -->
      <div class="analysis-section" style="margin-top:var(--space-xl)">
        <h3>高考志愿参考 · 天津产业 × 专业 × 院校</h3>
        <p class="section-subtitle">基于12条重点产业链紧缺方向和天津高校学科评估结果，给高考生的志愿填报建议。四年后毕业时，天津制造业投资增速12.7%、技改投资+15.1%、数字经济+12.5%——这些产业不是在收缩而是在扩张。</p>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>产业方向</th><th>推荐专业</th><th>天津强势院校</th><th>就业前景</th></tr>
            </thead>
            <tbody>
              <tr><td class="dim-name">信创 / 软件</td><td>计算机科学、软件工程、人工智能、信息安全</td><td>天大(A-)、南开(B+)、天工大</td><td class="dim-hl">★ 紧缺，软件业增速12.5%</td></tr>
              <tr><td class="dim-name">集成电路</td><td>微电子、电子科学与技术、集成电路设计</td><td>天大、南开</td><td class="dim-hl">★ 紧缺TOP1，缺口超16万</td></tr>
              <tr><td class="dim-name">生物医药</td><td>药学、生物工程、临床医学、生物医学工程</td><td>天医大(双一流)、天大、南开</td><td class="dim-hl">★ 紧缺，增加值+10.5%</td></tr>
              <tr><td class="dim-name">航空航天</td><td>飞行器设计、自动化、机械工程、材料</td><td>天大、中国民航大学</td><td class="dim-hl">★ 紧缺，国家战略产业</td></tr>
              <tr><td class="dim-name">电气 / 装备</td><td>电气工程、机械制造、自动化、测控</td><td>天大(A-)、天工大</td><td>● 需求量大，体量最大（占规上33.7%）</td></tr>
              <tr><td class="dim-name">化工 / 材料</td><td>化学工程（天大A+全国顶尖）、材料科学</td><td>天大(A+)、天工大</td><td>● 传统强项，就业稳定</td></tr>
              <tr><td class="dim-name">新能源</td><td>新能源科学、储能、电力电子</td><td>天大、天工大</td><td class="dim-hl">★ 新兴方向，充电桩7.5万+</td></tr>
              <tr><td class="dim-name">数字经济 / 电商</td><td>电子商务、数据科学、供应链管理</td><td>天大、南开、天财</td><td>● 直播零售+29.3%，创业机会多</td></tr>
            </tbody>
          </table>
        </div>

        <div class="employment-tips">
          <h4>给高考生的务实建议</h4>
          <div class="tip-item"><strong>1. "跟着产业链选专业"：</strong>天津12条重点产业链就是四年后的就业地图。紧缺专业TOP5（集成电路、航空航天、电气自动化、生物医药、软件）对应的产业还在扩张，选对专业=毕业即就业。制造业投资+12.7%、技改投资+15.1%说明这不是短期行情。</div>
          <div class="tip-item"><strong>2. "注意专业错配"：</strong>天津高校化学工程全国顶尖（天大A+），但产业最缺的是集成电路和软件人才。如果目标是留天津就业，不要盲目追学校王牌专业——化工/材料就业面偏传统，集成电路/软件才是高增长赛道。</div>
          <div class="tip-item"><strong>3. "天津读书的性价比"：</strong>天大、南开是985/双一流但录取分低于北上同档次高校（天大614 vs 同济660+），天医大211/双一流临床医学实力强，天津工大/天财等市属院校在本地企业认可度高。本科起薪约7000元/月+租房成本为北京1/3，四年后毕业留在天津经济压力远小于北上。</div>
          <div class="tip-item"><strong>4. "注意留存率这个数字"：</strong>天津高校毕业生本地留存率约55%，近半流向北京和长三角。这意味着如果能选对紧缺专业+留在天津，竞争反而比北上小——因为大量同届毕业生去了北京，天津本地优质岗位反而缺人（技术人才缺口超16万就是证据）。</div>
        </div>
      </div>

      <!-- 板块6: 发展建议 -->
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

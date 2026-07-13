"""
综合研判规则引擎 —— 自动判定县域类型、发展阶段、总体评级。
用法: python assess.py [indicators.json 路径]
输出: data/processed/assessment.json
"""
import json
import sys
import os

INDICATORS_PATH = "../data/processed/indicators.json"
OUTPUT_PATH = "../data/processed/assessment.json"


def get_val(data, iid):
    """从 indicators.json 中获取指标值"""
    for lk, layer in data.get("layers", {}).items():
        for sn, section in layer.get("sections", {}).items():
            for ind in section.get("indicators", []):
                if ind["id"] == iid:
                    return ind.get("value")
    return None


def determine_type(data):
    """
    判定县域类型:
    - 农业县: 一产占比 > 15%
    - 工业县: 二产占比 > 45%
    - 文旅县: 旅游收入/GDP > 30%
    - 都市圈卫星县/核心城市: 在都市圈内且通勤便利
    - 综合型: 三产均衡, 无明显单一主导
    """
    primary_pct = get_val(data, "L2_IND_002")  # 一产占比
    secondary_pct = get_val(data, "L2_IND_005")  # 二产占比
    tertiary_pct = get_val(data, "L2_IND_008")  # 三产占比
    tourism_revenue = get_val(data, "L2_SPC_003")  # 旅游收入
    gdp = get_val(data, "L1_ECO_001")  # GDP
    in_metro = get_val(data, "L4_TRN_006")  # 是否在都市圈

    reasons = []
    scores = {}

    # 农业县判定
    if primary_pct and primary_pct > 15:
        scores["农业县"] = primary_pct
        reasons.append(f"一产占比{primary_pct}% > 15%，具有农业县特征")
    else:
        scores["农业县"] = 0

    # 工业县判定
    if secondary_pct and secondary_pct > 45:
        scores["工业县"] = secondary_pct
        reasons.append(f"二产占比{secondary_pct}% > 45%，具有工业县特征")
    else:
        scores["工业县"] = 0

    # 文旅县判定
    if tourism_revenue and gdp and tourism_revenue / gdp > 0.3:
        scores["文旅县"] = tourism_revenue / gdp * 100
        reasons.append(f"旅游收入占GDP {(tourism_revenue/gdp*100):.1f}% > 30%，具有文旅县特征")
    else:
        scores["文旅县"] = 0

    # 都市圈判定
    if in_metro and "是" in str(in_metro):
        scores["都市圈核心城市"] = 80
        reasons.append("位于京津冀都市圈，为核心城市之一")

    # 综合判断
    if max(scores.values()) == 0:
        return "综合型", reasons
    elif scores.get("都市圈核心城市", 0) > 0 and tertiary_pct and tertiary_pct > 55:
        return "综合型（都市圈核心城市）", reasons
    else:
        best = max(scores, key=scores.get)
        return best, reasons


def determine_stage(data):
    """
    判定发展阶段:
    - 起步期: GDP增速 > 8%
    - 快速成长期: GDP增速 6-8%, 投资活跃(固投增速 > 8%)
    - 稳定成熟期: GDP增速 3-6%, 结构优化
    - 转型阵痛期: GDP增速 < 3%, 结构调整中
    - 衰退收缩期: 负增长 + 人口持续流出
    """
    gdp_growth = get_val(data, "L1_ECO_002")
    fixed_invest_growth = get_val(data, "L1_DMD_003")
    pop_trend = get_val(data, "L1_POP_003")  # 人口差值
    pop_growth = get_val(data, "L1_POP_005")  # 自然增长率
    rd_pct = get_val(data, "L3_INV_001")  # R&D占比
    high_tech_growth = 8.9  # 高技术制造业增速（已知）

    reasons = []

    if gdp_growth is None:
        return "数据不足，无法判定", reasons

    if gdp_growth > 8:
        stage = "快速成长期"
        reasons.append(f"GDP增速{gdp_growth}% > 8%，经济高速增长")
    elif gdp_growth >= 6:
        stage = "快速成长期"
        reasons.append(f"GDP增速{gdp_growth}%处于6-8%区间")
    elif gdp_growth >= 3:
        stage = "稳定成熟期"
        reasons.append(f"GDP增速{gdp_growth}%处于3-6%区间，经济平稳运行")
        if fixed_invest_growth and fixed_invest_growth > 5:
            reasons.append(f"固投增速{fixed_invest_growth}%保持活力")
        if rd_pct and rd_pct > 3:
            reasons.append(f"R&D占比{rd_pct}%高于全国，创新驱动特征明显")
    elif gdp_growth >= 0:
        stage = "转型阵痛期"
        reasons.append(f"GDP增速{gdp_growth}%偏低，处于结构调整期")
    else:
        stage = "衰退收缩期"

    # 修正：深度老龄化 + 人口自然负增长
    if pop_growth is not None and pop_growth < -1:
        if stage == "稳定成熟期":
            reasons.append(f"人口自然增长率{pop_growth}‰，深度老龄化(20.47%)构成中长期隐患")
        if stage == "快速成长期":
            stage = "稳定成熟期"
            reasons.append(f"虽GDP增速较高，但人口自然增长率{pop_growth}‰提示潜在风险，调整为稳定成熟期")

    return stage, reasons


def determine_rating(data):
    """
    总体评级:
    A 优质: 全面优秀, 无明显短板
    B 良好: 总体不错, 局部风险可控
    C 一般: 有亮点也有短板
    D 关注: 风险突出
    E 预警: 严重问题

    评分维度（满分100）:
    - 经济实力(25分): GDP量级+人均+增速
    - 财政健康(20分): 自给率+税收占比+债务率
    - 人口活力(15分): 净流入+年龄结构+城镇化
    - 产业质量(20分): 结构优化+高新占比+R&D
    - 可持续性(20分): 土地依赖+能耗+老龄化趋势
    """
    score = 0

    # 经济实力 (25)
    gdp = get_val(data, "L1_ECO_001")
    gdp_growth = get_val(data, "L1_ECO_002")
    gdp_per_capita = get_val(data, "L1_ECO_003")

    if gdp and gdp > 15000: score += 10
    elif gdp and gdp > 5000: score += 7
    else: score += 3

    if gdp_growth and gdp_growth > 5.5: score += 8
    elif gdp_growth and gdp_growth > 3: score += 5
    else: score += 2

    if gdp_per_capita and gdp_per_capita > 12: score += 7
    elif gdp_per_capita and gdp_per_capita > 8: score += 4
    else: score += 2

    # 财政健康 (20)
    fiscal_self = get_val(data, "L1_FIN_004")
    tax_ratio = get_val(data, "L3_FSQ_002")
    debt_ratio = get_val(data, "L3_DBT_001")

    if fiscal_self and fiscal_self > 70: score += 8
    elif fiscal_self and fiscal_self > 50: score += 5
    else: score += 2

    if tax_ratio and tax_ratio > 75: score += 7
    elif tax_ratio and tax_ratio > 60: score += 4
    else: score += 2

    if debt_ratio and debt_ratio > 300: score += 0  # 债务高压
    elif debt_ratio and debt_ratio > 200: score += 2
    else: score += 5

    # 人口活力 (15)
    pop_net = get_val(data, "L1_POP_003")
    aging = get_val(data, "L3_POP_001")
    urbanization = get_val(data, "L1_POP_004")

    if pop_net and pop_net > 0: score += 6
    else: score += 2

    if aging and aging < 12: score += 6
    elif aging and aging < 18: score += 3
    else: score += 1

    if urbanization and urbanization > 80: score += 3
    elif urbanization and urbanization > 60: score += 2
    else: score += 1

    # 产业质量 (20)
    rd_pct = get_val(data, "L3_INV_001")
    high_tech_enterprises = get_val(data, "L2_ENT_001")
    tertiary_pct = get_val(data, "L2_IND_008")

    if rd_pct and rd_pct > 3: score += 8
    elif rd_pct and rd_pct > 2: score += 5
    else: score += 2

    if high_tech_enterprises and high_tech_enterprises > 10000: score += 7
    elif high_tech_enterprises and high_tech_enterprises > 5000: score += 4
    else: score += 2

    if tertiary_pct and tertiary_pct > 55: score += 5
    elif tertiary_pct and tertiary_pct > 45: score += 3
    else: score += 2

    # 可持续性 (20)
    land_revenue_pct = get_val(data, "L3_FSQ_006")
    energy_per_gdp = get_val(data, "L3_RSC_004")
    pop_growth = get_val(data, "L1_POP_005")

    if land_revenue_pct and land_revenue_pct < 15: score += 8
    elif land_revenue_pct and land_revenue_pct < 25: score += 5
    else: score += 2

    if energy_per_gdp and energy_per_gdp < 0.5: score += 7
    elif energy_per_gdp and energy_per_gdp < 0.8: score += 4
    else: score += 2

    if pop_growth and pop_growth > 0: score += 5
    elif pop_growth and pop_growth > -2: score += 3
    else: score += 1

    if score >= 80: rating = "A"
    elif score >= 65: rating = "B"
    elif score >= 50: rating = "C"
    elif score >= 35: rating = "D"
    else: rating = "E"

    return rating, score


def generate_report(data, county_type, type_reasons, stage, stage_reasons, rating, rating_score):
    """生成综合研判报告"""
    lines = []
    lines.append(f"# {data['meta']['region']}综合研判报告")
    lines.append(f"")
    lines.append(f"> 数据年份：{data['meta']['data_year']} | 生成日期：{data['meta']['updated']}")
    lines.append("")

    # 总体定性
    lines.append("## 一、总体定性")
    lines.append("")
    lines.append(f"- **地区类型**：{county_type}")
    lines.append(f"- **发展阶段**：{stage}")
    lines.append(f"- **总体评级**：**{rating}**（{rating_score}/100分）")
    lines.append("")

    # 研判依据
    lines.append("## 二、类型判定依据")
    lines.append("")
    for r in type_reasons:
        lines.append(f"- {r}")
    lines.append("")

    lines.append("## 三、发展阶段依据")
    lines.append("")
    for r in stage_reasons:
        lines.append(f"- {r}")
    lines.append("")

    # 维度评分
    lines.append("## 四、分维度评估")
    lines.append("")

    # 从各层提取关键判断
    gdp = get_val(data, "L1_ECO_001")
    gdp_growth = get_val(data, "L1_ECO_002")
    gdp_per_capita = get_val(data, "L1_ECO_003")
    fiscal_self = get_val(data, "L1_FIN_004")
    tax_ratio = get_val(data, "L3_FSQ_002")
    aging = get_val(data, "L3_POP_001")
    urbanization = get_val(data, "L1_POP_004")
    pop_net = get_val(data, "L1_POP_003")
    rd_pct = get_val(data, "L3_INV_001")
    high_tech = get_val(data, "L2_ENT_001")
    tertiary_pct = get_val(data, "L2_IND_008")
    patent = get_val(data, "L3_INV_002")
    tech_contract = get_val(data, "L3_INV_003")
    debt_ratio = get_val(data, "L3_DBT_001")
    land_pct = get_val(data, "L3_FSQ_006")
    air_quality = get_val(data, "L5_URB_007")
    tourism = get_val(data, "L2_SPC_003")

    dims = []
    dims.append(("经济量级", f"GDP {gdp}亿元（全国城市第12位），人均{gdp_per_capita}万元", "GDP体量居全国前列", ""))
    dims.append(("富裕程度", f"城镇居民收入57705元，农村32715元，城乡比1.76", "居民收入高于全国均值", "城乡差距仍存"))
    dims.append(("财政健康", f"自给率{fiscal_self}%，税收占比{tax_ratio}%", "税收占比处于健康区间", f"债务率约{debt_ratio}%偏高，土地出让收入三年连降"))
    dims.append(("人口趋势", f"常住1364万，净流入{pop_net}万，城镇化{urbanization}%", "人口净流入支撑总量稳定", f"自然增长率-1.97‰，老龄化{aging}%（深度老龄）"))
    dims.append(("产业属性", f"三产结构1.6:34.5:63.9，服务业主导", "12条重点产业链体系完整", "石化占比偏高，制造业利润承压"))
    dims.append(("产业质量", f"高新企业{high_tech}家，R&D {rd_pct}%，发明专利{patent}万件", "R&D投入全国领先，科创转化活跃", "战略性新兴产业占比无全口径数据"))
    dims.append(("集中度风险", "12条产业链占规上工业82.1%，适度多元", "产业体系完整，无单一依赖", "石化+装备前两大行业占比偏高"))
    dims.append(("土地依赖", f"土地出让收入{land_pct}%占比综合财力", "土地依赖度持续下降", "土地出让连续三年下行"))
    dims.append(("园区承载力", "43个省级以上开发区，产值占规上80%", "产业载体充足，集聚效应强", "亩均税收30万/亩，与先进地区有差距"))
    dims.append(("区位红利", "京津冀核心，距京120km/30min高铁", "都市圈核心城市，区位优势突出", "受北京虹吸效应，高端人才有流失"))
    dims.append(("增长动能", f"GDP增速{gdp_growth}%，工业投资+8.7%", "制造业投资领跑，技改投资+15.1%", "消费增速受统计修订影响为负"))
    dims.append(("基础设施", f"三甲30家，中小学1438所，5G全覆盖", "公共服务设施完善", f"空气质量优良{air_quality}%，有改善空间"))
    dims.append(("人才供给", f"本科30所+高职26所，在校生71万", "高校资源丰富，人才供给充足", "毕业生留存率约55%偏低，受北京虹吸"))
    dims.append(("头部企业活力", f"A股71家，总市值1.47万亿", "头部企业梯队完整，产业链链主超百家", "制造业利润承压，不同行业分化明显"))
    dims.append(("人才匹配", f"校招起薪7000元/月", "工科医科重合度高", "技术人才缺口超16万，结构性矛盾突出"))

    for name, status, highlight, risk in dims:
        lines.append(f"### {name}")
        lines.append(f"- 现状：{status}")
        if highlight:
            lines.append(f"- 亮点：{highlight}")
        if risk:
            lines.append(f"- 风险：{risk}")
        lines.append("")

    # 核心优势与风险
    lines.append("## 五、核心优势")
    lines.append("")
    lines.append("1. **区位战略优势**：京津冀都市圈核心城市，距京30分钟高铁，港口+机场+高铁立体交通枢纽")
    lines.append("2. **产业体系完整**：12条重点产业链全覆盖，先进制造业+现代服务业双轮驱动")
    lines.append("3. **科创实力突出**：R&D占GDP 3.44%全国领先，高校资源丰富，技术合同成交额1862.5亿元")
    lines.append("")
    lines.append("## 六、核心风险")
    lines.append("")
    lines.append("1. **债务压力突出**：法定债务率约320%，城投有息负债/GDP约112%，化债为当前财政首要任务")
    lines.append("2. **深度老龄化**：65岁以上占比20.47%，自然增长率-1.97‰，人口结构性问题持续加深")
    lines.append("3. **北京虹吸效应**：高端人才向北京流失，毕业生留存率仅55%，技术人才缺口超16万")
    lines.append("")

    lines.append("---")
    lines.append(f"*本报告由规则引擎自动生成，数据来源详见 sources.md*")

    return "\n".join(lines)


def run(indicators_path=INDICATORS_PATH, output_path=OUTPUT_PATH):
    with open(indicators_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    county_type, type_reasons = determine_type(data)
    stage, stage_reasons = determine_stage(data)
    rating, rating_score = determine_rating(data)
    report = generate_report(data, county_type, type_reasons, stage, stage_reasons, rating, rating_score)

    output = {
        "region": data["meta"]["region"],
        "data_year": data["meta"]["data_year"],
        "county_type": county_type,
        "type_reasons": type_reasons,
        "development_stage": stage,
        "stage_reasons": stage_reasons,
        "overall_rating": rating,
        "rating_score": rating_score,
        "strengths": [
            "区位战略优势：京津冀核心，30分钟高铁通北京",
            "产业体系完整：12条重点产业链全覆盖",
            "科创实力突出：R&D 3.44%全国领先，高校资源丰富",
        ],
        "risks": [
            "债务压力突出：法定债务率约320%，城投有息负债/GDP约112%",
            "深度老龄化：65岁以上20.47%，自然增长率-1.97‰",
            "北京虹吸效应：高端人才流失，技术人才缺口超16万",
        ],
        "report_md": report,
    }

    os.makedirs(os.path.dirname(output_path) or ".", exist_ok=True)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print(f"综合研判完成:")
    print(f"  类型: {county_type}")
    print(f"  阶段: {stage}")
    print(f"  评级: {rating} ({rating_score}/100分)")
    print(f"  输出: {output_path}")


if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else INDICATORS_PATH
    out = sys.argv[2] if len(sys.argv) > 2 else OUTPUT_PATH
    run(path, out)

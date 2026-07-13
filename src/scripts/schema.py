"""
指标体系定义 —— 对齐"县域经济综合分析框架"五层结构。
每个指标包含：id, name(中文名), unit, layer, section, description。
"""

INDICATORS = {
    # ===== 第一层：核心总量指标 =====
    # 1.1 经济规模
    "L1_ECO_001": {"name": "地区生产总值（GDP）", "unit": "亿元", "layer": 1, "section": "经济规模", "description": "地区在一定时期内生产活动的最终成果"},
    "L1_ECO_002": {"name": "GDP 同比增速", "unit": "%", "layer": 1, "section": "经济规模", "description": "GDP 与上年同期相比的增长百分比"},
    "L1_ECO_003": {"name": "人均 GDP", "unit": "万元", "layer": 1, "section": "经济规模", "description": "GDP 除以常住人口"},
    "L1_ECO_004": {"name": "GDP 在全省/全市县域中的排名与分位", "unit": "位", "layer": 1, "section": "经济规模", "description": "GDP 在同类地区中的排名"},
    "L1_ECO_005": {"name": "民营经济增加值占 GDP 比重", "unit": "%", "layer": 1, "section": "经济规模", "description": "民营经济贡献度"},

    # 1.2 财政实力
    "L1_FIN_001": {"name": "一般公共预算收入", "unit": "亿元", "layer": 1, "section": "财政实力", "description": "地方财政可用财力"},
    "L1_FIN_002": {"name": "一般公共预算收入同比增速", "unit": "%", "layer": 1, "section": "财政实力", "description": "财政收入增长趋势"},
    "L1_FIN_003": {"name": "一般公共预算支出", "unit": "亿元", "layer": 1, "section": "财政实力", "description": "地方财政支出规模"},
    "L1_FIN_004": {"name": "财政自给率", "unit": "%", "layer": 1, "section": "财政实力", "description": "一般公共预算收入 / 一般公共预算支出"},

    # 1.3 人口底盘
    "L1_POP_001": {"name": "常住人口总量", "unit": "万人", "layer": 1, "section": "人口底盘", "description": "年末常住人口"},
    "L1_POP_002": {"name": "户籍人口总量", "unit": "万人", "layer": 1, "section": "人口底盘", "description": "年末户籍人口"},
    "L1_POP_003": {"name": "常住-户籍人口差值", "unit": "万人", "layer": 1, "section": "人口底盘", "description": "正值净流入，负值外流"},
    "L1_POP_004": {"name": "城镇化率", "unit": "%", "layer": 1, "section": "人口底盘", "description": "城镇常住人口占常住人口比重"},
    "L1_POP_005": {"name": "人口自然增长率", "unit": "‰", "layer": 1, "section": "人口底盘", "description": "出生率减死亡率"},

    # 1.4 居民收入
    "L1_INC_001": {"name": "城镇居民人均可支配收入", "unit": "元", "layer": 1, "section": "居民收入", "description": "城镇居民可自由支配的收入"},
    "L1_INC_002": {"name": "农村居民人均可支配收入", "unit": "元", "layer": 1, "section": "居民收入", "description": "农村居民可自由支配的收入"},
    "L1_INC_003": {"name": "城乡收入比", "unit": "倍", "layer": 1, "section": "居民收入", "description": "城镇居民收入 / 农村居民收入"},

    # 1.5 金融活跃度
    "L1_BNK_001": {"name": "金融机构本外币存款余额", "unit": "亿元", "layer": 1, "section": "金融活跃度", "description": "全社会存款规模"},
    "L1_BNK_002": {"name": "金融机构本外币贷款余额", "unit": "亿元", "layer": 1, "section": "金融活跃度", "description": "全社会贷款规模"},
    "L1_BNK_003": {"name": "存贷比", "unit": "%", "layer": 1, "section": "金融活跃度", "description": "贷款余额 / 存款余额"},

    # 1.6 内需与投资
    "L1_DMD_001": {"name": "社会消费品零售总额", "unit": "亿元", "layer": 1, "section": "内需与投资", "description": "消费品零售市场规模"},
    "L1_DMD_002": {"name": "社会消费品零售总额同比增速", "unit": "%", "layer": 1, "section": "内需与投资", "description": "消费增长趋势"},
    "L1_DMD_003": {"name": "全社会固定资产投资增速", "unit": "%", "layer": 1, "section": "内需与投资", "description": "投资增长趋势"},
    "L1_DMD_004": {"name": "进出口总额", "unit": "亿元", "layer": 1, "section": "内需与投资", "description": "外贸进出口总额"},

    # 1.7 交叉验证
    "L1_CHK_001": {"name": "工业用电量增速", "unit": "%", "layer": 1, "section": "交叉验证", "description": "与 GDP 增速做一致性检验"},
    "L1_CHK_002": {"name": "货运量增速", "unit": "%", "layer": 1, "section": "交叉验证", "description": "公路/铁路货运周转量增速"},

    # ===== 第二层：产业结构占比 =====
    # 2.1 三次产业大盘
    "L2_IND_001": {"name": "第一产业增加值", "unit": "亿元", "layer": 2, "section": "三次产业大盘", "description": "农林牧渔业增加值"},
    "L2_IND_002": {"name": "第一产业占 GDP 比重", "unit": "%", "layer": 2, "section": "三次产业大盘"},
    "L2_IND_003": {"name": "第一产业增速", "unit": "%", "layer": 2, "section": "三次产业大盘"},
    "L2_IND_004": {"name": "第二产业增加值", "unit": "亿元", "layer": 2, "section": "三次产业大盘"},
    "L2_IND_005": {"name": "第二产业占 GDP 比重", "unit": "%", "layer": 2, "section": "三次产业大盘"},
    "L2_IND_006": {"name": "第二产业增速", "unit": "%", "layer": 2, "section": "三次产业大盘"},
    "L2_IND_007": {"name": "第三产业增加值", "unit": "亿元", "layer": 2, "section": "三次产业大盘"},
    "L2_IND_008": {"name": "第三产业占 GDP 比重", "unit": "%", "layer": 2, "section": "三次产业大盘"},
    "L2_IND_009": {"name": "第三产业增速", "unit": "%", "layer": 2, "section": "三次产业大盘"},
    "L2_IND_010": {"name": "三次产业结构比", "unit": "比值", "layer": 2, "section": "三次产业大盘", "description": "格式如 1.6:34.5:63.9"},

    # 2.2 就业结构
    "L2_EMP_001": {"name": "第一产业从业人员占比", "unit": "%", "layer": 2, "section": "就业结构"},
    "L2_EMP_002": {"name": "第二产业从业人员占比", "unit": "%", "layer": 2, "section": "就业结构"},
    "L2_EMP_003": {"name": "第三产业从业人员占比", "unit": "%", "layer": 2, "section": "就业结构"},
    "L2_EMP_004": {"name": "产值-就业结构偏离度", "unit": "百分点", "layer": 2, "section": "就业结构", "description": "产值占比与就业占比的差值"},

    # 2.3 工业细分
    "L2_MFG_001": {"name": "规模以上工业总产值", "unit": "亿元", "layer": 2, "section": "工业细分"},
    "L2_MFG_002": {"name": "规模以上工业总产值增速", "unit": "%", "layer": 2, "section": "工业细分"},
    "L2_MFG_003": {"name": "规上工业企业数量", "unit": "家", "layer": 2, "section": "工业细分"},
    "L2_MFG_004": {"name": "规上工业增加值增速", "unit": "%", "layer": 2, "section": "工业细分"},
    "L2_MFG_005": {"name": "重点行业产值占比 TOP5", "unit": "列表", "layer": 2, "section": "工业细分", "description": "行业名称+占比的列表"},
    "L2_MFG_006": {"name": "制造业占工业总产值比重", "unit": "%", "layer": 2, "section": "工业细分"},
    "L2_MFG_007": {"name": "工业利润总额", "unit": "亿元", "layer": 2, "section": "工业细分"},
    "L2_MFG_008": {"name": "工业利润率", "unit": "%", "layer": 2, "section": "工业细分"},

    # 2.4 市场主体质量
    "L2_ENT_001": {"name": "高新技术企业数量", "unit": "家", "layer": 2, "section": "市场主体质量"},
    "L2_ENT_002": {"name": "高新技术企业占规上工业企业比重", "unit": "%", "layer": 2, "section": "市场主体质量"},
    "L2_ENT_003": {"name": "科技型中小企业数量", "unit": "家", "layer": 2, "section": "市场主体质量"},
    "L2_ENT_004": {"name": "数字经济核心产业增加值", "unit": "亿元", "layer": 2, "section": "市场主体质量"},
    "L2_ENT_005": {"name": "数字经济占 GDP 比重", "unit": "%", "layer": 2, "section": "市场主体质量"},
    "L2_ENT_006": {"name": "战略性新兴产业增加值占 GDP 比重", "unit": "%", "layer": 2, "section": "市场主体质量"},

    # 2.5 特色产业构成
    "L2_SPC_001": {"name": "农业特色主导产业", "unit": "文字", "layer": 2, "section": "特色产业构成"},
    "L2_SPC_002": {"name": "农产品加工转化率", "unit": "%", "layer": 2, "section": "特色产业构成"},
    "L2_SPC_003": {"name": "文旅总收入", "unit": "亿元", "layer": 2, "section": "特色产业构成"},
    "L2_SPC_004": {"name": "文旅总收入增速", "unit": "%", "layer": 2, "section": "特色产业构成"},
    "L2_SPC_005": {"name": "电商交易额", "unit": "亿元", "layer": 2, "section": "特色产业构成"},
    "L2_SPC_006": {"name": "地理标志产品 / 区域公用品牌数量", "unit": "个", "layer": 2, "section": "特色产业构成"},

    # ===== 第三层：发展潜力与风险研判 =====
    # 3.1 财政质量
    "L3_FSQ_001": {"name": "税收收入", "unit": "亿元", "layer": 3, "section": "财政质量"},
    "L3_FSQ_002": {"name": "税收收入占一般公共预算收入比重", "unit": "%", "layer": 3, "section": "财政质量"},
    "L3_FSQ_003": {"name": "非税收入占一般公共预算收入比重", "unit": "%", "layer": 3, "section": "财政质量"},
    "L3_FSQ_004": {"name": "税收占比趋势（近3年）", "unit": "文字", "layer": 3, "section": "财政质量"},
    "L3_FSQ_005": {"name": "土地出让收入", "unit": "亿元", "layer": 3, "section": "财政质量"},
    "L3_FSQ_006": {"name": "土地出让收入占地方综合财力比重", "unit": "%", "layer": 3, "section": "财政质量"},
    "L3_FSQ_007": {"name": "土地出让收入同比变化（近3年）", "unit": "文字", "layer": 3, "section": "财政质量"},

    # 3.2 债务风险
    "L3_DBT_001": {"name": "地方政府债务率", "unit": "%", "layer": 3, "section": "债务风险"},
    "L3_DBT_002": {"name": "城投平台有息负债总额 / GDP", "unit": "%", "layer": 3, "section": "债务风险"},
    "L3_DBT_003": {"name": "债务预警/风险提示标签", "unit": "文字", "layer": 3, "section": "债务风险"},

    # 3.3 产业健康度
    "L3_HLT_001": {"name": "TOP1 核心行业产值占比", "unit": "%", "layer": 3, "section": "产业健康度"},
    "L3_HLT_002": {"name": "TOP2 核心行业产值占比", "unit": "%", "layer": 3, "section": "产业健康度"},
    "L3_HLT_003": {"name": "产业集中度综合判断", "unit": "文字", "layer": 3, "section": "产业健康度", "description": "单一依赖 / 适度多元 / 高度多元"},
    "L3_HLT_004": {"name": "工业投资增速 vs 全社会固投增速", "unit": "文字", "layer": 3, "section": "产业健康度"},
    "L3_HLT_005": {"name": "工业技术改造投资增速", "unit": "%", "layer": 3, "section": "产业健康度"},

    # 3.4 人口结构风险
    "L3_POP_001": {"name": "65 岁以上人口占比", "unit": "%", "layer": 3, "section": "人口结构风险"},
    "L3_POP_002": {"name": "老龄化程度 vs 全国均值", "unit": "文字", "layer": 3, "section": "人口结构风险", "description": "高于 / 持平 / 低于"},
    "L3_POP_003": {"name": "常住人口近5年趋势", "unit": "文字", "layer": 3, "section": "人口结构风险", "description": "持续增长 / 基本持平 / 持续下降"},
    "L3_POP_004": {"name": "劳动年龄人口（16-59岁）占比", "unit": "%", "layer": 3, "section": "人口结构风险"},

    # 3.5 要素约束
    "L3_RSC_001": {"name": "能耗指标余量", "unit": "文字", "layer": 3, "section": "要素约束"},
    "L3_RSC_002": {"name": "碳排放约束水平", "unit": "文字", "layer": 3, "section": "要素约束"},
    "L3_RSC_003": {"name": "建设用地指标余量", "unit": "文字", "layer": 3, "section": "要素约束"},
    "L3_RSC_004": {"name": "单位 GDP 能耗", "unit": "吨标准煤/万元", "layer": 3, "section": "要素约束"},

    # 3.6 创新与研发
    "L3_INV_001": {"name": "全社会研发投入（R&D）占 GDP 比重", "unit": "%", "layer": 3, "section": "创新与研发"},
    "L3_INV_002": {"name": "有效发明专利拥有量", "unit": "件", "layer": 3, "section": "创新与研发"},
    "L3_INV_003": {"name": "技术合同成交额", "unit": "亿元", "layer": 3, "section": "创新与研发"},

    # 3.7 政策规划方向
    "L3_PLC_001": {"name": "当地规划重点产业清单", "unit": "文字", "layer": 3, "section": "政策规划方向"},
    "L3_PLC_002": {"name": "省级/市级对本地产业定位标签", "unit": "文字", "layer": 3, "section": "政策规划方向"},
    "L3_PLC_003": {"name": "近年重大政策红利", "unit": "文字", "layer": 3, "section": "政策规划方向"},

    # ===== 第四层：空间格局与产业载体 =====
    # 4.1 园区平台
    "L4_PRK_001": {"name": "省级及以上开发区/高新区/经开区数量", "unit": "个", "layer": 4, "section": "园区平台"},
    "L4_PRK_002": {"name": "省级及以上开发区名称", "unit": "文字", "layer": 4, "section": "园区平台"},
    "L4_PRK_003": {"name": "园区工业总产值占全县规上工业总产值比重", "unit": "%", "layer": 4, "section": "园区平台"},
    "L4_PRK_004": {"name": "园区主导产业定位", "unit": "文字", "layer": 4, "section": "园区平台"},
    "L4_PRK_005": {"name": "园区亩均税收", "unit": "万元/亩", "layer": 4, "section": "园区平台"},
    "L4_PRK_006": {"name": "园区亩均产值", "unit": "万元/亩", "layer": 4, "section": "园区平台"},
    "L4_PRK_007": {"name": "标准化厂房面积", "unit": "万平方米", "layer": 4, "section": "园区平台"},
    "L4_PRK_008": {"name": "标准化厂房利用率", "unit": "%", "layer": 4, "section": "园区平台"},

    # 4.2 重大项目储备
    "L4_PRJ_001": {"name": "省级重点项目数量", "unit": "个", "layer": 4, "section": "重大项目储备"},
    "L4_PRJ_002": {"name": "省级重点项目总投资额", "unit": "亿元", "layer": 4, "section": "重大项目储备"},
    "L4_PRJ_003": {"name": "省级重点项目年度计划投资", "unit": "亿元", "layer": 4, "section": "重大项目储备"},
    "L4_PRJ_004": {"name": "市级重点项目数量", "unit": "个", "layer": 4, "section": "重大项目储备"},
    "L4_PRJ_005": {"name": "市级重点项目总投资额", "unit": "亿元", "layer": 4, "section": "重大项目储备"},
    "L4_PRJ_006": {"name": "重大项目行业分布", "unit": "文字", "layer": 4, "section": "重大项目储备"},
    "L4_PRJ_007": {"name": "近3年招商引资签约额", "unit": "亿元", "layer": 4, "section": "重大项目储备"},
    "L4_PRJ_008": {"name": "近3年招商引资落地率", "unit": "%", "layer": 4, "section": "重大项目储备"},

    # 4.3 交通区位
    "L4_TRN_001": {"name": "是否通高铁/城际铁路", "unit": "文字", "layer": 4, "section": "交通区位"},
    "L4_TRN_002": {"name": "高铁/城际站点名称及线路", "unit": "文字", "layer": 4, "section": "交通区位"},
    "L4_TRN_003": {"name": "高速公路出入口数量", "unit": "个", "layer": 4, "section": "交通区位"},
    "L4_TRN_004": {"name": "距最近省会/中心城市里程", "unit": "公里", "layer": 4, "section": "交通区位"},
    "L4_TRN_005": {"name": "距最近省会/中心城市车程", "unit": "分钟", "layer": 4, "section": "交通区位"},
    "L4_TRN_006": {"name": "是否在都市圈规划覆盖范围内", "unit": "文字", "layer": 4, "section": "交通区位"},
    "L4_TRN_007": {"name": "距最近港口距离", "unit": "公里", "layer": 4, "section": "交通区位"},
    "L4_TRN_008": {"name": "距最近机场距离", "unit": "公里", "layer": 4, "section": "交通区位"},

    # 4.4 产业主体质量
    "L4_CRP_001": {"name": "国家级专精特新\"小巨人\"企业数量", "unit": "家", "layer": 4, "section": "产业主体质量"},
    "L4_CRP_002": {"name": "省级专精特新企业数量", "unit": "家", "layer": 4, "section": "产业主体质量"},
    "L4_CRP_003": {"name": "制造业单项冠军数量", "unit": "家", "layer": 4, "section": "产业主体质量"},
    "L4_CRP_004": {"name": "上市企业数量（境内）", "unit": "家", "layer": 4, "section": "产业主体质量"},
    "L4_CRP_005": {"name": "上市企业数量（境外）", "unit": "家", "layer": 4, "section": "产业主体质量"},
    "L4_CRP_006": {"name": "上市企业名单", "unit": "列表", "layer": 4, "section": "产业主体质量"},
    "L4_CRP_007": {"name": "IPO 辅导/储备企业数量", "unit": "家", "layer": 4, "section": "产业主体质量"},
    "L4_CRP_008": {"name": "是否有\"链主\"企业或行业龙头落地", "unit": "文字", "layer": 4, "section": "产业主体质量"},

    # ===== 第五层：社会发展与人才生态 =====
    # 5.1 基础设施建设
    # 5.1.1 公共服务设施
    "L5_INF_001": {"name": "三甲医院数量", "unit": "家", "layer": 5, "section": "公共服务设施"},
    "L5_INF_002": {"name": "二甲医院数量", "unit": "家", "layer": 5, "section": "公共服务设施"},
    "L5_INF_003": {"name": "千人床位数", "unit": "张", "layer": 5, "section": "公共服务设施"},
    "L5_INF_004": {"name": "千人执业（助理）医师数", "unit": "人", "layer": 5, "section": "公共服务设施"},
    "L5_INF_005": {"name": "中小学数量", "unit": "所", "layer": 5, "section": "公共服务设施"},
    "L5_INF_006": {"name": "省/市级示范校数量", "unit": "所", "layer": 5, "section": "公共服务设施"},
    "L5_INF_007": {"name": "公共图书馆数量", "unit": "个", "layer": 5, "section": "公共服务设施"},

    # 5.1.2 市政与生活环境
    "L5_URB_001": {"name": "人均公园绿地面积", "unit": "㎡", "layer": 5, "section": "市政与生活环境"},
    "L5_URB_002": {"name": "建成区绿化覆盖率", "unit": "%", "layer": 5, "section": "市政与生活环境"},
    "L5_URB_003": {"name": "供水普及率", "unit": "%", "layer": 5, "section": "市政与生活环境"},
    "L5_URB_004": {"name": "污水处理率", "unit": "%", "layer": 5, "section": "市政与生活环境"},
    "L5_URB_005": {"name": "燃气普及率", "unit": "%", "layer": 5, "section": "市政与生活环境"},
    "L5_URB_006": {"name": "商业综合体/大型商超数量", "unit": "个", "layer": 5, "section": "市政与生活环境"},
    "L5_URB_007": {"name": "空气质量优良天数比例", "unit": "%", "layer": 5, "section": "市政与生活环境"},

    # 5.1.3 交通与流通设施
    "L5_TRF_001": {"name": "等级公路密度", "unit": "公里/百平方公里", "layer": 5, "section": "交通与流通设施"},
    "L5_TRF_002": {"name": "物流/仓储园区数量", "unit": "个", "layer": 5, "section": "交通与流通设施"},
    "L5_TRF_003": {"name": "城乡公交线路覆盖率", "unit": "%", "layer": 5, "section": "交通与流通设施"},

    # 5.1.4 新型基础设施
    "L5_NEW_001": {"name": "5G 基站覆盖率", "unit": "%", "layer": 5, "section": "新型基础设施"},
    "L5_NEW_002": {"name": "千兆宽带覆盖率", "unit": "%", "layer": 5, "section": "新型基础设施"},
    "L5_NEW_003": {"name": "公共充电桩数量", "unit": "个", "layer": 5, "section": "新型基础设施"},
    "L5_NEW_004": {"name": "是否有数据中心/云计算节点", "unit": "文字", "layer": 5, "section": "新型基础设施"},

    # 5.1.5 文旅设施
    "L5_TUR_001": {"name": "A 级景区数量", "unit": "个", "layer": 5, "section": "文旅设施"},
    "L5_TUR_002": {"name": "5A 级景区数量", "unit": "个", "layer": 5, "section": "文旅设施"},
    "L5_TUR_003": {"name": "4A 级景区数量", "unit": "个", "layer": 5, "section": "文旅设施"},
    "L5_TUR_004": {"name": "星级酒店数量（四星及以上）", "unit": "家", "layer": 5, "section": "文旅设施"},
    "L5_TUR_005": {"name": "旅游接待总人次", "unit": "万人次/年", "layer": 5, "section": "文旅设施"},
    "L5_TUR_006": {"name": "是否有国家级/省级旅游度假区", "unit": "文字", "layer": 5, "section": "文旅设施"},
    "L5_TUR_007": {"name": "旅游集散中心/服务中心数量", "unit": "个", "layer": 5, "section": "文旅设施"},

    # 5.2 高等教育与人才供给
    "L5_EDU_001": {"name": "本科院校数量", "unit": "所", "layer": 5, "section": "高等教育"},
    "L5_EDU_002": {"name": "本科院校名称及办学层次", "unit": "文字", "layer": 5, "section": "高等教育"},
    "L5_EDU_003": {"name": "高职高专院校数量", "unit": "所", "layer": 5, "section": "高等教育"},
    "L5_EDU_004": {"name": "高职高专院校名称及办学层次", "unit": "文字", "layer": 5, "section": "高等教育"},
    "L5_EDU_005": {"name": "在校生总规模", "unit": "万人", "layer": 5, "section": "高等教育"},
    "L5_EDU_006": {"name": "硕士点数量", "unit": "个", "layer": 5, "section": "高等教育"},
    "L5_EDU_007": {"name": "博士点数量", "unit": "个", "layer": 5, "section": "高等教育"},
    "L5_EDU_008": {"name": "国家级/省级重点学科数量", "unit": "个", "layer": 5, "section": "高等教育"},
    "L5_EDU_009": {"name": "王牌专业清单（≤5个）", "unit": "列表", "layer": 5, "section": "高等教育"},
    "L5_EDU_010": {"name": "近3年毕业生总数", "unit": "万人", "layer": 5, "section": "高等教育"},
    "L5_EDU_011": {"name": "毕业生年均增长率", "unit": "%", "layer": 5, "section": "高等教育"},
    "L5_EDU_012": {"name": "毕业生本地留存率", "unit": "%", "layer": 5, "section": "高等教育"},
    "L5_EDU_013": {"name": "毕业生省内留存率", "unit": "%", "layer": 5, "section": "高等教育"},
    "L5_EDU_014": {"name": "校企合作项目数量", "unit": "个", "layer": 5, "section": "高等教育"},
    "L5_EDU_015": {"name": "高校科研经费中本地企业占比", "unit": "%", "layer": 5, "section": "高等教育"},

    # 5.3 头部企业生态
    "L5_TOP_001": {"name": "纳税前20强企业名单", "unit": "列表", "layer": 5, "section": "头部企业生态"},
    "L5_TOP_002": {"name": "营收前10强企业名单", "unit": "列表", "layer": 5, "section": "头部企业生态"},
    "L5_TOP_003": {"name": "前20强行业分布集中度", "unit": "文字", "layer": 5, "section": "头部企业生态"},
    "L5_TOP_004": {"name": "主导产业代表企业名单（每产业3-5家）", "unit": "列表", "layer": 5, "section": "头部企业生态"},
    "L5_TOP_005": {"name": "代表企业近3年营收/利润趋势", "unit": "文字", "layer": 5, "section": "头部企业生态"},

    # 5.4 人才供需匹配
    "L5_TAL_001": {"name": "学历门槛分布", "unit": "文字", "layer": 5, "section": "人才供需匹配"},
    "L5_TAL_002": {"name": "目标院校偏好", "unit": "文字", "layer": 5, "section": "人才供需匹配"},
    "L5_TAL_003": {"name": "紧缺专业 TOP5", "unit": "列表", "layer": 5, "section": "人才供需匹配"},
    "L5_TAL_004": {"name": "校招起薪中位数", "unit": "元/月", "layer": 5, "section": "人才供需匹配"},
    "L5_TAL_005": {"name": "社招核心岗位薪资区间", "unit": "文字", "layer": 5, "section": "人才供需匹配"},
    "L5_TAL_006": {"name": "近1年头部企业合计新增招聘人数", "unit": "人", "layer": 5, "section": "人才供需匹配"},
    "L5_TAL_007": {"name": "高校王牌专业 vs 企业紧缺专业重合度", "unit": "%", "layer": 5, "section": "人才供需匹配"},
    "L5_TAL_008": {"name": "人才供需比", "unit": "倍", "layer": 5, "section": "人才供需匹配"},
    "L5_TAL_009": {"name": "本地薪资中位数 vs 省内同行业薪资中位数差值", "unit": "元/月", "layer": 5, "section": "人才供需匹配"},
    "L5_TAL_010": {"name": "人才净流向判断", "unit": "文字", "layer": 5, "section": "人才供需匹配", "description": "流入 / 平衡 / 流出"},
}

# 总指标数
TOTAL_INDICATORS = len(INDICATORS)

# 按层分组
def get_indicators_by_layer(layer: int) -> dict:
    return {k: v for k, v in INDICATORS.items() if v["layer"] == layer}

# 按层和节分组
def get_indicators_by_section(layer: int) -> dict:
    result = {}
    for kid, info in INDICATORS.items():
        if info["layer"] == layer:
            sec = info["section"]
            if sec not in result:
                result[sec] = {}
            result[sec][kid] = info
    return result

# 有效置信度
VALID_CONFIDENCE = ("高", "中", "低", "缺失")

# 有效趋势
VALID_TREND = ("up", "down", "flat")

if __name__ == "__main__":
    print(f"指标总数: {TOTAL_INDICATORS}")
    for layer in range(1, 6):
        count = len(get_indicators_by_layer(layer))
        print(f"  第{layer}层: {count} 个指标")

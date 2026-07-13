# 技术架构文档

> 版本：v1.0 | 最后更新：2026-07-13

---

## 一、技术选型

### 第一步：分析框架（数据处理）

| 用途 | 技术 | 版本要求 | 说明 |
|------|------|---------|------|
| 编程语言 | Python | ≥ 3.10 | 数据处理生态成熟 |
| 表格读取 | openpyxl | ≥ 3.1 | 读取 .xlsx 统计表格 |
| PDF 读取 | pdfplumber | ≥ 0.10 | 比 PyPDF2 对中文表格支持更好 |
| 数据操作 | pandas | ≥ 2.0 | 数据清洗、计算 |
| JSON 校验 | jsonschema | ≥ 4.20 | 按 Schema 校验数据结构 |
| 脚本执行 | 命令行 | — | `python validate.py` 直接运行 |

### 第二步：静态展示网页

| 用途 | 技术 | 版本要求 | 说明 |
|------|------|---------|------|
| 结构 | HTML5 | — | 语义化标签 |
| 样式 | CSS3 | — | Grid + Flexbox 布局，CSS 变量管理主题 |
| 逻辑 | Vanilla JavaScript | ES2020+ | 无框架依赖，零构建步骤 |
| 图表 | ECharts | ≥ 5.5 | CDN 引入，不打包 |
| 字体 | 系统默认字体栈 | — | 不引入外部字体文件，避免加载延迟 |

### 不使用的技术（含理由）

| 技术 | 理由 |
|------|------|
| React / Vue | 纯展示页面，增加复杂度而无收益 |
| Node.js / npm | 不需要构建步骤 |
| 数据库（MySQL 等） | 几百条指标用 JSON 文件完全够用 |
| Python Web 框架 | 第二步不做后端 |
| Tailwind / Bootstrap | 自定义样式量不大，避免引入额外依赖 |

---

## 二、数据存储方案

### 2.1 核心数据文件

| 文件 | 格式 | 内容 |
|------|------|------|
| `data/processed/indicators.json` | JSON | 五层全部指标的结构化数据 |
| `data/processed/comparison.json` | JSON | 对标计算结果 |
| `data/processed/assessment.json` | JSON | 综合研判结果 |
| `data/processed/sources.md` | Markdown | 每个指标的来源追溯表 |

### 2.2 indicators.json 数据结构

```json
{
  "meta": {
    "region": "目标地区名称",
    "data_year": 2024,
    "updated": "2026-07-13",
    "coverage_rate": 0.73
  },
  "layers": {
    "layer1_核心总量": {
      "order": 1,
      "title": "核心总量指标",
      "sections": {
        "经济规模": {
          "indicators": [
            {
              "id": "L1_ECO_001",
              "name": "地区生产总值（GDP）",
              "value": 1234.56,
              "unit": "亿元",
              "year": 2024,
              "source": "2024年XX统计年鉴",
              "confidence": "高",
              "benchmark_province": 987.65,
              "benchmark_peer": 1100.00,
              "benchmark_best": 2500.00,
              "trend": "up",
              "note": ""
            }
          ]
        }
      }
    }
  }
}
```

**字段说明**：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 唯一编号，格式：L{层号}_{分类}_{序号} |
| name | string | 是 | 指标中文名称 |
| value | number\|null | 是 | 数值，缺失时为 null |
| unit | string | 是 | 单位（亿元、%、万人等） |
| year | integer | 是 | 数据年份 |
| source | string | 是 | 数据来源文件名 |
| confidence | enum | 是 | 高 / 中 / 低 / 缺失 |
| benchmark_province | number\|null | 否 | 全省均值 |
| benchmark_peer | number\|null | 否 | 同类地区均值 |
| benchmark_best | number\|null | 否 | 标杆地区值 |
| trend | enum | 否 | up / down / flat / null |
| note | string | 否 | 补充说明 |

### 2.3 comparison.json 数据结构

```json
{
  "meta": {
    "region": "目标地区名称",
    "benchmarks": {
      "province": "全省均值",
      "peer_group": ["同类县A", "同类县B", "同类县C"],
      "best": "标杆县名称"
    }
  },
  "comparisons": [
    {
      "indicator_id": "L1_ECO_001",
      "target_value": 1234.56,
      "province_avg": 987.65,
      "peer_avg": 1100.00,
      "best_value": 2500.00,
      "vs_province": "above",
      "vs_peer": "above",
      "vs_best": "below",
      "percentile_province": 75
    }
  ]
}
```

### 2.4 assessment.json 数据结构

```json
{
  "region": "目标地区名称",
  "county_type": "工业县",
  "development_stage": "快速成长期",
  "overall_rating": "B",
  "strengths": ["工业基础扎实", "区位优势明显"],
  "risks": ["产业集中度偏高", "人口持续外流"],
  "layer_assessments": {
    "layer1": {
      "judgments": ["经济体量处于全省上游", "财政自给率良好"],
      "highlights": ["人均GDP超全省均值30%"],
      "risks": ["城乡收入比偏大"]
    }
  },
  "dimension_table": [
    {
      "dimension": "经济量级",
      "judgment": "全省中上游，GDP排名第X位",
      "highlight": "增速高于全省均值",
      "risk": ""
    }
  ]
}
```

---

## 三、模块划分

```
┌─────────────────────────────────────────┐
│                 展示层                    │
│   index.html / CSS / JS / ECharts       │
│   负责：页面渲染、图表、交互              │
└──────────────┬──────────────────────────┘
               │ 读取 JSON 文件
┌──────────────▼──────────────────────────┐
│                 数据层                    │
│   indicators.json / comparison.json     │
│   assessment.json / sources.md          │
│   负责：结构化存储所有数据和研判结果       │
└──────────────┬──────────────────────────┘
               │ 生成
┌──────────────▼──────────────────────────┐
│                计算层                     │
│   Python 脚本（validate / assess）       │
│   负责：数据校验、对标计算、规则判定       │
└──────────────┬──────────────────────────┘
               │ 读取
┌──────────────▼──────────────────────────┐
│                原始数据层                 │
│   data/raw/（PDF / Excel / HTML）        │
│   负责：保留原始文件，不做修改             │
└─────────────────────────────────────────┘
```

### 模块职责

| 层 | 目录 | 职责 | 输入 | 输出 |
|----|------|------|------|------|
| 原始数据层 | `data/raw/` | 存档原始文件 | 官网下载的文件 | 归档文件（只读） |
| 计算层 | `src/scripts/` | 校验、计算、生成研判 | raw 文件 + indicators.json | comparison.json, assessment.json |
| 数据层 | `data/processed/` | 存储结构化数据 | 计算层输出 | JSON/MD 文件 |
| 展示层 | `src/web/` | 渲染页面和图表 | indicators.json 等 | HTML 页面 |

---

## 四、目录结构

```
地方综合分析/
├── CLAUDE.md                       # 项目约定索引
├── PROMPT.md                       # 通用启动提示词
├── requirements.md                  # 需求文档
├── tech-stack.md                    # 本文档
├── ui-design.md                     # UI 设计规范
├── development-plan.md             # 开发计划
├── 县域经济综合分析框架.md           # 分析指标体系（核心参考）
├── .gitignore                       # Git 忽略规则
│
├── data/
│   ├── raw/                         # 原始下载文件（只读存档）
│   │   ├── 统计年鉴/
│   │   ├── 政府工作报告/
│   │   ├── 财政决算/
│   │   ├── 统计公报/
│   │   └── 其他来源/
│   │       └── README.md            # 说明各子目录用途
│   │
│   └── processed/                   # 结构化数据（可被网站读取）
│       ├── indicators.json           # 五层指标数据
│       ├── comparison.json           # 对标计算结果
│       ├── assessment.json           # 综合研判结果
│       └── sources.md                # 数据来源追溯表
│
├── src/
│   ├── scripts/                     # Python 数据处理脚本
│   │   ├── validate.py              # 数据校验脚本
│   │   ├── compare.py               # 对标计算脚本
│   │   └── assess.py                # 综合研判规则引擎
│   │
│   └── web/                         # 网站源码
│       ├── index.html               # 主页面（单页应用）
│       ├── css/
│       │   └── style.css            # 全部样式
│       ├── js/
│       │   ├── data-loader.js       # JSON 数据加载模块
│       │   ├── charts.js            # ECharts 图表初始化
│       │   ├── render.js            # DOM 渲染逻辑
│       │   └── utils.js             # 工具函数
│       └── assets/
│           ├── favicon.svg           # 网站图标
│           └── print.css             # 打印样式
│
├── docs/                            # 补充文档
│   └── data-dictionary.md           # 指标字典（所有指标的中文解释）
│
└── devlog/                          # 开发日志
    └── 2026-07-13.md
```

---

## 五、命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 文件名 | 小写英文 + 连字符 | `data-loader.js` |
| Python 函数 | snake_case | `validate_indicator()` |
| JavaScript 函数 | camelCase | `loadData()` |
| JSON 字段 | snake_case | `data_year` |
| CSS 类名 | kebab-case | `.indicator-card` |
| 指标 ID | L{层号}_{分类}_{序号} | `L1_ECO_001` |
| Git commit | `[阶段X] 中文描述` | `[阶段A] 项目初始化` |

---

## 六、核心 Python 依赖

```text
# requirements.txt（放在 src/scripts/ 下）
pandas>=2.0
openpyxl>=3.1
pdfplumber>=0.10
jsonschema>=4.20
```

安装命令：`pip install -r src/scripts/requirements.txt`

---

## 七、网站加载流程

```
用户打开 index.html
        │
        ▼
  1. data-loader.js 并行加载 3 个 JSON 文件
        │
        ▼
  2. 任一文件加载失败 → 页面顶部显示错误提示条
        │
        ▼
  3. 全部加载成功 → render.js 解析数据
        │
        ▼
  4. 按层级逐段渲染 HTML + 初始化 ECharts 图表
        │
        ▼
  5. 用户交互：导航点击、图表 hover、打印
```

### 降级策略

| 场景 | 处理方式 |
|------|---------|
| indicators.json 缺失 | 页面显示"数据文件未找到"，不渲染内容区 |
| ECharts CDN 加载失败 | 图表区域显示"图表组件加载失败"，表格数据仍正常展示 |
| 单个指标值为 null | 显示"数据暂缺"，背景色略灰 |
| 某层数据全部缺失 | 该层标题仍显示，内容区显示"本层数据暂未收录" |

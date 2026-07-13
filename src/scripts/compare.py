"""
对标计算脚本 —— 将目标地区指标与标杆值横向对比。
用法: python compare.py [indicators.json 路径]
输出: data/processed/comparison.json
"""
import json
import sys
import os

INDICATORS_PATH = "../data/processed/indicators.json"
OUTPUT_PATH = "../data/processed/comparison.json"


def load_benchmarks():
    """标杆数据：全国均值/直辖市均值/标杆城市值（2024年）"""
    return {
        # GDP相关
        "L1_ECO_001": {"province": None, "peer": 18500, "best": 45000, "note": "直辖市不设全省均值；同类城市(宁波/青岛)均值≈18500亿；标杆(上海)45000亿"},
        "L1_ECO_002": {"province": 5.0, "peer": 5.5, "best": 5.5, "note": "全国GDP增速5.0%"},
        "L1_ECO_003": {"province": 9.5, "peer": 13.5, "best": 20.0, "note": "全国人均GDP约9.5万元"},
        "L1_ECO_005": {"province": 35.0, "peer": 40.0, "best": 50.0, "note": "全国民营经济占比参考"},

        # 财政
        "L1_FIN_004": {"province": 50.0, "peer": 65.0, "best": 85.0, "note": "财政自给率"},

        # 人口
        "L1_POP_004": {"province": 66.16, "peer": 75.0, "best": 90.0, "note": "全国城镇化率66.16%"},
        "L1_POP_005": {"province": -1.0, "peer": 0.5, "best": 3.0, "note": "全国自然增长率约-1.0‰"},

        # 收入
        "L1_INC_001": {"province": 40000, "peer": 50000, "best": 85000, "note": "全国城镇居民人均可支配收入"},
        "L1_INC_002": {"province": 20000, "peer": 25000, "best": 45000, "note": "全国农村居民人均可支配收入"},
        "L1_INC_003": {"province": 2.2, "peer": 1.9, "best": 1.5, "note": "城乡收入比（越低越好）"},

        # 金融
        "L1_BNK_003": {"province": 75.0, "peer": 85.0, "best": 90.0, "note": "存贷比参考"},

        # R&D
        "L3_INV_001": {"province": 2.68, "peer": 3.0, "best": 5.0, "note": "全国R&D占GDP 2.68%"},

        # 老龄化
        "L3_POP_001": {"province": 15.4, "peer": 18.0, "best": 12.0, "note": "65岁以上占比（越低越好），全国15.4%"},

        # 能耗
        "L3_RSC_004": {"province": 0.55, "peer": 0.45, "best": 0.30, "note": "单位GDP能耗（越低越好）"},

        # 高新企业
        "L2_ENT_001": {"province": 5000, "peer": 8000, "best": 20000, "note": "高新企业数量比较"},
    }


def compare_indicator(iid, target_value, benchmarks):
    """对比单个指标，返回对比结果"""
    if target_value is None:
        return None

    bm = benchmarks.get(iid, {})
    result = {"indicator_id": iid, "target_value": target_value}

    for key in ["province", "peer", "best"]:
        bval = bm.get(key)
        if bval is None:
            result[f"vs_{key}"] = None
            result[f"diff_{key}"] = None
            continue
        result[f"{key}_value"] = bval
        diff = target_value - bval

        # 判断方向：对于"越低越好"的指标需反向判断
        lower_is_better = iid in ["L1_INC_003", "L3_POP_001", "L3_RSC_004", "L3_DBT_001", "L3_DBT_002"]
        if lower_is_better:
            if diff < -0.01 * abs(bval):  # 明显低于标杆
                result[f"vs_{key}"] = "优于"
            elif diff > 0.01 * abs(bval):
                result[f"vs_{key}"] = "劣于"
            else:
                result[f"vs_{key}"] = "持平"
        else:
            if diff > 0.01 * abs(bval) if bval != 0 else diff > 0:
                result[f"vs_{key}"] = "优于"
            elif diff < -0.01 * abs(bval) if bval != 0 else diff < 0:
                result[f"vs_{key}"] = "劣于"
            else:
                result[f"vs_{key}"] = "持平"

        result[f"diff_{key}"] = round(diff, 2)
        if bval != 0:
            result[f"diff_{key}_pct"] = round(diff / abs(bval) * 100, 1)

    result["note"] = bm.get("note", "")
    return result


def run(indicators_path=INDICATORS_PATH, output_path=OUTPUT_PATH):
    with open(indicators_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    benchmarks = load_benchmarks()
    comparisons = []
    stats = {"优于": 0, "持平": 0, "劣于": 0}

    layers_data = data.get("layers", {})
    for lk, layer in layers_data.items():
        for sn, section in layer.get("sections", {}).items():
            for ind in section.get("indicators", []):
                result = compare_indicator(ind["id"], ind.get("value"), benchmarks)
                if result:
                    result["name"] = ind.get("name", "")
                    result["unit"] = ind.get("unit", "")
                    comparisons.append(result)
                    for key in ["vs_province", "vs_peer", "vs_best"]:
                        val = result.get(key)
                        if val in stats:
                            stats[val] += 1

    output = {
        "meta": {
            "region": data["meta"]["region"],
            "data_year": data["meta"]["data_year"],
            "generated": data["meta"]["updated"],
        },
        "stats": stats,
        "comparisons": comparisons,
    }

    os.makedirs(os.path.dirname(output_path) or ".", exist_ok=True)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print(f"对标计算完成: {len(comparisons)} 项指标已对比")
    print(f"  vs 全省/全国均值: 优于{stats.get('优于',0)} 持平{stats.get('持平',0)} 劣于{stats.get('劣于',0)}")
    print(f"  输出: {output_path}")


if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else INDICATORS_PATH
    out = sys.argv[2] if len(sys.argv) > 2 else OUTPUT_PATH
    run(path, out)

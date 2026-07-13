"""
数据校验脚本 —— 校验 indicators.json 的数据完整性和格式正确性。
用法: python validate.py [indicators.json 路径]
"""
import json
import sys
from schema import INDICATORS, VALID_CONFIDENCE, VALID_TREND, get_indicators_by_layer

INDICATORS_PATH = "../data/processed/indicators.json"


def validate(indicators_path: str = INDICATORS_PATH) -> dict:
    """返回 {"passed": bool, "errors": [...], "warnings": [...], "stats": {...}}"""
    errors = []
    warnings = []
    stats = {"total_defined": len(INDICATORS), "filled": 0, "missing": 0,
             "high_conf": 0, "mid_conf": 0, "low_conf": 0,
             "by_layer": {1: {"filled": 0, "total": 0}, 2: {"filled": 0, "total": 0},
                          3: {"filled": 0, "total": 0}, 4: {"filled": 0, "total": 0},
                          5: {"filled": 0, "total": 0}}}

    # 1. 文件存在性
    try:
        with open(indicators_path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        errors.append(f"文件不存在: {indicators_path}")
        return {"passed": False, "errors": errors, "warnings": warnings, "stats": stats}
    except json.JSONDecodeError as e:
        errors.append(f"JSON 格式错误: {e}")
        return {"passed": False, "errors": errors, "warnings": warnings, "stats": stats}

    # 2. meta 字段检查
    if "meta" not in data:
        errors.append("缺少顶层 'meta' 字段")
    else:
        meta = data["meta"]
        for field in ["region", "data_year", "updated"]:
            if field not in meta:
                errors.append(f"meta 缺少必填字段: '{field}'")
        if meta.get("data_year") is not None and not isinstance(meta.get("data_year"), int):
            errors.append(f"meta.data_year 应为整数，当前: {meta.get('data_year')}")
        if meta.get("data_year") is None:
            warnings.append("meta.data_year 为空，请在填充数据后指定数据年份")

    # 3. layers 结构检查
    if "layers" not in data:
        errors.append("缺少顶层 'layers' 字段")
        return {"passed": False, "errors": errors, "warnings": warnings, "stats": stats}

    layers_data = data["layers"]
    layer_names = {
        "layer1_核心总量": 1, "layer2_产业结构占比": 2,
        "layer3_发展潜力与风险": 3, "layer4_空间格局与产业载体": 4,
        "layer5_社会发展与人才生态": 5,
    }

    for layer_key, layer_num in layer_names.items():
        if layer_key not in layers_data:
            errors.append(f"缺少层级: {layer_key}")
            continue

        layer = layers_data[layer_key]
        layer_sections = layer.get("sections", {})
        defined = get_indicators_by_layer(layer_num)
        stats["by_layer"][layer_num]["total"] = len(defined)

        for section_name in layer_sections:
            indicators_list = layer_sections[section_name].get("indicators", [])
            for item in indicators_list:
                iid = item.get("id", "")

                # 必填字段检查
                for field in ["id", "name", "value", "unit", "year", "source", "confidence"]:
                    if field not in item:
                        errors.append(f"[{iid}] 缺少必填字段: '{field}'")

                # 置信度检查
                conf = item.get("confidence", "")
                if conf and conf not in VALID_CONFIDENCE:
                    errors.append(f"[{iid}] 置信度值非法: '{conf}'（应为 高/中/低/缺失）")

                # 趋势检查
                trend = item.get("trend", "")
                if trend and trend not in VALID_TREND and trend is not None:
                    errors.append(f"[{iid}] trend 值非法: '{trend}'（应为 up/down/flat/null）")

                # 统计
                if iid:
                    value = item.get("value")
                    if value is not None and value != "" and value != "[缺失]":
                        stats["filled"] += 1
                        stats["by_layer"][layer_num]["filled"] += 1
                    else:
                        stats["missing"] += 1

                    if conf == "高":
                        stats["high_conf"] += 1
                    elif conf == "中":
                        stats["mid_conf"] += 1
                    elif conf == "低":
                        stats["low_conf"] += 1

                # 值域合理性检查
                iid_upper = iid.upper() if iid else ""
                if isinstance(value, (int, float)):
                    # 百分比类指标（非增速类）：应在 0-100 范围
                    if "%" in item.get("unit", "") and "增速" not in item.get("name", "") and "增长率" not in item.get("name", ""):
                        if value < 0 or value > 100:
                            warnings.append(f"[{iid}] {item.get('name')}: {value}% 超出合理范围 (0-100)")
                    # 增速类指标：允许负值，范围 -100~+200
                    if "%" in item.get("unit", "") and ("增速" in item.get("name", "") or "增长率" in item.get("name", "")):
                        if value < -100 or value > 200:
                            warnings.append(f"[{iid}] {item.get('name')}: {value}% 增速异常")

    # 4. 覆盖率统计
    total = stats["total_defined"]
    if total > 0:
        stats["coverage"] = round(stats["filled"] / total * 100, 1)
    else:
        stats["coverage"] = 0

    passed = len(errors) == 0

    return {"passed": passed, "errors": errors, "warnings": warnings, "stats": stats}


def print_report(result: dict):
    print("\n" + "=" * 60)
    print("  数据校验报告")
    print("=" * 60)

    if result["errors"]:
        print(f"\n  ERROR ({len(result['errors'])}):")
        for e in result["errors"]:
            print(f"    - {e}")

    if result["warnings"]:
        print(f"\n  WARNING ({len(result['warnings'])}):")
        for w in result["warnings"]:
            print(f"    - {w}")

    stats = result["stats"]
    print(f"\n  指标统计:")
    print(f"    已定义: {stats['total_defined']}")
    print(f"    已填充: {stats['filled']}")
    print(f"    缺失:   {stats['missing']}")
    print(f"    覆盖率: {stats['coverage']}%")
    print(f"    置信度: 高={stats['high_conf']}  中={stats['mid_conf']}  低={stats['low_conf']}")
    print(f"\n  各层覆盖率:")
    for layer in range(1, 6):
        l = stats["by_layer"][layer]
        cov = round(l["filled"] / l["total"] * 100, 1) if l["total"] > 0 else 0
        print(f"    第{layer}层: {l['filled']}/{l['total']} ({cov}%)")

    if result["passed"]:
        print(f"\n  结论: 校验通过")
    else:
        print(f"\n  结论: 校验未通过，请修复上述错误")

    print("=" * 60 + "\n")


if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else INDICATORS_PATH
    result = validate(path)
    print_report(result)
    sys.exit(0 if result["passed"] else 1)

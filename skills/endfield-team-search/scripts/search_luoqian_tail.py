#!/usr/bin/env python3
"""Starter helper for Luo Xi tail-hit searches.

This script intentionally prints inspectable candidates instead of declaring a
final answer. Use it to find names/blackboard fields, then audit selected values
against raw table rows.
"""

from __future__ import annotations

import json
import pathlib
import re


ROOT = pathlib.Path(__file__).resolve().parents[3]
VERSION = "1.4.4-8764515-7"
RAW = ROOT / "data" / "raw" / VERSION / "TableCfg"
NORM = ROOT / "data" / "normalized" / VERSION

KEYWORDS = re.compile(
    r"攻击|伤害|暴击|爆伤|脆弱|增幅|虚弱|防御|抗性|灼热|终结|大招|连击|易伤|承伤|加攻"
)


def load_json(name: str):
    with (RAW / name).open("r", encoding="utf-8") as f:
        return json.load(f)


def walk(obj, path=""):
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield from walk(v, f"{path}.{k}" if path else str(k))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from walk(v, f"{path}[{i}]")
    else:
        yield path, obj


def main():
    tables = [
        "SkillPatchTable.json",
        "PotentialTalentEffectTable.json",
        "WeaponBasicTable.json",
        "EquipSuitTable.json",
        "EquipTable.json",
    ]
    for table in tables:
        data = load_json(table)
        print(f"\n## {table}")
        hits = 0
        for path, value in walk(data):
            text = str(value)
            if KEYWORDS.search(text):
                print(f"{path}: {text[:240]}")
                hits += 1
                if hits >= 80:
                    print("... truncated; narrow the keyword or inspect raw table")
                    break


if __name__ == "__main__":
    main()

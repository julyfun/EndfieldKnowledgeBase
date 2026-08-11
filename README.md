# 终末地 AI 计算资料库

用于终末地伤害计算、BUFF 检索和后续排轴研究。

## 数据版本

- 游戏数据：1.4.4 / 8764515-7
- 数据快照时间：2026-07-23 至 2026-07-24
- 原始数据目录：`data/raw/1.4.4-8764515-7/TableCfg`
- 精简检索目录：`data/normalized/1.4.4-8764515-7`

## 目录

- `data/normalized/.../search.txt`：面向 grep/上下文检索的短行文本。
- `data/normalized/.../*.json`：角色、武器和套装的结构化记录。
- `knowledge/glossary.md`：术语、属性编号和确认状态。
- `knowledge/formulas.md`：伤害区公式和当前 Excel 复现记录。
- `validation/`：盲测输入、输出和误差记录。
- `sources/`：本地研究文档和外部资料的版本说明。

潜能始终按 `潜能1` 到 `潜能5` 单独记录。空描述不代表没有效果；计算时应优先检查对应 `dataList`、技能 blackboard 和原始表。未经确认的机制不得自动补全。

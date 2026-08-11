---
name: endfield-damage-calculator
description: Calculate Endfield character, weapon, equipment, buff, and skill-segment damage from the repository's local 1.4.4 data. Use when asked to reproduce a specific hit, compare builds, audit a damage formula, or explain a damage mismatch; always verify mechanisms in raw tables instead of relying on memory.
---

# Endfield Damage Calculator

Use local data to reproduce damage segment by segment. Keep raw values, trigger timing, equipment refinement, and display rounding separate. Read `references/verified-rules.md` for confirmed 1.4.4 rules and the audited Zhuang Fangyi example.

This skill is the handoff entry point for context-free agents. Do not depend on chat history, memory, or a displayed panel value to invent missing stats. Start from the local repository data, then ask for any missing loadout, matrix, food, enemy, or timeline detail that materially changes the result.

## Workflow

1. Read `data/normalized/1.4.4-8764515-7/search.txt` to locate IDs, then verify every used blackboard and potential in `data/raw/1.4.4-8764515-7/TableCfg/`.
2. Record character level, potential, skill level, weapon level/breakthrough/potential/skill level, every equipped item and refinement, target level/defense/resistance, existing statuses, and exact cast order.
3. Build the event timeline before calculating: cast buffs, free/consumed anomaly, projectile creation, hit events, stack increments, and final-hit modifiers.
4. Calculate each segment with explicit zones: `attack * skill multiplier * damage-increase zone * amplification zone * vulnerability * damage-taken/weakness * combo * crit * stagger * defense * resistance`. Empty zones are `1`.
5. Add same-zone damage increases before multiplying. Keep amplification as its own zone; apply it at the event timing confirmed by data or the user. Do not double-count a value because it appears in both natural-language text and a blackboard.
6. Report assumptions, raw sources versus implementation inferences, every segment formula, non-crit/crit only when crit inputs exist, and the total. Never invent a defense constant, crit rate, status level, or equipment affix.

## Luo Xi validation lessons

- Treat any panel-alignment modifier used only to make a displayed panel match as invalid unless it maps to a named food, equipment affix, talent, weapon effect, or explicit user input. Never add a residual correction such as `+760`.
- For the Luo Xi 90 Rodin tail-hit task, the requested hit is the final `750%` ultimate segment only. Exclude the preceding `250%` segment, burn/corrosion/boiling-blood follow-ups, and post-hit procs.
- When the user requests `警用套`, equip the complete M.I. Police set and verify all four slot IDs and instance IDs after import.
- The client project can carry food as an explicit global `atkFlat` modifier (human ginseng soup is `+180`), but the current editor does not expose a fixed-ATK entry. Distinguish JSON-only inputs from UI-configurable buffs.
- `forcedCritHits` is action-level and zero-based. For Luo Xi's 27-hit ultimate, indices `[25, 26]` force the final `250%` and `750%` hits to crit. Confirm this by importing the project and reading rendered damage.
- Trust a fresh imported render over a previous claim. Do not repeat a value such as `872079` unless the exact same project state reproduces it.

## Required Inputs

- Character: level, potential count, unlocked talent nodes, skill levels, and whether the operator is main-controlled.
- Weapon: ID/name, level, breakthrough, weapon potential count, and effective skill levels. For weapons with matrix or third-entry levels, use the user-provided level or raw `SkillPatchTable.json`; do not silently use the max search-index value.
- Equipment: every item ID/name, set membership, refinement level, main/sub ability values, and fixed damage attributes. A three-piece set requires three matching pieces.
- Buff timeline: cast order, statuses applied or consumed, stack counts, durations, whether the target is staggered, and whether combo is active.
- Target: enemy ID/name, level, defense, resistance, damage-taken scalars, and existing abnormal statuses.
- External sources: food, stage buffs, crisis modifiers, or manual panel values. Treat these as explicit inputs, not things to reverse-engineer.

## Attack Formula

Use the audited research formula:

`Attack = [(character base attack + weapon base attack) * (1 + attack percent bonuses) + flat attack bonuses] * (1 + main ability * 0.005 + secondary ability * 0.002)`

Ability values are floored before entering the attack formula. For secondary ability, use the character's `subAttrType`; do not assume it is Will. Never infer Will, Wisdom, matrix stats, or equipment from a final displayed attack value. If forward calculation misses the displayed attack by a large margin, report the gap and the known missing sources.

## Search And Verification

- Use `search.txt` only as an index. It may show max-level blackboards or compact descriptions. Always verify used values in raw tables.
- Common raw tables: `CharacterTable.json`, `CharGrowthTable.json`, `CharacterPotentialTable.json`, `PotentialTalentEffectTable.json`, `SkillPatchTable.json`, `WeaponBasicTable.json`, `WeaponUpgradeTemplateTable.json`, `WeaponBreakThroughTemplateTable.json`, `WeaponTalentTemplateTable.json`, `EquipTable.json`, `EquipSuitTable.json`, `EnemyTable.json`, and `EnemyAttributeTemplateTable.json`.
- Use `sources/AKEDatabase/research/附录A 全属性列表.md` to map numeric attribute IDs and composite attributes.
- Prefer exact IDs over translated names. If an item name cannot be mapped to an ID, ask for the item ID or exact loadout.

## Guardrails

- A three-piece set effect requires at least three equipped members of that set. A single off-set item does not activate its set effect.
- A displayed panel attack is an input, not an additional additive source. Do not add static attack again when it is already included in the panel.
- `0` potential means no potential is unlocked.
- Potential count is sequential: the first duplicate unlocks potential 1, the second duplicate unlocks potential 2, and so on. Read potential order from `CharacterPotentialTable.json`, not from natural-language guesswork.
- Respect skill-type qualifiers. Normal attack, normal skill/battle skill, ultimate, combo, abnormal damage, burst damage, and spell/physical/fire/etc. tags do not automatically share buffs.
- Same-zone damage increases add together before multiplication. Amplification, vulnerability, damage-taken/weakness, combo, crit, stagger, defense, resistance, and special processors remain separate zones unless raw logic proves otherwise.
- Do not assume crit rate, crit damage, combo stacks, stagger multiplier, enemy defense, or resistance when not supplied or discoverable.
- For a mismatch, inspect event order, potential order, weapon skill level, refinement values, and display truncation before changing the formula.
- If an item name cannot be mapped to an ID, ask for the item ID or exact loadout rather than guessing.

## Output Format

List the mechanism chain first, then the numeric formula. Mark each value as raw data, user input, verified rule, or implementation inference when the distinction matters. If multiple interpretations remain, give the defensible range and name the exact missing information needed to collapse it to one value.

## Repository Sources

- Raw tables: `data/raw/1.4.4-8764515-7/TableCfg/`
- Search index: `data/normalized/1.4.4-8764515-7/search.txt`
- Formula/glossary: `knowledge/formulas.md`, `knowledge/glossary.md`
- Audit references: `validation/formula_audit.md`, `validation/blind_validator_report.md`

# Endfield team-search rules

## Candidate schema

Use one row per buff or stat source:

```yaml
id: provider-short-source-short
provider: character/weapon/equipment/food/enemy/stage
owner: name and id
source: source name and raw id
condition: trigger and timing
duration: seconds or event count
stack: actual/max
value: numeric value per stack or total
zone: attack-percent | flat-attack | ability | damage-increase | amplification | vulnerability | damage-taken | crit-damage | combo | defense | resistance | special
applies_to: skill type, element, and segment
status: verified | user-input | inference | rejected
notes: short caveat
```

## Rarity and potential constraints

- If the user says six-star teammates are 0 potential, ignore their potential rows.
- If the user says five-star teammates may be max potential, apply sequential potentials only after verifying the raw potential order.
- For weapons, do not use `search.txt` max blackboard values when weapon potential/skill level is constrained. Read `SkillPatchTable.json`.
- If a six-star weapon is 0 potential and the third effect level is specified as 4, use the level-4 blackboard row.

## Timeline constraints

- Decide whether a buff snapshots or checks on hit. If unknown, prefer hit-time checking and mark as inference.
- A stack gained by the final hit itself cannot buff that same final hit unless implementation evidence proves pre-hit application.
- Multi-hit ultimates can build pre-final stacks only if the earlier hits occur before the requested final segment and can satisfy the trigger.
- Crit-only calculations may assume the final hit crits, but crit rate still matters for stack setup; list it as a condition rather than an expectation multiplier.

## Spell abnormal reaction constraints

- To trigger corrosion for resistance shred, the timeline must apply a spell attachment first, then apply Natural attachment to the already-attached enemy.
- For Luo Xi fire-tail work, prefer `Fire/灼热 attachment -> Natural attachment -> Corrosion` when the goal is resistance shred. The reverse order generally creates Burning instead and does not supply corrosion resistance shred.
- Corrosion resistance shred is a resistance zone, not a damage-increase or vulnerability buff. Against Rodin's 0 fire resistance, full level-4 corrosion is `1.24`; initial level-4 corrosion is `1.072`.
- Corrosion ramp takes time. If using full corrosion, include a wait/ramp condition before the final hit; otherwise use the initial value or report a range.
- Do not count corrosion abnormal damage itself in a single-segment tail-hit target unless the user asks for total rotation damage.

## Luo Xi / Luoqian tail-hit guardrails

- Use the user-provided raw panel attack base when instructed. For the known 1.4.4 mismatch, do not force `353 + 505` if the user specifies `828`.
- Tail hit is the ultimate `atk_scale_3 = 7.5` segment.
- Do not include `atk_scale_crit_fire`, bleed, boiling/blood follow-up, burn ticks, or other extra numbers in the tail segment unless the user explicitly changes the target.
- Do not assume Luo Xi can apply burn for Moving Fire / burn-conditioned effects unless the rotation proves burn is present before the tail hit.
- Combo is capped by the user's allowed stack count.
- Police set is a strong candidate when the objective is crit-hit tail damage because it can provide attack stacks and high refined ultimate/fire affixes.
- For the known Luo Xi 85w Rodin tail-hit shell, prefer checking `M.I. Police hand + 50式应龙 radar` before a Police terminal. The relevant refined equipment damage sources are:
  - `item_equip_t4_suit_criti01_hand_04`: `UltimateSkillDamageIncrease = 0.560625`;
  - `item_equip_t4_suit_atk02_edc_02`: `UltimateSkillDamageIncrease = 0.67275`.
- Do not put Luo Xi's `damage_add` from `chr_0028_wulfa_combo_3_skill` into the ultimate tail-hit combo zone. One combo stack on an ultimate is `1.20`; the combo blackboard `damage_add` is not a replacement for the global combo-zone value.
- Luo Xi claw-mark / `爪印斫痕` damage-taken text (`damage_up`, e.g. 12% at talent node 2) is not part of the damage-increase zone. Treat it as a damage-taken/easy-damage style modifier only when the requested spreadsheet has such a column; otherwise flag the zone choice explicitly.
- For the 1.4.4 crit-tail reference build against non-staggered Rodin, the damage-increase zone can be forward-checked as:
  `1 + 0.560625 + 0.67275 + 0.64 + 0.248 + 0.16 + 0.16 = 3.441375`, displayed as `344.1%`.
  Sources are Police hand ultimate, 50式应龙 radar ultimate, `狼之绯` level-4 full 16-stack fire/physical damage (`0.016*16 + 0.384`), `使命必达` level-4 with one airborne target (`0.192 + 0.056`), `长息` 3-piece, and `拓荒` 3-piece. Do not use this as a reverse-fit; verify each source and timeline.

## Output requirements

Use the user's requested markdown layout when provided. In the "乘区" section, reference buff cards with bracketed labels, for example:

`[洛-攻=828]×(1+[狼之绯攻=25.6%]+[警用攻=5%]×5)+[汤-攻=180]`

If the final result misses the target, report the strict best value, the gap multiplier, and the specific zones where more value is needed.

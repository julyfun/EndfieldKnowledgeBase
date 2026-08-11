# Verified 1.4.4 Rules

## Zhuang Fangyi

- ID: `chr_0030_zhuangfy`.
- Potential 1 multiplies the ultimate skill's `atk_scale` by `1.15`.
- `chr_0030_zhuangfy_normal_skill_ult.atk_scale=0.81`; with potential 1 an ordinary sword hit is `0.81*1.15=0.9315`; the final sword uses `final_rate=6`, hence `5.589`.
- Ultimate `chr_0030_zhuangfy_ultimate_skill` has no damage. Its first skill cast is free of energy and Conduct and creates 3 swords; potential 1 adds 1 sword, so the tested cast has 4 sword hits.
- The normal attack group has up to 5 segments (`attack1` through `attack5`). For the main-controlled operator, the final normal-attack segment is the heavy-hit (`lastcombo`) event and can satisfy Zhuang Fangyi's combo trigger when the target has Electro Infliction. During the ultimate state, the normal attack is replaced by 3 enhanced segments: `attack1_ult` (1.5), `attack2_ult` (2.1), and `attack3_ult` (3.0); the third enhanced segment carries the poise/heavy-hit fields.
- The electro amplification talent has base `0.18` and per-hit increment `0.02`. It is an independent amplification zone. The verified test ordering applies the accumulated value before each segment: first segment `1.20`, second `1.22`.

## Weapon and set values

For `wpn_funnel_0015` (`sk_wpn_funnel_0015`) at skill level 5, raw `SkillPatchTable.json` values are:

```text
pulse_dmg_up  = 0.288  (constant electro damage increase)
pulse_dmg_up2 = 0.36   (per stack after consuming spell anomaly, max 2)
pulse_dmg_up3 = 0.72   (after ultimate, duration 25s)
```

Full-refinement fixed values in `EquipTable.json`:

```text
item_equip_t4_suit_expend_spell01_body_02: CrystAndPulseDamageIncrease = 0.1495
item_equip_t4_suit_expend_spell01_hand_02: CrystAndPulseDamageIncrease = 0.24916667
item_equip_t4_suit_expend_spell01_edc_02:  NormalSkillDamageIncrease     = 0.5382
```

The tested default zones are:

```text
default skill increase    = 0.5382
default electro increase  = 0.1495 + 0.24916667 + 0.288 = 0.68666667
after ultimate total zone = 1 + 0.5382 + 0.68666667 + 0.72 = 2.94486667 (display: 2.945)
```

The three-piece `suit_expend_spell01` dynamic `spell_dmg_up=0.15` stacks only after consuming Conduct/corrosion. It is zero for the first free ultimate skill cast. A one-piece Biological Assist item does not activate the Biological Assist three-piece set effect.

Respect skill-type qualifiers. A buff that says skill/战技 does not apply to a combo/连携 skill. For Zhuang Fangyi's combo, exclude `NormalSkillDamageIncrease=0.5382`, weapon `pulse_dmg_up2=0.36`, and weapon `pulse_dmg_up3=0.72`. Constant electro increases `0.1495 + 0.24916667 + 0.288 = 0.68666667` do apply. Conduct level 1 supplies a spell-damage-taken/easy-damage multiplier of `1.12` in the verified timing.

## Audited segment

With panel attack `8358`, Rodin defense `100`, and no crit/stagger modifiers, segment 2 is:

```text
8358 * 0.9315 * 2.945 * 1.22 * 0.5 = 13986.22016
```

Verified critical ultimate-state combo after the third enhanced normal-attack heavy hit, against Conduct level 1:

```text
8358 * 5.4 * 1.687 * 1.12 * 1.26 * 1.5 * 0.5 = 80586.26737
```

Use underlying `2.94486667` for precision when reproducing raw damage; use `2.945` when matching the supplied table's rounded input.

## Luo Xi tail-hit guardrails

- Luo Xi ultimate tail hit is `chr_0028_wulfa_ultimate_skill.atk_scale_3 = 7.5`.
- Exclude `atk_scale_crit_fire`, bleed/boiling blood follow-up damage, burn ticks, corrosion damage, and any post-hit proc when the requested target is only the 750% segment.
- If the user supplies Luo Xi panel/base attack as `828`, use it as the pre-percent attack input and report that it conflicts with the simple raw `character + weapon` reconstruction.
- Luo Xi combo can provide crit rate and crit damage before the ultimate tail only if the combo hit has landed and the user's combo-stack cap allows it.
- Do not treat `chr_0028_wulfa_combo_3_skill.damage_add` as the ultimate tail-hit combo multiplier. With one combo stack, the ultimate combo zone is `1.20`. Keep Luo Xi's combo blackboard buff separate from the global combo-zone rules unless implementation evidence proves it applies to the final hit.
- For crit-only tail-hit calculations, a common verified crit zone is `2.60 = 1.50 base + 0.50 Luo Xi combo crit-damage buff + 0.60 Luo Xi ultimate claw-mark crit-damage-to-bleed target`.
- Luo Xi claw-mark / `爪印斫痕` `damage_up` (for example `0.12` at talent node 2) is not a damage-increase-zone source. It is a target damage-taken / easy-damage style modifier; include it only in the matching zone and do not use it to close the damage-increase sum.
- For the current Luo Xi 90 Rodin non-stagger audit, when `警用套` is requested, equip the complete M.I. Police set across armor, gloves, and both accessory slots. Do not replace a Police slot with the 50-style Yinglung radar merely to force a target panel value.
- Verify exact item IDs and refined instance IDs in the imported project; set activation requires three matching pieces.
- The reference damage-increase zone for that shell is:
  `1 + 0.560625 + 0.67275 + 0.64 + 0.248 + 0.16 + 0.16 = 3.441375` (display `344.1%`).
  The additive sources are Police hand ultimate, 50式应龙 radar ultimate, `狼之绯` level-4 full 16-stack physical/fire damage (`0.016*16 + 0.384`), `使命必达` level-4 with one airborne target (`0.192 + 0.056`), `长息` 3-piece, and `拓荒` 3-piece.

## Corrosion resistance zone

- Rodin / “碾骨之拳”罗丹 is listed with 0 fire, natural, electro, cold, and physical resistance in the research table.
- Corrosion is triggered by applying Natural attachment to a target already carrying another spell attachment. For a fire-tail setup this should be ordered as `灼热附着 -> 自然附着 -> 腐蚀`.
- Level-4 corrosion lowers all resistance by `7.2` initially and ramps by `1.68` per second to a cap of `24`. Against 0 resistance, use resistance zones:
  - initial: `1.072`;
  - full cap: `1.24`.

## Import audit

- After changing equipment, food, forced-crit flags, or custom modifiers, re-import the JSON and read the displayed final hit.
- The former `872079`/`850575` claims were not interchangeable: `850575` depended on an unsourced `+760` flat-ATK alignment modifier. Removing it produced `592511` for the 750% hit in the corrected full-Police project. Record mismatches instead of adjusting the formula to fit the target.
- Treat full corrosion as conditional on waiting long enough before the final hit.

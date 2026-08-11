---
name: endfield-team-search
description: Search and audit Endfield team, weapon, equipment, buff, and combat-timeline candidates for a target damage threshold. Use when asked to optimize a character build, find a team that reaches a damage target, compare community build priors against raw data, or produce a forward-derived Endfield damage formula from the local repository tables.
---

# Endfield Team Search

Use this skill to find a plausible high-damage Endfield setup, then hand the winning candidate to `endfield-damage-calculator` style auditing. The goal is not to "believe" a build guide; the goal is to turn candidate ideas into an explicit formula whose every buff has a source, trigger, stack count, duration, and damage zone.

## Core workflow

1. Define hard constraints before searching: target enemy, damage segment, crit/non-crit, stagger state, allowed potentials, weapon potentials, food/stage buffs, stack limits, and forbidden assumptions.
2. Build a candidate pool from three sources:
   - local raw tables and `data/normalized/.../search.txt`;
   - repository knowledge and research notes;
   - external/community guides only as candidate priors, never as numeric authority.
3. Normalize every candidate into a buff card with: provider, source ID/name, condition, duration, max stack, affected target, affected skill tags/elements, numerical value, and zone.
4. Search combinations under the user's constraints. Keep same-zone increases additive, multiply separate zones, and reject candidates whose trigger cannot fit the timeline.
5. For each promising result, produce a timeline: pre-buffs, target debuffs/statuses, stack-building hits, final damage hit, and post-hit effects excluded from the target segment.
6. Audit the final formula from raw tables. If raw tables conflict with a user-supplied measured panel value, use the user value only when explicitly requested and report the mismatch.

## Data authority

- Use local raw tables as the numeric source of truth: `data/raw/<version>/TableCfg/`.
- Use `search.txt` as an index only; verify used values in raw tables.
- Use community sources to answer "what should I try first?" not "what is the multiplier?"
- If a value cannot be found locally or in an explicit user input, mark it as an assumption or exclude it.

## Search method

Prefer scripts for repeated enumeration. A useful search script should:

- load characters, skills, potentials, weapons, weapon skill patches, equipment, and equipment suits;
- extract blackboard fields and descriptions containing attack, damage, crit damage, amplification, vulnerability, defense, resistance, combo, elemental damage, ultimate damage, and target damage-taken terms;
- apply rarity rules before evaluating potentials and weapon skill levels;
- enumerate equipment pieces by final refined attribute values;
- output both a ranked candidate list and a rejected list with reasons.

Use `references/search-rules.md` for the exact guardrails and output schema. `scripts/search_luoqian_tail.py` is a starter script for Luo Xi / Luoqian tail-hit work; adapt it rather than rewriting ad hoc search code.

## Formal optimization pipeline

For threshold problems, model the search as data first and prose second:

1. Extract buff cards into a typed table: source, owner, raw ID, value, zone, condition, duration, stack rule, target filter, and rejection reason.
2. Encode the user's constraints as hard filters before ranking: teammate rarity/potential, weapon rarity/potential and effective skill level, combo stack cap, stagger state, final segment ID, and excluded follow-up hits.
3. Enumerate equipment and support shells with a small script. For every candidate, compute exact zone products and also emit the minimal missing multiplier to reach the target.
4. Run a timeline validator after the numeric search. Reject numerically strong builds if the status order cannot apply the buff before the requested hit.
5. Keep "community guide priors" separate from numeric authority: use guides to seed candidates such as Police set, Wolf Guard fire teams, or Aglina support, then verify all values in local tables.
6. If a candidate reaches the target only through disputed mechanics, report it as conditional and provide a strict value without that mechanic.

## Community guide pipeline

When internet/community crawling is allowed or requested:

1. Search Bilibili, Xiaohongshu, NGA, wiki, and guide repos for common teams, equipment sets, and rotations.
2. Convert claims into candidate priors only, e.g. "Luo Xi often uses M.I. Police set" or "try Levatin/Wolf Guard fire team".
3. Re-map names to local IDs and verify the actual values from local tables.
4. Keep a source note beside the candidate, but do not cite it as proof of the formula unless the local table confirms the number.

Use community priors especially for:

- common equipment set choices and main-stat preferences;
- realistic rotations and whether a status is commonly regarded as easy or hard to maintain;
- teammate shells worth formal enumeration.

Never use community screenshots to override local raw values unless the user explicitly supplies the screenshot value as an input.

## Rejection rules

Reject or flag any candidate that:

- uses a forbidden potential, weapon potential, or stack count;
- relies on a status the timeline cannot apply before the final hit;
- applies a buff to the wrong skill type, element, damage tag, or target;
- counts an extra tick, follow-up hit, abnormal damage, bleed/burn proc, or post-hit effect as part of the requested segment;
- stacks same-named set effects when the data says the effect cannot stack;
- uses max search-index values when the user specified lower weapon potential or skill level.

## Final handoff

For the winning build, report:

- exact team and gear;
- all buff cards grouped by main character then teammates;
- attack zone formula;
- damage-increase zone;
- crit zone;
- amplification/vulnerability/damage-taken/combo/stagger/defense/resistance zones;
- final damage;
- uncertainty and sensitivity to disputed mechanics.

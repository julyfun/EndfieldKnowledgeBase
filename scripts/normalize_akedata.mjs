import fs from 'node:fs/promises';

const root = 'C:/Users/julyfun/Documents/GitHub/julyfun/EndfieldKnowledgeBase';
const raw = `${root}/data/raw/1.4.4-8764515-7/TableCfg`;
const out = `${root}/data/normalized/1.4.4-8764515-7`;
await fs.mkdir(out, { recursive: true });

function parseBig(text) {
  const quoted = text
    .replace(/(?<!["\w.])-\d{16,}(?![\w.])/g, m => `"${m}"`)
    .replace(/(?<!["\w.-])\d{16,}(?![\w.])/g, m => `"${m}"`);
  return JSON.parse(quoted);
}
async function load(name) { return parseBig(await fs.readFile(`${raw}/${name}.json`, 'utf8')); }
const [chars, growth, potentials, effects, skills, weapons, weaponTalents, suits, equips, items] = await Promise.all([
  'CharacterTable','CharGrowthTable','CharacterPotentialTable','PotentialTalentEffectTable','SkillPatchTable',
  'WeaponBasicTable','WeaponTalentTemplateTable','EquipSuitTable','EquipTable','ItemTable'
].map(load));
const textMap = await load('I18nTextTable_CN');

const tx = (v) => {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return textMap[String(v)] ?? '';
  if (typeof v === 'object') return String(v.text || textMap[String(v.id)] || '').trim();
  return '';
};
const clean = (s) => String(s || '').replace(/\s+/g, ' ').replace(/[<>]/g, '').trim();
const blackboard = (bundle) => Object.fromEntries((bundle?.blackboard || []).map(x => [x.key, x.valueStr || x.value]));
const maxPatch = (id) => {
  const bundles = skills[id]?.SkillPatchDataBundle || [];
  return bundles.length ? bundles[bundles.length - 1] : null;
};
const patchSummary = (id) => {
  const b = maxPatch(id);
  if (!b) return null;
  return { skillId: id, level: b.level, name: clean(tx(b.skillName)), description: clean(tx(b.description)), tagId: b.tagId, blackboard: blackboard(b) };
};
const attrsAtMax = (row) => {
  const arr = row?.attributes || [];
  const picked = arr.filter(x => x.breakStage === 4).at(-1) || arr.at(-1);
  return Object.fromEntries((picked?.Attribute?.attrs || []).map(x => [String(x.attrType), x.attrValue]));
};
const effectSummary = (id) => {
  const e = effects[id];
  if (!e) return null;
  return { effectId: id, description: clean(tx(e.desc)), dataList: (e.dataList || []).map(d => ({
    modifyType: d.modifyType,
    attrModifier: d.attrModifier,
    attachBuff: d.attachBuff?.buffId ? { buffId: d.attachBuff.buffId, blackboard: blackboard(d.attachBuff) } : undefined,
    attachSkill: d.attachSkill?.skillId || undefined,
    skillBbModifier: d.skillBbModifier,
    skillParamModifier: d.skillParamModifier
  })) };
};

const characterRecords = Object.entries(chars).map(([id, row]) => {
  const g = growth[id] || {};
  const item = items[id] || {};
  const skillGroups = Object.values(g.skillGroupMap || {}).map(group => ({
    groupId: group.skillGroupId, type: group.skillGroupType, name: clean(tx(group.name)), description: clean(tx(group.desc)),
    skills: (group.skillIdList || []).map(patchSummary).filter(Boolean)
  }));
  const talentNodes = Object.values(g.talentNodeMap || {}).map(n => {
    const p = n.passiveSkillNodeInfo || {};
    return { nodeId: n.nodeId, nodeType: n.nodeType, breakStage: p.breakStage, index: p.index, level: p.level,
      name: clean(tx(p.name)), effect: p.talentEffectId ? effectSummary(p.talentEffectId) : null,
      attributeModifiers: n.attributeNodeInfo?.attributeModifiers || [] };
  }).filter(n => n.effect || n.attributeModifiers.length);
  const potentialLevels = (potentials[id]?.potentialUnlockBundle || []).slice().sort((a,b)=>a.level-b.level).map(p => ({
    level: p.level, name: clean(tx(p.name)), effect: effectSummary(p.potentialEffectId), effectId: p.potentialEffectId
  }));
  return { id, name: clean(tx(item.name) || tx(row.name) || tx(g.name) || id), rarity: item.rarity ?? g.rarity ?? row.rarity,
    profession: g.profession, weaponType: g.weaponType, mainAttrType: g.mainAttrType ?? row.mainAttrType,
    maxAttributes: attrsAtMax(row), defaultWeaponId: g.defaultWeaponId, skills: skillGroups, talents: talentNodes, potentials: potentialLevels };
});

const weaponRecords = Object.entries(weapons).map(([id, row]) => {
  const item = items[id] || {};
  return { id, name: clean(tx(item.name) || id), rarity: row.rarity, weaponType: row.weaponType, maxLv: row.maxLv,
    weaponSkillList: (row.weaponSkillList || []).map(patchSummary).filter(Boolean), weaponPotentialSkill: patchSummary(row.weaponPotentialSkill),
    talentTemplateId: row.talentTemplateId, breakthroughTemplateId: row.breakthroughTemplateId, levelTemplateId: row.levelTemplateId };
});

const setRecords = Object.entries(suits).map(([id, row]) => ({
  id, name: clean(tx(row.list?.[0]?.suitName) || id), members: row.equipList || [], effects: (row.list || []).map(x => ({ count: x.equipCnt, skillId: x.skillID, skill: patchSummary(x.skillID) }))
}));

await fs.writeFile(`${out}/characters.json`, JSON.stringify(characterRecords, null, 2));
await fs.writeFile(`${out}/weapons.json`, JSON.stringify(weaponRecords, null, 2));
await fs.writeFile(`${out}/sets.json`, JSON.stringify(setRecords, null, 2));

const lines = [];
for (const c of characterRecords) {
  lines.push(`角色 | ${c.name} | id=${c.id} | 稀有度=${c.rarity} | 职业=${c.profession} | 武器类型=${c.weaponType} | 主属性=${c.mainAttrType}`);
  lines.push(`  满级基础属性(attrType)=${JSON.stringify(c.maxAttributes)} | 默认武器=${c.defaultWeaponId || ''}`);
  for (const g of c.skills) for (const s of g.skills) lines.push(`技能 | ${c.name} | ${g.name || g.groupId} | ${s.name || s.skillId} | id=${s.skillId} | blackboard=${JSON.stringify(s.blackboard)} | 描述=${s.description}`);
  for (const t of c.talents) lines.push(`天赋节点 | ${c.name} | node=${t.nodeId} | level=${t.level} | effect=${t.effect?.effectId || ''} | 描述=${t.effect?.description || ''} | attr=${JSON.stringify(t.attributeModifiers)}`);
  for (const p of c.potentials) lines.push(`潜能 | ${c.name} | 潜能${p.level} | effect=${p.effectId} | 描述=${p.effect?.description || ''} | data=${JSON.stringify(p.effect?.dataList || [])}`);
}
for (const w of weaponRecords) {
  lines.push(`武器 | ${w.name} | id=${w.id} | 稀有度=${w.rarity} | 类型=${w.weaponType} | 等级上限=${w.maxLv}`);
  for (const s of w.weaponSkillList) lines.push(`武器技能 | ${w.name} | ${s.name || s.skillId} | id=${s.skillId} | blackboard=${JSON.stringify(s.blackboard)} | 描述=${s.description}`);
}
for (const s of setRecords) for (const e of s.effects) lines.push(`套装 | ${s.name} | ${e.count}件 | skill=${e.skillId} | 描述=${e.skill?.description || ''} | blackboard=${JSON.stringify(e.skill?.blackboard || {})}`);
await fs.writeFile(`${out}/search.txt`, lines.join('\n') + '\n');
await fs.writeFile(`${out}/README.md`, `# Endfield normalized data\n\nSource version: 1.4.4 / 8764515-7\n\n- characters.json: ${characterRecords.length} character records\n- weapons.json: ${weaponRecords.length} weapon records\n- sets.json: ${setRecords.length} set records\n- search.txt: grep-oriented compact Chinese lines\n\nPotential levels are preserved explicitly as level 1..5. Empty descriptions mean the localized text ID was not resolved or the source has no text; do not infer an effect from an empty field.\n`);
console.log(JSON.stringify({ characters: characterRecords.length, weapons: weaponRecords.length, sets: setRecords.length, lines: lines.length }));

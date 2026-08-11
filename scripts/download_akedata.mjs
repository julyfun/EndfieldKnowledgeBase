import fs from 'node:fs/promises';
const base = 'https://data.akedata.wiki/public/1.4.4/8764515-7/TableCfg';
const names = [
  'CharacterTable', 'CharGrowthTable', 'CharacterPotentialTable',
  'PotentialTalentEffectTable', 'SkillPatchTable', 'SpaceshipCharSkillTable',
  'SpaceshipSkillTable', 'CharProfessionTable', 'WeaponBasicTable',
  'WeaponTalentTemplateTable', 'WeaponBreakThroughTemplateTable',
  'WeaponUpgradeTemplateTable', 'WeaponUpgradeTemplateSumTable',
  'EquipSuitTable', 'EquipTable', 'EquipFormulaTable',
  'EquipFormulaReverseTable', 'EquipFormulaChainTable', 'EquipPackTable',
  'EquipPackFormulaTable', 'EquipConst', 'EquipTechConst', 'ItemTable',
  'I18nTextTable_CN', 'RichTextStyleTable', 'HyperlinkTextTable'
];
const out = 'C:/Users/julyfun/Documents/GitHub/julyfun/EndfieldKnowledgeBase/data/raw/1.4.4-8764515-7/TableCfg';
await fs.mkdir(out, { recursive: true });
for (const name of names) {
  const res = await fetch(`${base}/${name}.json`);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  await fs.writeFile(`${out}/${name}.json`, Buffer.from(await res.arrayBuffer()));
  console.log(name);
}

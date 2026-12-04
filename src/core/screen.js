// The EU / China screen — shown as a note, never used to hide a product (owner's decision, Dec 2026).
//
// This app follows the Malaysian register: every product it lists is legal here. The sister apps (trunk disease,
// Pinholeborer) and the Fieldwise reference go further and list only actives approved in the EU and not banned in
// China. Here the same screen is shown on the product instead, at two levels:
//   • China (strong): banned or restricted for durian in China, the main export market.
//   • EU (quiet): not approved in the EU.
// When two options have the same evidence rating, the one with a product that passes ranks first (recommend.js).
// Malaysian law and the product label still decide what may be used.

const s3 = (en, zh, ms) => ({ en, zh, ms });

// China, Ministry of Agriculture and Rural Affairs, list of banned and restricted pesticides (2026).
export const CHINA_SOURCE = {
  t: 'MARA (China) Dept. of Agro-product Quality Safety Supervision — 禁限用农药名录 (2026)',
  url: 'https://jgs.moa.gov.cn/gzdt/jgjdt/202608/P020260825525332962180.pdf',
};
const ON_FRUIT = s3(
  'Banned in China on fruit (瓜果), so on durian.',
  '中国禁止在瓜果上使用，榴莲也在其内。',
  'Diharamkan di China pada buah-buahan (瓜果), jadi termasuk durian.',
);
export const CHINA = {
  // 限制使用的农药: 乙酰甲胺磷 丁硫克百威 乐果 — 禁止在蔬菜、瓜果、茶叶、菌类、中草药材上使用。
  acephate: ON_FRUIT,
  carbosulfan: ON_FRUIT,
  dimethoate: ON_FRUIT,
  // 氟虫腈 — 禁止在所有农作物上使用（玉米等部分旱田种子包衣除外）。
  fipronil: s3(
    'Banned in China on all crops (only some seed coatings allowed).',
    '中国禁止在所有农作物上使用（仅部分种子包衣除外）。',
    'Diharamkan di China pada semua tanaman (hanya sebahagian salutan biji dibenarkan).',
  ),
};

// EU Pesticides Database (checked Dec 2026). Insecticides already carry their EU status from the rotation
// database (chemDb `eu`); these are the disease and other products, with their EU record numbers.
export const EU_SOURCE = { t: 'EU Pesticides Database — active substances', url: 'https://ec.europa.eu/food/plant/pesticides/eu-pesticides-database/start/screen/active-substances' };
const NOT_APPROVED = s3('Not approved in the EU', '欧盟未批准使用', 'Tidak diluluskan di EU');
export const EU_LOCAL = {
  carbendazim: 506, 'thiophanate-methyl': 807, hexaconazole: 126, propiconazole: 75, prochloraz: 59,
  pencycuron: 1192, validamycin: 188, dimethomorph: 644, mancozeb: 277, propineb: 76, glufosinate: 79,
  permethrin: 968, spiromesifen: 1169,
};
// Insecticide notes that are not a failure of the screen (malathion: EU approval still current, restricted use).
const EU_NOTE_ONLY = new Set(['malathion']);

/** The screen for one product: { china: {en,zh,ms}|null, euFail: bool, euText: {en,zh}|null, level: 0 pass | 1 EU | 2 China }. */
export function screenOf(c) {
  if (!c) return { china: null, euFail: false, euText: null, level: 0 };
  const china = CHINA[c.id] || null;
  const euFail = c.id in EU_LOCAL || (!!c.eu && !EU_NOTE_ONLY.has(c.id));
  const euText = c.eu || (c.id in EU_LOCAL ? NOT_APPROVED : null);
  return { china, euFail, euText, level: china ? 2 : euFail ? 1 : 0 };
}

/** True when the product passes: approved in the EU and not banned for durian in China. */
export const passesScreen = (c) => screenOf(c).level === 0;

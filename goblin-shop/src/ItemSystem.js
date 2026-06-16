// ─────────────────────────────────────────────────────────────────────────────
// ItemSystem.js — Goblin Shopkeeper
// ─────────────────────────────────────────────────────────────────────────────

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

export const RARITIES = {
  COMMON:    { id: 'common',    label: 'Common',    color: '#9d9d9d', weight: 60, multiplier: 1.0  },
  UNCOMMON:  { id: 'uncommon',  label: 'Uncommon',  color: '#1eff00', weight: 25, multiplier: 2.5  },
  RARE:      { id: 'rare',      label: 'Rare',      color: '#0070dd', weight: 10, multiplier: 6.0  },
  EPIC:      { id: 'epic',      label: 'Epic',      color: '#a335ee', weight: 4,  multiplier: 15.0 },
  LEGENDARY: { id: 'legendary', label: 'Legendary', color: '#ff8000', weight: 1,  multiplier: 40.0 },
};

export const ITEM_CATEGORIES = {
  WEAPON: 'weapon',
  ARMOR:  'armor',
  POTION: 'potion',
  SCROLL: 'scroll',
  GEM:    'gem',
  MISC:   'misc',
};

// ─── ITEM TEMPLATES ───────────────────────────────────────────────────────────

const TEMPLATES = {
  weapon: [
    { name: 'Dagger',      baseValue: 15,  statRange: { atk: [2, 5]  } },
    { name: 'Short Sword', baseValue: 30,  statRange: { atk: [4, 8]  } },
    { name: 'Long Sword',  baseValue: 60,  statRange: { atk: [7, 14] } },
    { name: 'Battle Axe',  baseValue: 75,  statRange: { atk: [9, 16] } },
    { name: 'War Hammer',  baseValue: 90,  statRange: { atk: [10,18], spd: [-2,-1] } },
    { name: 'Rapier',      baseValue: 55,  statRange: { atk: [5, 10], spd: [1, 3]  } },
    { name: 'Staff',       baseValue: 40,  statRange: { atk: [3, 7],  mgk: [3, 8]  } },
    { name: 'Wand',        baseValue: 50,  statRange: { atk: [2, 4],  mgk: [5, 12] } },
    { name: 'Crossbow',    baseValue: 80,  statRange: { atk: [8, 15] } },
    { name: 'Spear',       baseValue: 45,  statRange: { atk: [6, 12] } },
  ],
  armor: [
    { name: 'Leather Cap',   baseValue: 10,  statRange: { def: [1, 3]  } },
    { name: 'Cloth Robe',    baseValue: 12,  statRange: { def: [1, 2],  mgk: [1, 4] } },
    { name: 'Leather Tunic', baseValue: 20,  statRange: { def: [2, 5]  } },
    { name: 'Chain Mail',    baseValue: 50,  statRange: { def: [5, 10] } },
    { name: 'Plate Armor',   baseValue: 90,  statRange: { def: [9, 18], spd: [-3,-1] } },
    { name: 'Iron Shield',   baseValue: 35,  statRange: { def: [4, 8]  } },
    { name: 'Magic Cloak',   baseValue: 45,  statRange: { def: [2, 4],  mgk: [3, 7] } },
    { name: 'Boots',         baseValue: 15,  statRange: { def: [1, 3],  spd: [1, 2] } },
    { name: 'Gauntlets',     baseValue: 25,  statRange: { def: [2, 5],  atk: [1, 3] } },
    { name: 'Helm',          baseValue: 30,  statRange: { def: [3, 7]  } },
  ],
  potion: [
    { name: 'Health Potion',     baseValue: 20, effect: { type: 'heal',    value: [20, 40]  } },
    { name: 'Mana Potion',       baseValue: 20, effect: { type: 'mana',    value: [20, 40]  } },
    { name: 'Stamina Brew',      baseValue: 18, effect: { type: 'stamina', value: [15, 30]  } },
    { name: 'Strength Elixir',   baseValue: 35, effect: { type: 'buff',    stat: 'atk', value: [3, 8],  duration: [30, 60] } },
    { name: 'Speed Tonic',       baseValue: 30, effect: { type: 'buff',    stat: 'spd', value: [2, 5],  duration: [20, 45] } },
    { name: 'Magic Brew',        baseValue: 35, effect: { type: 'buff',    stat: 'mgk', value: [3, 8],  duration: [30, 60] } },
    { name: 'Defense Draught',   baseValue: 30, effect: { type: 'buff',    stat: 'def', value: [3, 8],  duration: [25, 50] } },
    { name: 'Antidote',          baseValue: 15, effect: { type: 'cure',    cures: ['poison', 'bleed']  } },
    { name: 'Invisibility Vial', baseValue: 60, effect: { type: 'stealth',                duration: [10, 20] } },
    { name: 'Explosive Flask',   baseValue: 40, effect: { type: 'damage',  value: [15, 35] } },
  ],
  scroll: [
    { name: 'Scroll of Fireball',    baseValue: 45, effect: { type: 'spell', spell: 'fireball',   damage: [20, 50] } },
    { name: 'Scroll of Ice Bolt',    baseValue: 40, effect: { type: 'spell', spell: 'ice_bolt',   damage: [15, 40] } },
    { name: 'Scroll of Lightning',   baseValue: 55, effect: { type: 'spell', spell: 'lightning',  damage: [25, 60] } },
    { name: 'Scroll of Healing',     baseValue: 35, effect: { type: 'spell', spell: 'heal',       heal:   [25, 60] } },
    { name: 'Scroll of Teleport',    baseValue: 50, effect: { type: 'util',  spell: 'teleport'             } },
    { name: 'Scroll of Identify',    baseValue: 20, effect: { type: 'util',  spell: 'identify'             } },
    { name: 'Scroll of Town Portal', baseValue: 30, effect: { type: 'util',  spell: 'town_portal'          } },
    { name: 'Scroll of Confusion',   baseValue: 35, effect: { type: 'spell', spell: 'confuse',    duration: [2, 5]  } },
    { name: 'Scroll of Summon',      baseValue: 70, effect: { type: 'spell', spell: 'summon'               } },
    { name: 'Scroll of Curse',       baseValue: 40, effect: { type: 'spell', spell: 'curse',      duration: [5, 10] } },
  ],
  gem: [
    { name: 'Ruby',     baseValue: 50,  bonus: { atk: [1, 4] } },
    { name: 'Sapphire', baseValue: 50,  bonus: { mgk: [1, 4] } },
    { name: 'Emerald',  baseValue: 50,  bonus: { def: [1, 4] } },
    { name: 'Topaz',    baseValue: 50,  bonus: { spd: [1, 3] } },
    { name: 'Diamond',  baseValue: 120, bonus: { atk: [2, 5], def: [2, 5] } },
    { name: 'Amethyst', baseValue: 60,  bonus: { mgk: [2, 6] } },
    { name: 'Onyx',     baseValue: 45,  bonus: { def: [2, 5] } },
    { name: 'Pearl',    baseValue: 40,  bonus: { lck: [1, 5] } },
    { name: 'Opal',     baseValue: 70,  bonus: { mgk: [1, 3], spd: [1, 2] } },
    { name: 'Garnet',   baseValue: 35,  bonus: { atk: [1, 3], lck: [1, 2] } },
  ],
  misc: [
    { name: 'Lucky Charm',    baseValue: 25,  bonus: { lck: [2, 8] }, tags: ['trinket']            },
    { name: "Thief's Tools",  baseValue: 30,                           tags: ['utility', 'stealth'] },
    { name: 'Rope',           baseValue: 5,                            tags: ['utility']             },
    { name: 'Lantern',        baseValue: 10,                           tags: ['utility', 'light']   },
    { name: 'Map Fragment',   baseValue: 15,                           tags: ['quest']               },
    { name: 'Old Coin',       baseValue: 3,                            tags: ['collectible']         },
    { name: 'Goblin Ear',     baseValue: 2,                            tags: ['trophy']              },
    { name: 'Dragon Scale',   baseValue: 100,                          tags: ['crafting']            },
    { name: 'Runestone',      baseValue: 55,                           tags: ['crafting', 'magic']  },
    { name: 'Cursed Idol',    baseValue: 80,                           tags: ['cursed', 'artifact'] },
  ],
};

// Rarity name prefixes for flavor
const RARITY_PREFIXES = {
  common:    [],
  uncommon:  ['Fine', 'Quality', 'Sturdy', 'Keen'],
  rare:      ['Superior', 'Refined', 'Enchanted', 'Masterwork'],
  epic:      ['Ancient', 'Runic', 'Arcane', 'Heroic'],
  legendary: ['Divine', 'Mythical', 'Godforged', 'Eternal'],
};

// ─── INTERNAL UTILITIES ───────────────────────────────────────────────────────

const randInt   = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randPick  = (arr)      => arr[Math.floor(Math.random() * arr.length)];

/**
 * Weighted random selection. Each item must have a numeric `.weight` property.
 * @param {Array<{weight: number}>} items
 * @returns {Object}
 */
const weightedRandom = (items) => {
  const total = items.reduce((sum, i) => sum + i.weight, 0);
  let roll = Math.random() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
};

/**
 * Resolves a [min, max] tuple to a concrete integer; passes non-array values through.
 */
const resolveRange = (range) =>
  Array.isArray(range) ? randInt(range[0], range[1]) : range;

/**
 * Resolves every [min, max] value in a flat object one level deep.
 */
const resolveRanges = (obj) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, resolveRange(v)]));

// ─── RARITY API ───────────────────────────────────────────────────────────────

/**
 * Rolls a rarity using the weight table.
 *
 * @param {number} [luckBonus=0] - 0–100. Shifts weight from Common toward rarer tiers.
 * @returns {Object} Rarity definition ({ id, label, color, weight, multiplier }).
 */
export const rollRarity = (luckBonus = 0) => {
  const list = Object.values(RARITIES);

  if (luckBonus <= 0) return weightedRandom(list);

  // Reduce Common weight by luckBonus; redistribute proportionally to rarer tiers.
  const adjusted = list.map((r, i) => ({
    ...r,
    weight: Math.max(0, r.weight + (i === 0 ? -luckBonus : luckBonus * (i / (list.length - 1)))),
  }));
  return weightedRandom(adjusted);
};

/**
 * Looks up a rarity by string key (case-insensitive). Defaults to COMMON.
 *
 * @param {string} key - e.g. 'rare' | 'EPIC'
 * @returns {Object} Rarity definition.
 */
export const getRarityByKey = (key) =>
  RARITIES[key?.toUpperCase()] ?? RARITIES.COMMON;

// ─── VALUE CALCULATION ────────────────────────────────────────────────────────

/**
 * Calculates the intrinsic gold value of a generated item.
 *
 * Formula:
 *   baseValue × rarityMultiplier
 *   + Σ|stats| × multiplier × 1.5
 *   + Σ|bonus| × multiplier × 2.0
 *   + effectValue × multiplier × 0.5   (when applicable)
 *
 * @param {Object} item - A generated item object (must contain `rarity` and `baseValue`).
 * @returns {number} Gold value (floor).
 */
export const calculateBaseValue = (item) => {
  const rarity = getRarityByKey(item.rarity);
  let value = (item.baseValue ?? 10) * rarity.multiplier;

  if (item.stats) {
    const total = Object.values(item.stats).reduce((s, v) => s + Math.abs(v), 0);
    value += total * rarity.multiplier * 1.5;
  }

  if (item.bonus) {
    const total = Object.values(item.bonus).reduce((s, v) => s + Math.abs(v), 0);
    value += total * rarity.multiplier * 2.0;
  }

  if (item.effect?.value != null && !Array.isArray(item.effect.value)) {
    value += item.effect.value * rarity.multiplier * 0.5;
  }

  return Math.floor(value);
};

/**
 * Derives shop buy/sell prices from a base gold value.
 *
 * @param {number} baseValue
 * @param {Object} [opts]
 * @param {number} [opts.buyMarkup=1.3]    - Player pays this × baseValue.
 * @param {number} [opts.sellMarkdown=0.4] - Goblin pays this × baseValue for player's items.
 * @returns {{ buyPrice: number, sellPrice: number }}
 */
export const calculateShopPrices = (baseValue, { buyMarkup = 1.3, sellMarkdown = 0.4 } = {}) => ({
  buyPrice:  Math.max(1, Math.floor(baseValue * buyMarkup)),
  sellPrice: Math.max(1, Math.floor(baseValue * sellMarkdown)),
});

// ─── ITEM GENERATION ──────────────────────────────────────────────────────────

/**
 * Generates a single random item.
 *
 * @param {Object} [opts]
 * @param {string} [opts.category]  - Force a category key from ITEM_CATEGORIES.
 * @param {string} [opts.rarityKey] - Force a rarity key from RARITIES (e.g. 'EPIC').
 * @param {number} [opts.luckBonus] - Luck modifier passed to rollRarity (0–100).
 *
 * @returns {{
 *   id:             string,
 *   name:           string,
 *   baseName:       string,
 *   category:       string,
 *   rarity:         string,
 *   rarityLabel:    string,
 *   rarityColor:    string,
 *   baseValue:      number,
 *   calculatedValue:number,
 *   buyPrice:       number,
 *   sellPrice:      number,
 *   stats?:         Object,
 *   effect?:        Object,
 *   bonus?:         Object,
 *   tags?:          string[],
 * }}
 */
export const generateItem = ({ category, rarityKey, luckBonus = 0 } = {}) => {
  // Pick category
  const categoryKeys    = Object.values(ITEM_CATEGORIES);
  const resolvedCat     = category ?? randPick(categoryKeys);

  // Pick template from category pool
  const pool     = TEMPLATES[resolvedCat] ?? TEMPLATES.misc;
  const template = randPick(pool);

  // Roll or force rarity
  const rarity = rarityKey ? getRarityByKey(rarityKey) : rollRarity(luckBonus);

  // Build display name with optional rarity prefix
  const prefixes    = RARITY_PREFIXES[rarity.id] ?? [];
  const prefix      = prefixes.length > 0 ? `${randPick(prefixes)} ` : '';
  const displayName = `${prefix}${template.name}`;

  // Resolve stat ranges
  const stats  = template.statRange ? resolveRanges(template.statRange)  : undefined;
  const bonus  = template.bonus     ? resolveRanges(template.bonus)      : undefined;

  // Resolve effect ranges (some keys are arrays, some are scalars or strings)
  let effect;
  if (template.effect) {
    effect = { ...template.effect };
    for (const key of ['value', 'damage', 'heal', 'duration']) {
      if (Array.isArray(effect[key])) effect[key] = resolveRange(effect[key]);
    }
  }

  // Assemble base item
  const item = {
    id:          crypto.randomUUID(),
    name:        displayName,
    baseName:    template.name,
    category:    resolvedCat,
    rarity:      rarity.id,
    rarityLabel: rarity.label,
    rarityColor: rarity.color,
    baseValue:   template.baseValue ?? 10,
    ...(stats  && { stats  }),
    ...(effect && { effect }),
    ...(bonus  && { bonus  }),
    ...(template.tags && { tags: [...template.tags] }),
  };

  // Attach calculated value and shop prices
  const calculatedValue = calculateBaseValue(item);
  const prices          = calculateShopPrices(calculatedValue);

  return { ...item, calculatedValue, ...prices };
};

/**
 * Generates `count` random items, all with the same optional constraints.
 *
 * @param {number} count
 * @param {Object} [opts] - Same options as generateItem.
 * @returns {Object[]}
 */
export const generateItems = (count, opts = {}) =>
  Array.from({ length: count }, () => generateItem(opts));

/**
 * Generates a full shop inventory with a realistic rarity spread.
 *
 * @param {Object} [opts]
 * @param {number}   [opts.size=12]       - Total number of items in the shop.
 * @param {number}   [opts.luckBonus=0]   - Applied to every rarity roll.
 * @param {string[]} [opts.categories]    - Restrict to specific category keys; null = all.
 * @returns {Object[]}
 */
export const generateShopInventory = ({
  size       = 12,
  luckBonus  = 0,
  categories = null,
} = {}) => {
  const catKeys = categories ?? Object.values(ITEM_CATEGORIES);
  return Array.from({ length: size }, () =>
    generateItem({ category: randPick(catKeys), luckBonus })
  );
};

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Returns a human-readable stat block string for an item.
 *
 * @param {Object} item
 * @returns {string}
 */
export const formatItemStats = (item) => {
  const parts = [];

  if (item.stats) {
    for (const [k, v] of Object.entries(item.stats)) {
      parts.push(`${k.toUpperCase()}: ${v >= 0 ? '+' : ''}${v}`);
    }
  }

  if (item.bonus) {
    for (const [k, v] of Object.entries(item.bonus)) {
      parts.push(`${k.toUpperCase()}: +${v} ✦`);
    }
  }

  if (item.effect) {
    const e = item.effect;
    if      (e.value    != null) parts.push(`${e.type}: ${e.value}`);
    else if (e.damage   != null) parts.push(`Damage: ${e.damage}`);
    else if (e.heal     != null) parts.push(`Heal: ${e.heal}`);
    else if (e.spell)            parts.push(`Spell: ${e.spell}`);
    else                         parts.push(`Effect: ${e.type}`);
    if (e.duration != null)      parts.push(`${e.duration}s`);
  }

  return parts.join('  |  ') || 'No stats';
};

/**
 * Sorts an item array by a given field.
 *
 * @param {Object[]} items
 * @param {'name'|'rarity'|'calculatedValue'|'category'} [field='calculatedValue']
 * @param {'asc'|'desc'} [order='desc']
 * @returns {Object[]}
 */
export const sortItems = (items, field = 'calculatedValue', order = 'desc') => {
  const rarityOrder = Object.keys(RARITIES); // COMMON → LEGENDARY index 0–4
  return [...items].sort((a, b) => {
    let av = a[field];
    let bv = b[field];
    if (field === 'rarity') {
      av = rarityOrder.indexOf(a.rarity.toUpperCase());
      bv = rarityOrder.indexOf(b.rarity.toUpperCase());
    }
    if (av === bv) return 0;
    return order === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
  });
};

/**
 * Filters items by one or more rarity IDs.
 *
 * @param {Object[]} items
 * @param {string[]} rarityIds - e.g. ['rare', 'epic', 'legendary']
 * @returns {Object[]}
 */
export const filterByRarity = (items, rarityIds) => {
  const keys = rarityIds.map((k) => k.toLowerCase());
  return items.filter((item) => keys.includes(item.rarity));
};

/**
 * Filters items by category.
 *
 * @param {Object[]} items
 * @param {string} category - e.g. 'weapon'
 * @returns {Object[]}
 */
export const filterByCategory = (items, category) =>
  items.filter((item) => item.category === category);

/**
 * Returns a summary count of rarities in a set of items.
 * Useful for debugging loot table distribution.
 *
 * @param {Object[]} items
 * @returns {Record<string, number>} e.g. { common: 7, uncommon: 3, rare: 1, ... }
 */
export const rarityDistribution = (items) =>
  items.reduce((acc, item) => {
    acc[item.rarity] = (acc[item.rarity] ?? 0) + 1;
    return acc;
  }, {});

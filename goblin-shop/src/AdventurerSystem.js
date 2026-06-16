// ─────────────────────────────────────────────────────────────────────────────
// AdventurerSystem.js — Goblin Shopkeeper
// Depends on: ItemSystem.js (generateItem, calculateBaseValue)
// ─────────────────────────────────────────────────────────────────────────────

import { generateItem } from './ItemSystem.js';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

export const ADVENTURER_ARCHETYPES = {
  WARRIOR:  'warrior',
  MAGE:     'mage',
  ROGUE:    'rogue',
  CLERIC:   'cleric',
  RANGER:   'ranger',
  WANDERER: 'wanderer',
};

// ─── ARCHETYPE DEFINITIONS ────────────────────────────────────────────────────
//
// categoryWeights  — 0.0 (never carries) → 1.0 (always carries) per item category
// wealthRange      — [min, max] gold on their person
// greedRange       — [min, max] price multiplier above fair value (>1 = greedy)
// desperationRange — [min, max] discount factor (0 = calm, 1 = selling at any price)
// haggleRange      — [min, max] skill at negotiating counter-offers
// luckBonus        — passed to generateItem's rarity roll (0–100)
//
export const ARCHETYPE_DEFS = {
  warrior: {
    label:           'Seasoned Warrior',
    description:     'Offloads surplus combat gear after clearing a dungeon.',
    wealthRange:     [20,  150],
    greedRange:      [0.80, 1.40],
    desperationRange:[0.20, 0.70],
    haggleRange:     [0.10, 0.30],
    luckBonus:       5,
    categoryWeights: { weapon: 0.85, armor: 0.75, potion: 0.30, scroll: 0.05, gem: 0.15, misc: 0.10 },
  },
  mage: {
    label:           'Wandering Mage',
    description:     'Trades exotic reagents and surplus scrolls for travel funds.',
    wealthRange:     [30,  200],
    greedRange:      [0.90, 1.50],
    desperationRange:[0.15, 0.60],
    haggleRange:     [0.05, 0.20],
    luckBonus:       18,
    categoryWeights: { weapon: 0.10, armor: 0.15, potion: 0.45, scroll: 0.90, gem: 0.65, misc: 0.20 },
  },
  rogue: {
    label:           'Shifty Rogue',
    description:     'Selling items of questionable provenance — no questions asked.',
    wealthRange:     [10,  120],
    greedRange:      [1.10, 1.80],
    desperationRange:[0.40, 1.00],
    haggleRange:     [0.40, 0.80],
    luckBonus:       22,
    categoryWeights: { weapon: 0.60, armor: 0.35, potion: 0.45, scroll: 0.22, gem: 0.88, misc: 0.82 },
  },
  cleric: {
    label:           'Traveling Cleric',
    description:     'Selling duplicate holy supplies to fund their mission.',
    wealthRange:     [25,  160],
    greedRange:      [0.70, 1.10],
    desperationRange:[0.15, 0.55],
    haggleRange:     [0.05, 0.20],
    luckBonus:       8,
    categoryWeights: { weapon: 0.10, armor: 0.32, potion: 0.90, scroll: 0.72, gem: 0.28, misc: 0.18 },
  },
  ranger: {
    label:           'Forest Ranger',
    description:     'Trading practical gear looted from bandits on the road.',
    wealthRange:     [20,  130],
    greedRange:      [0.75, 1.20],
    desperationRange:[0.25, 0.70],
    haggleRange:     [0.10, 0.30],
    luckBonus:       10,
    categoryWeights: { weapon: 0.78, armor: 0.58, potion: 0.62, scroll: 0.15, gem: 0.22, misc: 0.58 },
  },
  wanderer: {
    label:           'Wandering Adventurer',
    description:     'Drifter with a pack full of odds and ends.',
    wealthRange:     [5,   80],
    greedRange:      [0.60, 1.30],
    desperationRange:[0.50, 1.00],
    haggleRange:     [0.10, 0.40],
    luckBonus:       0,
    categoryWeights: { weapon: 0.50, armor: 0.50, potion: 0.50, scroll: 0.40, gem: 0.38, misc: 0.62 },
  },
};

// Weighted spawn pool — warriors and rogues show up most often
const ARCHETYPE_POOL = [
  { key: ADVENTURER_ARCHETYPES.WARRIOR,  weight: 30 },
  { key: ADVENTURER_ARCHETYPES.ROGUE,    weight: 25 },
  { key: ADVENTURER_ARCHETYPES.CLERIC,   weight: 15 },
  { key: ADVENTURER_ARCHETYPES.RANGER,   weight: 15 },
  { key: ADVENTURER_ARCHETYPES.MAGE,     weight: 10 },
  { key: ADVENTURER_ARCHETYPES.WANDERER, weight: 5  },
];

// ─── NAME POOLS ───────────────────────────────────────────────────────────────

const FIRST_NAMES = [
  'Bryn',  'Cael',   'Dorn',  'Edris', 'Fenn',  'Garet',
  'Holt',  'Ira',    'Jax',   'Kira',  'Lorn',  'Mira',
  'Nael',  'Orin',   'Pell',  'Rael',  'Siv',   'Tarn',
  'Ulra',  'Vael',   'Wren',  'Xen',   'Yael',  'Zorn',
  'Aldra', 'Brec',   'Cade',  'Dwyn',  'Eska',  'Florin',
];

const LAST_NAMES = [
  'Ashblade',   'Boldmarch',  'Coldpeak',   'Dustrun',    'Embervale',
  'Farwatch',   'Grimtrek',   'Hardfell',   'Ironpath',   'Jadepeak',
  'Keenedge',   'Lastwatch',  'Mudmarch',   'Northrun',   'Oldpass',
  'Proudtrek',  'Quickstep',  'Roughway',   'Stonepath',  'Truepath',
  'Underthorn', 'Vaultkey',   'Wildstep',   'Xilmark',    'Yellowfen',
];

const BACKSTORIES = [
  'just cleared a dungeon',
  'fleeing unpaid debts',
  'funding a long journey',
  'down on their luck',
  'unloading extra gear',
  'needs gold for supplies',
  'found it in a ruin',
  'won it in a bet',
  'looted it off a boss',
  'retired from adventuring',
  'switching weapon styles',
  'passing through town',
];

// ─── DEAL QUALITY DESCRIPTORS ─────────────────────────────────────────────────
//
// Expressed relative to fairValue (calculatedValue from ItemSystem).
// Thresholds are from the goblin's purchasing perspective.
//
export const DEAL_QUALITY = {
  STEAL:      'steal',      // asking ≤ 45% of fair value
  GOOD:       'good',       // asking ≤ 65% of fair value
  FAIR:       'fair',       // asking ≤ 90% of fair value
  OVERPRICED: 'overpriced', // asking ≤ 130% of fair value
  ABSURD:     'absurd',     // asking > 130% of fair value
};

// ─── UTILITIES ────────────────────────────────────────────────────────────────

const randInt    = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat  = (min, max) => Math.random() * (max - min) + min;
const randPick   = (arr)      => arr[Math.floor(Math.random() * arr.length)];
const clamp      = (v, lo, hi)=> Math.min(hi, Math.max(lo, v));
const round2     = (n)        => Math.round(n * 100) / 100;

const weightedRandom = (pool) => {
  const total = pool.reduce((s, e) => s + e.weight, 0);
  let roll = Math.random() * total;
  for (const entry of pool) {
    roll -= entry.weight;
    if (roll <= 0) return entry.key;
  }
  return pool[pool.length - 1].key;
};

/**
 * Picks a category key weighted by an archetype's categoryWeights map.
 * @param {Record<string, number>} weights
 * @returns {string}
 */
const pickWeightedCategory = (weights) => {
  const pool = Object.entries(weights).map(([key, weight]) => ({ key, weight }));
  return weightedRandom(pool);
};

/**
 * Maps askingPrice / fairValue ratio to a DEAL_QUALITY constant.
 * @param {number} ratio
 * @returns {string}
 */
const resolveDealQuality = (ratio) =>
  ratio <= 0.45 ? DEAL_QUALITY.STEAL      :
  ratio <= 0.65 ? DEAL_QUALITY.GOOD       :
  ratio <= 0.90 ? DEAL_QUALITY.FAIR       :
  ratio <= 1.30 ? DEAL_QUALITY.OVERPRICED :
                  DEAL_QUALITY.ABSURD;

// ─── ADVENTURER GENERATION ────────────────────────────────────────────────────

/**
 * Generates a random adventurer who wants to sell items to the shop.
 *
 * @param {Object} [opts]
 * @param {string} [opts.archetype] - Force an archetype key from ADVENTURER_ARCHETYPES.
 *
 * @returns {{
 *   id:              string,
 *   name:            string,
 *   archetype:       string,
 *   archetypeLabel:  string,
 *   archetypeDesc:   string,
 *   backstory:       string,
 *   gold:            number,
 *   greed:           number,
 *   desperation:     number,
 *   haggleSkill:     number,
 *   luckBonus:       number,
 *   preferences:     { categories: Record<string, number> },
 * }}
 */
export const generateAdventurer = ({ archetype } = {}) => {
  const archetypeKey = archetype ?? weightedRandom(ARCHETYPE_POOL);
  const archDef = ARCHETYPE_DEFS[archetypeKey];

  if (!archDef) {
    throw new Error(
      `Unknown archetype: "${archetypeKey}". Valid: ${Object.keys(ARCHETYPE_DEFS).join(', ')}`
    );
  }

  return Object.freeze({
    id:             crypto.randomUUID(),
    name:           `${randPick(FIRST_NAMES)} ${randPick(LAST_NAMES)}`,
    archetype:      archetypeKey,
    archetypeLabel: archDef.label,
    archetypeDesc:  archDef.description,
    backstory:      randPick(BACKSTORIES),
    gold:           randInt(...archDef.wealthRange),
    greed:          round2(randFloat(...archDef.greedRange)),
    desperation:    round2(randFloat(...archDef.desperationRange)),
    haggleSkill:    round2(randFloat(...archDef.haggleRange)),
    luckBonus:      archDef.luckBonus,
    preferences: {
      categories: { ...archDef.categoryWeights },
    },
  });
};

// ─── OFFER GENERATION ─────────────────────────────────────────────────────────

/**
 * Generates an item and asking price from an adventurer.
 *
 * Asking price formula:
 *   adjustment  = greed × (1 − desperation × 0.5)
 *   raw         = fairValue × adjustment
 *   askingPrice = clamp(raw, fairValue × 0.20, fairValue × 2.0)
 *
 * High greed + low desperation  → asks well above fair value.
 * Low greed  + high desperation → fire-sale pricing.
 *
 * @param {Object} adventurer - From generateAdventurer().
 * @param {Object} [opts]
 * @param {string} [opts.category]  - Override item category.
 * @param {string} [opts.rarityKey] - Override item rarity.
 *
 * @returns {{
 *   item:         Object,
 *   askingPrice:  number,
 *   fairValue:    number,
 *   dealQuality:  string,
 *   priceFactors: {
 *     greed:       number,
 *     desperation: number,
 *     adjustment:  number,
 *   },
 * }}
 */
export const generateOffer = (adventurer, { category, rarityKey } = {}) => {
  const resolvedCategory = category ?? pickWeightedCategory(adventurer.preferences.categories);

  const item = generateItem({
    category:  resolvedCategory,
    rarityKey,
    luckBonus: adventurer.luckBonus,
  });

  const fairValue = item.calculatedValue;

  // Price adjustment — desperation halves the effect of greed at max
  const adjustment = round2(adventurer.greed * (1 - adventurer.desperation * 0.5));
  const raw        = fairValue * adjustment;

  const askingPrice = Math.max(
    1,
    Math.round(clamp(raw, fairValue * 0.20, fairValue * 2.0))
  );

  const dealQuality = resolveDealQuality(askingPrice / Math.max(1, fairValue));

  return {
    item,
    askingPrice,
    fairValue,
    dealQuality,
    priceFactors: {
      greed:       adventurer.greed,
      desperation: adventurer.desperation,
      adjustment,
    },
  };
};

// ─── BATCH HELPERS ────────────────────────────────────────────────────────────

/**
 * Generates a queue of adventurers arriving to sell.
 *
 * @param {number} [count=3]
 * @param {Object} [opts] - Same options as generateAdventurer.
 * @returns {Object[]}
 */
export const generateAdventurerQueue = (count = 3, opts = {}) =>
  Array.from({ length: count }, () => generateAdventurer(opts));

/**
 * Generates an adventurer and their offer in one call.
 *
 * @param {Object} [adventurerOpts] - Options for generateAdventurer.
 * @param {Object} [offerOpts]      - Options for generateOffer.
 * @returns {{ adventurer: Object, offer: Object }}
 */
export const generateAdventurerWithOffer = (adventurerOpts = {}, offerOpts = {}) => {
  const adventurer = generateAdventurer(adventurerOpts);
  const offer      = generateOffer(adventurer, offerOpts);
  return { adventurer, offer };
};

// ─── INSPECTION HELPERS ───────────────────────────────────────────────────────

/**
 * Returns a human-readable summary of an adventurer.
 *
 * @param {Object} adventurer
 * @returns {string}
 */
export const describeAdventurer = (adventurer) =>
  `${adventurer.name} [${adventurer.archetypeLabel}] — ` +
  `${adventurer.backstory}, ` +
  `${adventurer.gold}g on hand, ` +
  `greed ${adventurer.greed}, ` +
  `desperation ${adventurer.desperation}`;

/**
 * Returns the archetype definition for a given key.
 *
 * @param {string} archetypeKey
 * @returns {Object | undefined}
 */
export const getArchetypeDef = (archetypeKey) => ARCHETYPE_DEFS[archetypeKey];

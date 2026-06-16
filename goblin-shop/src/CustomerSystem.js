// ─────────────────────────────────────────────────────────────────────────────
// CustomerSystem.js — Goblin Shopkeeper
// ─────────────────────────────────────────────────────────────────────────────

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

export const ARCHETYPES = {
  WARRIOR:   'warrior',
  MAGE:      'mage',
  ROGUE:     'rogue',
  CLERIC:    'cleric',
  RANGER:    'ranger',
  MERCHANT:  'merchant',
  NOBLE:     'noble',
  COLLECTOR: 'collector',
};

export const MOODS = {
  EAGER:      'eager',
  NEUTRAL:    'neutral',
  SUSPICIOUS: 'suspicious',
  IMPATIENT:  'impatient',
  GENEROUS:   'generous',
  FRUGAL:     'frugal',
};

// ─── ARCHETYPE DEFINITIONS ────────────────────────────────────────────────────
//
// categoryWeights  — 0.0 (no interest) → 1.0 (strong interest) per item category
// rarityWeights    — 0.0 (avoids) → 1.0 (seeks out) per rarity tier
// wealthRange      — [min, max] total gold the customer carries
// budgetRatio      — [min, max] fraction of wealth they'll spend per item
// haggleRange      — [min, max] haggle skill (0 = never haggles, 1 = extreme haggler)
// patienceRange    — [min, max] number of items they'll examine before leaving
//
export const ARCHETYPE_DEFS = {
  warrior: {
    label:       'Seasoned Warrior',
    description: 'Seeks weapons and armor above all else.',
    wealthRange:   [80,  400],
    budgetRatio:   [0.30, 0.70],
    haggleRange:   [0.10, 0.35],
    patienceRange: [3,   7],
    categoryWeights: { weapon: 0.90, armor: 0.80, potion: 0.45, scroll: 0.10, gem: 0.20, misc: 0.15 },
    rarityWeights:   { common: 0.40, uncommon: 0.70, rare: 0.88, epic: 0.70, legendary: 0.50 },
  },
  mage: {
    label:       'Wandering Mage',
    description: 'Craves scrolls, wands, and magical reagents.',
    wealthRange:   [120, 600],
    budgetRatio:   [0.25, 0.60],
    haggleRange:   [0.05, 0.20],
    patienceRange: [4,   9],
    categoryWeights: { weapon: 0.15, armor: 0.20, potion: 0.55, scroll: 0.92, gem: 0.65, misc: 0.25 },
    rarityWeights:   { common: 0.20, uncommon: 0.55, rare: 0.85, epic: 0.92, legendary: 0.80 },
  },
  rogue: {
    label:       'Shifty Rogue',
    description: 'Eyes gems and light gear with a suspicious gleam.',
    wealthRange:   [60,  280],
    budgetRatio:   [0.20, 0.55],
    haggleRange:   [0.40, 0.80],
    patienceRange: [2,   5],
    categoryWeights: { weapon: 0.72, armor: 0.48, potion: 0.60, scroll: 0.30, gem: 0.82, misc: 0.78 },
    rarityWeights:   { common: 0.50, uncommon: 0.80, rare: 0.75, epic: 0.55, legendary: 0.35 },
  },
  cleric: {
    label:       'Traveling Cleric',
    description: 'Stocks up on potions and healing scrolls.',
    wealthRange:   [70,  320],
    budgetRatio:   [0.35, 0.65],
    haggleRange:   [0.05, 0.20],
    patienceRange: [4,   9],
    categoryWeights: { weapon: 0.15, armor: 0.42, potion: 0.92, scroll: 0.78, gem: 0.30, misc: 0.22 },
    rarityWeights:   { common: 0.65, uncommon: 0.80, rare: 0.72, epic: 0.45, legendary: 0.28 },
  },
  ranger: {
    label:       'Forest Ranger',
    description: 'Values practical gear, potions, and light equipment.',
    wealthRange:   [70,  260],
    budgetRatio:   [0.30, 0.60],
    haggleRange:   [0.10, 0.30],
    patienceRange: [3,   6],
    categoryWeights: { weapon: 0.78, armor: 0.60, potion: 0.65, scroll: 0.22, gem: 0.28, misc: 0.58 },
    rarityWeights:   { common: 0.58, uncommon: 0.82, rare: 0.70, epic: 0.40, legendary: 0.22 },
  },
  merchant: {
    label:       'Traveling Merchant',
    description: 'Buys anything at the right price to resell elsewhere.',
    wealthRange:   [200, 900],
    budgetRatio:   [0.15, 0.45],
    haggleRange:   [0.50, 0.90],
    patienceRange: [6,   12],
    categoryWeights: { weapon: 0.52, armor: 0.52, potion: 0.52, scroll: 0.52, gem: 0.72, misc: 0.62 },
    rarityWeights:   { common: 0.62, uncommon: 0.72, rare: 0.78, epic: 0.68, legendary: 0.62 },
  },
  noble: {
    label:       'Haughty Noble',
    description: 'Demands only the finest — common goods are beneath their station.',
    wealthRange:   [500, 2000],
    budgetRatio:   [0.08, 0.30],
    haggleRange:   [0.00, 0.08],
    patienceRange: [2,   4],
    categoryWeights: { weapon: 0.42, armor: 0.58, potion: 0.28, scroll: 0.48, gem: 0.92, misc: 0.35 },
    rarityWeights:   { common: 0.04, uncommon: 0.18, rare: 0.62, epic: 0.90, legendary: 0.98 },
  },
  collector: {
    label:       'Eccentric Collector',
    description: 'Fixated on rarity above category — legendary items make them irrational.',
    wealthRange:   [150, 1000],
    budgetRatio:   [0.20, 0.65],
    haggleRange:   [0.05, 0.28],
    patienceRange: [5,   11],
    categoryWeights: { weapon: 0.55, armor: 0.55, potion: 0.45, scroll: 0.65, gem: 0.78, misc: 0.62 },
    rarityWeights:   { common: 0.08, uncommon: 0.32, rare: 0.70, epic: 0.90, legendary: 0.99 },
  },
};

// ─── MOOD DEFINITIONS ─────────────────────────────────────────────────────────
//
// modifier — multiplier applied to the final buy-chance (< 1 suppresses, > 1 amplifies)
//
export const MOOD_DEFS = {
  eager:      { label: 'Eager',      modifier: 1.35, description: 'Ready to buy — eyes wide open.'       },
  neutral:    { label: 'Neutral',    modifier: 1.00, description: 'Browsing without urgency.'             },
  suspicious: { label: 'Suspicious', modifier: 0.65, description: 'Wary of being overcharged.'            },
  impatient:  { label: 'Impatient',  modifier: 0.82, description: 'In a hurry — short fuse on decisions.' },
  generous:   { label: 'Generous',   modifier: 1.52, description: 'Flush with recent luck.'               },
  frugal:     { label: 'Frugal',     modifier: 0.52, description: 'Watching every copper coin.'           },
};

// Weighted pool for mood rolls
const MOOD_POOL = [
  { key: MOODS.NEUTRAL,    weight: 35 },
  { key: MOODS.EAGER,      weight: 20 },
  { key: MOODS.SUSPICIOUS, weight: 15 },
  { key: MOODS.IMPATIENT,  weight: 15 },
  { key: MOODS.FRUGAL,     weight: 10 },
  { key: MOODS.GENEROUS,   weight: 5  },
];

// Weighted pool for archetype rolls
const ARCHETYPE_POOL = [
  { key: ARCHETYPES.WARRIOR,   weight: 25 },
  { key: ARCHETYPES.ROGUE,     weight: 20 },
  { key: ARCHETYPES.CLERIC,    weight: 15 },
  { key: ARCHETYPES.MAGE,      weight: 12 },
  { key: ARCHETYPES.RANGER,    weight: 12 },
  { key: ARCHETYPES.MERCHANT,  weight: 8  },
  { key: ARCHETYPES.COLLECTOR, weight: 5  },
  { key: ARCHETYPES.NOBLE,     weight: 3  },
];

// ─── NAME POOLS ───────────────────────────────────────────────────────────────

const FIRST_NAMES = [
  'Aiden',  'Brynn',   'Caspian', 'Dara',   'Edric',  'Fiona',
  'Gareth', 'Hilda',   'Isarn',   'Jora',   'Kael',   'Lyra',
  'Maren',  'Norrin',  'Orin',    'Petra',  'Quill',  'Reva',
  'Soren',  'Tilda',   'Ulric',   'Vex',    'Wren',   'Xander',
  'Yara',   'Zora',    'Aldric',  'Brea',   'Corin',  'Dwyn',
  'Eska',   'Florin',  'Grael',   'Haven',  'Idris',  'Joven',
];

const LAST_NAMES = [
  'Ironboot',    'Stonehand',   'Goldpurse',  'Swiftblade',  'Grimshaw',
  'Brightmantle','Thornwood',   'Ashveil',    'Coldwater',   'Emberfist',
  'Silverquill', 'Darkhelm',    'Mossfield',  'Oakenshield', 'Redforge',
  'Windwhisper', 'Crowfoot',    'Duskmantle', 'Flintlock',   'Hearthstone',
  'Mudboots',    'Saltwhisker', 'Greymantle', 'Ironveil',    'Bramblewick',
  'Dustcloak',   'Hawkridge',   'Kettleburn', 'Lorewick',    'Nightmantle',
];

// ─── INTERNAL UTILITIES ───────────────────────────────────────────────────────

const randInt  = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min, max) => Math.random() * (max - min) + min;
const randPick  = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp     = (v, min, max) => Math.min(max, Math.max(min, v));
const round2    = (n) => Math.round(n * 100) / 100;

const weightedRandom = (pool) => {
  const total = pool.reduce((s, e) => s + e.weight, 0);
  let roll = Math.random() * total;
  for (const entry of pool) {
    roll -= entry.weight;
    if (roll <= 0) return entry.key;
  }
  return pool[pool.length - 1].key;
};

// ─── AFFORDABILITY ────────────────────────────────────────────────────────────

/**
 * Maps a price against a customer's budget and wealth to an affordability
 * factor in [0, 1.0].
 *
 * Curve:
 *   price > wealth                → 0    (physically impossible)
 *   price ≤ 50% of budget         → 1.0  (easy purchase)
 *   price = 100% of budget        → 0.75 (at the limit)
 *   price > budget (over-budget)  → exponential decay, floor 0.05
 */
const computeAffordability = (price, budget, wealth) => {
  if (price > wealth)  return 0;
  if (price <= 0)      return 1.0;

  const ratio = price / Math.max(1, budget);

  if (ratio <= 0.5) return 1.0;
  if (ratio <= 1.0) return 1.0 - (ratio - 0.5) * 0.5; // 1.0 → 0.75

  // Over budget — rapid decay but never absolute zero (impulse buy)
  return Math.max(0.05, 0.75 * Math.exp(-(ratio - 1.0) * 2.2));
};

// ─── BUY-CHANCE REASON ────────────────────────────────────────────────────────

const resolveBuyReason = (bought, factors) => {
  const { categoryInterest, rarityInterest, dealFactor, affordFactor, moodModifier } = factors;

  if (bought) {
    if (dealFactor >= 1.8)          return "Couldn't pass up the price — practically stealing it!";
    if (rarityInterest >= 0.85)     return 'The rarity alone sealed the deal.';
    if (categoryInterest >= 0.80)   return 'Exactly what they were shopping for.';
    if (moodModifier >= 1.4)        return 'Feeling generous — decided to treat themselves.';
    if (dealFactor >= 1.3)          return 'A solid deal at a fair price.';
    return 'Liked it well enough.';
  }

  if (affordFactor <= 0)            return 'Flat-out cannot afford it.';
  if (affordFactor <= 0.10)         return 'Way over their budget.';
  if (categoryInterest <= 0.15)     return 'No interest in that kind of item.';
  if (rarityInterest <= 0.12)       return 'Unimpressed by the quality.';
  if (dealFactor <= 0.40)           return 'Thinks it\'s wildly overpriced.';
  if (dealFactor <= 0.70)           return 'Offered too high — not worth it to them.';
  if (moodModifier <= 0.60)         return 'Too suspicious to commit right now.';
  return 'Decided to pass this time.';
};

// ─── CORE BUY-CHANCE LOGIC ────────────────────────────────────────────────────

/**
 * Calculates the probability that `customer` buys `item` at `price` gold,
 * then rolls against it.
 *
 * Factors:
 *   baseInterest  = categoryWeight × rarityWeight           (archetype-specific)
 *   dealFactor    = clamp(item.calculatedValue / price, 0.15, 2.0)
 *   moodFactor    = customer's mood modifier
 *   affordFactor  = price vs budget/wealth curve
 *
 * Final chance = clamp(baseInterest × dealFactor × moodFactor × affordFactor, 0, 0.97)
 *
 * @param {Object} customer   - A customer object from generateCustomer().
 * @param {Object} item       - An item object from ItemSystem.generateItem().
 * @param {number} price      - Asking price in gold.
 *
 * @returns {{
 *   willBuy:    boolean,
 *   chance:     number,
 *   roll:       number,
 *   reason:     string,
 *   factors: {
 *     categoryInterest: number,
 *     rarityInterest:   number,
 *     baseInterest:     number,
 *     dealFactor:       number,
 *     moodModifier:     number,
 *     affordFactor:     number,
 *   }
 * }}
 */
export const willBuy = (customer, item, price) => {
  const archDef = ARCHETYPE_DEFS[customer.archetype];

  // ── Factor 1: archetype interest in this category × rarity
  const categoryInterest = archDef.categoryWeights[item.category] ?? 0.10;
  const rarityInterest   = archDef.rarityWeights[item.rarity]     ?? 0.30;
  const baseInterest     = categoryInterest * rarityInterest;

  // ── Factor 2: deal quality (is the price fair, cheap, or a rip-off?)
  const itemValue  = item.calculatedValue ?? item.baseValue ?? 10;
  const dealFactor = clamp(itemValue / Math.max(1, price), 0.15, 2.0);

  // ── Factor 3: mood modifier
  const moodModifier = MOOD_DEFS[customer.mood]?.modifier ?? 1.0;

  // ── Factor 4: affordability (price vs budget/wealth)
  const affordFactor = computeAffordability(price, customer.budget, customer.wealth);

  // ── Combine
  const chance = clamp(baseInterest * dealFactor * moodModifier * affordFactor, 0, 0.97);
  const roll   = Math.random();
  const bought = roll < chance;

  const factors = {
    categoryInterest: round2(categoryInterest),
    rarityInterest:   round2(rarityInterest),
    baseInterest:     round2(baseInterest),
    dealFactor:       round2(dealFactor),
    moodModifier:     round2(moodModifier),
    affordFactor:     round2(affordFactor),
  };

  return {
    willBuy: bought,
    chance:  round2(chance),
    roll:    round2(roll),
    reason:  resolveBuyReason(bought, factors),
    factors,
  };
};

// ─── CUSTOMER GENERATION ──────────────────────────────────────────────────────

/**
 * Generates a random customer with a bound willBuy() method.
 *
 * @param {Object} [opts]
 * @param {string} [opts.archetype] - Force an archetype key from ARCHETYPES.
 * @param {string} [opts.mood]      - Force a mood key from MOODS.
 *
 * @returns {{
 *   id:               string,
 *   name:             string,
 *   archetype:        string,
 *   archetypeLabel:   string,
 *   archetypeDesc:    string,
 *   wealth:           number,
 *   budget:           number,
 *   haggleSkill:      number,
 *   patience:         number,
 *   mood:             string,
 *   moodLabel:        string,
 *   moodDescription:  string,
 *   moodModifier:     number,
 *   preferences: {
 *     categories: Record<string, number>,
 *     rarities:   Record<string, number>,
 *   },
 *   willBuy: (item: Object, price: number) => WillBuyResult,
 * }}
 */
export const generateCustomer = ({ archetype, mood } = {}) => {
  // ── Archetype
  const archetypeKey = archetype ?? weightedRandom(ARCHETYPE_POOL);
  const archDef      = ARCHETYPE_DEFS[archetypeKey];

  if (!archDef) {
    throw new Error(`Unknown archetype: "${archetypeKey}". Valid keys: ${Object.values(ARCHETYPES).join(', ')}`);
  }

  // ── Mood
  const moodKey  = mood ?? weightedRandom(MOOD_POOL);
  const moodDef  = MOOD_DEFS[moodKey];

  if (!moodDef) {
    throw new Error(`Unknown mood: "${moodKey}". Valid keys: ${Object.values(MOODS).join(', ')}`);
  }

  // ── Financials
  const wealth = randInt(...archDef.wealthRange);
  const budget = Math.max(1, Math.floor(wealth * randFloat(...archDef.budgetRatio)));

  // ── Personality
  const haggleSkill = round2(randFloat(...archDef.haggleRange));
  const patience    = randInt(...archDef.patienceRange);

  // ── Identity
  const name = `${randPick(FIRST_NAMES)} ${randPick(LAST_NAMES)}`;
  const id   = crypto.randomUUID();

  // ── Assemble customer (frozen, willBuy bound)
  const customer = Object.freeze({
    id,
    name,
    archetype:       archetypeKey,
    archetypeLabel:  archDef.label,
    archetypeDesc:   archDef.description,
    wealth,
    budget,
    haggleSkill,
    patience,
    mood:            moodKey,
    moodLabel:       moodDef.label,
    moodDescription: moodDef.description,
    moodModifier:    moodDef.modifier,
    preferences: {
      categories: { ...archDef.categoryWeights },
      rarities:   { ...archDef.rarityWeights   },
    },
    /** Bound convenience method — delegates to the module-level willBuy. */
    willBuy(item, price) {
      return willBuy(this, item, price);
    },
  });

  return customer;
};

// ─── BATCH GENERATION ─────────────────────────────────────────────────────────

/**
 * Generates a queue of customers for a shop session.
 *
 * @param {number} [count=5]
 * @param {Object} [opts] - Same options as generateCustomer.
 * @returns {Object[]}
 */
export const generateCustomerQueue = (count = 5, opts = {}) =>
  Array.from({ length: count }, () => generateCustomer(opts));

// ─── INSPECTION HELPERS ───────────────────────────────────────────────────────

/**
 * Returns the archetype definition for a given archetype key.
 * Safe accessor — returns undefined for unknown keys rather than throwing.
 *
 * @param {string} archetypeKey
 * @returns {Object | undefined}
 */
export const getArchetypeDef = (archetypeKey) =>
  ARCHETYPE_DEFS[archetypeKey];

/**
 * Returns the mood definition for a given mood key.
 *
 * @param {string} moodKey
 * @returns {Object | undefined}
 */
export const getMoodDef = (moodKey) =>
  MOOD_DEFS[moodKey];

/**
 * Returns a human-readable summary string of a customer.
 *
 * @param {Object} customer
 * @returns {string}
 */
export const describeCustomer = (customer) =>
  `${customer.name} [${customer.archetypeLabel}] — ` +
  `${customer.moodLabel}, ` +
  `${customer.wealth}g wealth, ` +
  `${customer.budget}g budget, ` +
  `patience ${customer.patience}`;

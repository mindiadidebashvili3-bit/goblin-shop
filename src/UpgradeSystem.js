// ─────────────────────────────────────────────────────────────────────────────
// UpgradeSystem.js — Goblin Shopkeeper
// ─────────────────────────────────────────────────────────────────────────────

export const UPGRADES = {
  inventory: {
    id:          'inventory',
    icon:        '📦',
    label:       'Bigger Shelves',
    description: 'Expand your inventory capacity by 5 slots per level.',
    maxLevel:    4,
    baseCost:    80,
    costScaling: 1.8,
  },
  customers: {
    id:          'customers',
    icon:        '📣',
    label:       'Better Signage',
    description: 'Attract one extra customer per day per level.',
    maxLevel:    3,
    baseCost:    120,
    costScaling: 2.0,
  },
  patience: {
    id:          'patience',
    icon:        '⏳',
    label:       'Cozy Atmosphere',
    description: 'Customers browse one extra item per level.',
    maxLevel:    3,
    baseCost:    100,
    costScaling: 1.9,
  },
};

/**
 * Returns the gold cost of the next upgrade level.
 * @param {Object} def   - An entry from UPGRADES.
 * @param {number} level - Current level (0 = not purchased yet).
 * @returns {number}
 */
export const getUpgradeCost = (def, level) =>
  Math.floor(def.baseCost * Math.pow(def.costScaling, level));

/**
 * Creates a self-contained upgrade manager.
 */
export const createUpgradeManager = () => {
  // levels: { [upgradeId]: currentLevel }
  const levels = Object.fromEntries(Object.keys(UPGRADES).map(k => [k, 0]));

  /**
   * Attempt to purchase the next level of an upgrade.
   * Gold deduction is handled externally (the caller checks gold before calling).
   *
   * @param {string} id       - Upgrade id.
   * @param {number} currentGold - Gold available (used for validation only).
   * @returns {{ success: boolean, newLevel?: number, cost?: number, message?: string }}
   */
  const purchase = (id, currentGold) => {
    const def = UPGRADES[id];
    if (!def) return { success: false, message: `Unknown upgrade: ${id}` };

    const current = levels[id];
    if (current >= def.maxLevel)
      return { success: false, message: `${def.label} is already at max level.` };

    const cost = getUpgradeCost(def, current);
    if (currentGold < cost)
      return { success: false, message: `Need ${cost}g; only have ${currentGold}g.` };

    levels[id] = current + 1;
    return { success: true, newLevel: levels[id], cost };
  };

  /** Returns a shallow copy of the current levels map. */
  const getLevels = () => ({ ...levels });

  /**
   * Returns derived game modifiers based on current upgrade levels.
   * @returns {{ maxInventory: number, bonusCustomers: number, bonusPatience: number }}
   */
  const getModifiers = () => ({
    maxInventory:   30 + levels.inventory * 5,
    bonusCustomers: levels.customers,
    bonusPatience:  levels.patience,
  });

  return Object.freeze({ purchase, getLevels, getModifiers });
};

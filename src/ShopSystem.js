// ─────────────────────────────────────────────────────────────────────────────
// ShopSystem.js — Goblin Shopkeeper
// Depends on: ItemSystem.js (calculateShopPrices, calculateBaseValue)
// ─────────────────────────────────────────────────────────────────────────────

import { calculateBaseValue, calculateShopPrices } from './ItemSystem.js';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

export const TRANSACTION_TYPES = {
  BUY:        'BUY',        // Goblin buys item from adventurer (gold out, item in)
  SELL:       'SELL',       // Goblin sells item to customer  (gold in, item out)
  ADD_GOLD:   'ADD_GOLD',
  REMOVE_GOLD:'REMOVE_GOLD',
  ADD_ITEM:   'ADD_ITEM',
  REMOVE_ITEM:'REMOVE_ITEM',
};

export const SHOP_ERRORS = {
  INSUFFICIENT_GOLD:      'INSUFFICIENT_GOLD',
  INVENTORY_FULL:         'INVENTORY_FULL',
  ITEM_NOT_FOUND:         'ITEM_NOT_FOUND',
  INVALID_ITEM:           'INVALID_ITEM',
  INVALID_AMOUNT:         'INVALID_AMOUNT',
  INVALID_PRICE:          'INVALID_PRICE',
  DUPLICATE_ITEM:         'DUPLICATE_ITEM',
};

// ─── FACTORY ──────────────────────────────────────────────────────────────────

/**
 * Creates a self-contained shop instance with private state.
 *
 * @param {Object} [config]
 * @param {number}   [config.startingGold=200]   - Opening gold in the till.
 * @param {number}   [config.maxInventory=30]     - Max number of items on the shelf.
 * @param {number}   [config.buyMarkup=1.3]       - Multiplier applied when pricing items for sale.
 * @param {number}   [config.sellMarkdown=0.4]    - Fraction of value the goblin pays adventurers.
 * @param {number}   [config.maxTransactionLog=200] - Rolling cap on logged transactions.
 *
 * @returns {ShopInstance}
 */
export const createShop = ({
  startingGold      = 200,
  maxInventory      = 30,
  buyMarkup         = 1.3,
  sellMarkdown      = 0.4,
  maxTransactionLog = 200,
} = {}) => {

  // ── Private state ──────────────────────────────────────────────────────────

  let gold           = Math.max(0, Math.floor(startingGold));
  let inventory      = [];        // Array<Item>
  let transactionLog = [];        // Array<Transaction>

  // ── Internal helpers ───────────────────────────────────────────────────────

  const isValidItem = (item) =>
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.length > 0;

  const isValidAmount = (amount) =>
    typeof amount === 'number' && isFinite(amount) && amount > 0;

  const findItemIndex = (itemId) =>
    inventory.findIndex((i) => i.id === itemId);

  const logTransaction = (type, payload) => {
    transactionLog.push({
      id:        crypto.randomUUID(),
      type,
      timestamp: Date.now(),
      goldBefore: gold,
      ...payload,
    });
    // Rolling cap — drop oldest entries
    if (transactionLog.length > maxTransactionLog) {
      transactionLog = transactionLog.slice(transactionLog.length - maxTransactionLog);
    }
  };

  /** Returns item's price to sell TO customers, using ItemSystem pricing. */
  const resolveSellPrice = (item) => {
    const base = calculateBaseValue(item);
    return calculateShopPrices(base, { buyMarkup, sellMarkdown }).buyPrice;
  };

  /** Returns price the goblin pays TO adventurers for their items. */
  const resolveBuyPrice = (item) => {
    // If the item already has a calculated sellPrice from ItemSystem, honour it.
    // Otherwise derive it fresh.
    if (typeof item.sellPrice === 'number' && item.sellPrice > 0) {
      return item.sellPrice;
    }
    const base = calculateBaseValue(item);
    return calculateShopPrices(base, { buyMarkup, sellMarkdown }).sellPrice;
  };

  // ── Core mutations ─────────────────────────────────────────────────────────

  /**
   * Adds gold directly to the shop till (e.g. starting capital, trade income).
   *
   * @param {number} amount - Positive integer.
   * @returns {{ success: boolean, added: number, newGold: number } | ErrorResult}
   */
  const addGold = (amount) => {
    if (!isValidAmount(amount)) {
      return failure(SHOP_ERRORS.INVALID_AMOUNT, `Amount must be a positive number; got ${amount}.`);
    }

    const added = Math.floor(amount);
    gold += added;

    logTransaction(TRANSACTION_TYPES.ADD_GOLD, { added, goldAfter: gold });
    return { success: true, added, newGold: gold };
  };

  /**
   * Removes gold from the shop till (e.g. expenses, rent, fines from the guild).
   *
   * @param {number} amount - Positive integer.
   * @returns {{ success: boolean, removed: number, newGold: number } | ErrorResult}
   */
  const removeGold = (amount) => {
    if (!isValidAmount(amount)) {
      return failure(SHOP_ERRORS.INVALID_AMOUNT, `Amount must be a positive number; got ${amount}.`);
    }

    const removed = Math.floor(amount);

    if (removed > gold) {
      return failure(SHOP_ERRORS.INSUFFICIENT_GOLD,
        `Cannot remove ${removed}g — only ${gold}g in till.`,
        { required: removed, available: gold },
      );
    }

    gold -= removed;

    logTransaction(TRANSACTION_TYPES.REMOVE_GOLD, { removed, goldAfter: gold });
    return { success: true, removed, newGold: gold };
  };

  /**
   * Adds an item directly to the shop inventory (no gold exchange).
   *
   * @param {Object} item - A valid item object with a unique `id`.
   * @returns {{ success: boolean, item: Object, inventorySize: number } | ErrorResult}
   */
  const addItem = (item) => {
    if (!isValidItem(item)) {
      return failure(SHOP_ERRORS.INVALID_ITEM, 'Item must be a non-null object with a string id.');
    }

    if (inventory.length >= maxInventory) {
      return failure(SHOP_ERRORS.INVENTORY_FULL,
        `Inventory is at capacity (${maxInventory} items).`,
        { maxInventory },
      );
    }

    if (findItemIndex(item.id) !== -1) {
      return failure(SHOP_ERRORS.DUPLICATE_ITEM,
        `Item "${item.id}" is already in inventory.`,
      );
    }

    inventory.push({ ...item });

    logTransaction(TRANSACTION_TYPES.ADD_ITEM, { item: { ...item } });
    return { success: true, item: { ...item }, inventorySize: inventory.length };
  };

  /**
   * Removes an item directly from the shop inventory (no gold exchange).
   *
   * @param {string} itemId - The item's `id`.
   * @returns {{ success: boolean, item: Object, inventorySize: number } | ErrorResult}
   */
  const removeItem = (itemId) => {
    const idx = findItemIndex(itemId);

    if (idx === -1) {
      return failure(SHOP_ERRORS.ITEM_NOT_FOUND, `Item "${itemId}" not found in inventory.`);
    }

    const [removed] = inventory.splice(idx, 1);

    logTransaction(TRANSACTION_TYPES.REMOVE_ITEM, { item: { ...removed } });
    return { success: true, item: { ...removed }, inventorySize: inventory.length };
  };

  // ── Trade operations ───────────────────────────────────────────────────────

  /**
   * The goblin BUYS an item FROM an adventurer.
   *
   * Flow:  adventurer → item → goblin's shelf
   *        goblin's till → gold → adventurer
   *
   * The price paid is `item.sellPrice` (from ItemSystem) or derived fresh.
   * Use the optional `overridePrice` to haggle.
   *
   * @param {Object} item
   * @param {number} [overridePrice] - If set, goblin pays this instead of the derived price.
   * @returns {{
   *   success:   boolean,
   *   item:      Object,
   *   goldPaid:  number,
   *   newGold:   number,
   *   inventorySize: number,
   * } | ErrorResult}
   */
  const buyItem = (item, overridePrice) => {
    if (!isValidItem(item)) {
      return failure(SHOP_ERRORS.INVALID_ITEM, 'Item must be a non-null object with a string id.');
    }

    if (inventory.length >= maxInventory) {
      return failure(SHOP_ERRORS.INVENTORY_FULL,
        `Cannot buy — inventory is at capacity (${maxInventory} items).`,
        { maxInventory },
      );
    }

    if (findItemIndex(item.id) !== -1) {
      return failure(SHOP_ERRORS.DUPLICATE_ITEM,
        `Item "${item.id}" is already in inventory.`,
      );
    }

    const goldPaid =
      overridePrice !== undefined
        ? Math.max(0, Math.floor(overridePrice))
        : resolveBuyPrice(item);

    if (goldPaid > gold) {
      return failure(SHOP_ERRORS.INSUFFICIENT_GOLD,
        `Cannot afford item "${item.name ?? item.id}" — costs ${goldPaid}g, have ${gold}g.`,
        { required: goldPaid, available: gold },
      );
    }

    gold -= goldPaid;
    inventory.push({ ...item });

    logTransaction(TRANSACTION_TYPES.BUY, {
      item:      { ...item },
      goldPaid,
      goldAfter: gold,
    });

    return {
      success:       true,
      item:          { ...item },
      goldPaid,
      newGold:       gold,
      inventorySize: inventory.length,
    };
  };

  /**
   * The goblin SELLS an item TO a customer.
   *
   * Flow:  goblin's shelf → item → customer
   *        customer → gold → goblin's till
   *
   * If no `price` is provided, the shop's standard buy-markup price is used.
   *
   * @param {string|Object} itemOrId - The item object or its `id` string.
   * @param {number} [price]         - Gold received. Defaults to the item's markup price.
   * @returns {{
   *   success:       boolean,
   *   item:          Object,
   *   goldReceived:  number,
   *   newGold:       number,
   *   inventorySize: number,
   * } | ErrorResult}
   */
  const sellItem = (itemOrId, price) => {
    const itemId = typeof itemOrId === 'string' ? itemOrId : itemOrId?.id;
    const idx    = findItemIndex(itemId);

    if (idx === -1) {
      return failure(SHOP_ERRORS.ITEM_NOT_FOUND,
        `Item "${itemId}" not found in inventory.`,
      );
    }

    const item = inventory[idx];

    const goldReceived =
      price !== undefined
        ? Math.max(0, Math.floor(price))
        : resolveSellPrice(item);

    if (typeof goldReceived !== 'number' || !isFinite(goldReceived)) {
      return failure(SHOP_ERRORS.INVALID_PRICE, `Invalid sell price: ${price}.`);
    }

    inventory.splice(idx, 1);
    gold += goldReceived;

    logTransaction(TRANSACTION_TYPES.SELL, {
      item:         { ...item },
      goldReceived,
      goldAfter:    gold,
    });

    return {
      success:       true,
      item:          { ...item },
      goldReceived,
      newGold:       gold,
      inventorySize: inventory.length,
    };
  };

  // ── Read-only getters ──────────────────────────────────────────────────────

  /** Current gold in the till. */
  const getGold = () => gold;

  /** Shallow copy of the inventory array. */
  const getInventory = () => [...inventory];

  /** Looks up a single item by id. Returns undefined if not found. */
  const getItem = (itemId) => {
    const found = inventory.find((i) => i.id === itemId);
    return found ? { ...found } : undefined;
  };

  /** Whether the shop has a specific item. */
  const hasItem = (itemId) => findItemIndex(itemId) !== -1;

  /** Whether the shop can afford a given gold cost. */
  const canAfford = (amount) => amount <= gold;

  /** Whether the shop can accept one more item. */
  const hasInventorySpace = () => inventory.length < maxInventory;

  /** Copy of the transaction log (newest last). */
  const getTransactionLog = () => [...transactionLog];

  /** Clears the transaction log. */
  const clearTransactionLog = () => { transactionLog = []; };

  /**
   * Full state snapshot — useful for persistence or debugging.
   *
   * @returns {{
   *   gold:          number,
   *   inventory:     Object[],
   *   inventorySize: number,
   *   maxInventory:  number,
   *   config:        Object,
   * }}
   */
  const getState = () => ({
    gold,
    inventory:     [...inventory],
    inventorySize: inventory.length,
    maxInventory,
    config:        { buyMarkup, sellMarkdown, maxInventory, maxTransactionLog },
  });

  /**
   * Restores shop state from a plain object (e.g. from localStorage or a save file).
   * Only `gold` and `inventory` are restored; config stays as set at construction.
   *
   * @param {{ gold: number, inventory: Object[] }} snapshot
   * @returns {{ success: boolean }}
   */
  const loadState = (snapshot) => {
    if (
      typeof snapshot?.gold !== 'number' ||
      !Array.isArray(snapshot?.inventory)
    ) {
      return failure(SHOP_ERRORS.INVALID_AMOUNT, 'Snapshot must have numeric gold and inventory array.');
    }
    gold      = Math.max(0, Math.floor(snapshot.gold));
    inventory = snapshot.inventory.filter(isValidItem).map((i) => ({ ...i }));
    return { success: true };
  };

  // ── Public interface ───────────────────────────────────────────────────────

  return Object.freeze({
    // Core mutations (required)
    buyItem,
    sellItem,
    addGold,
    removeGold,
    // Inventory management (required)
    addItem,
    removeItem,
    // Read-only
    getGold,
    getInventory,
    getItem,
    hasItem,
    canAfford,
    hasInventorySpace,
    getState,
    loadState,
    getTransactionLog,
    clearTransactionLog,
  });
};

// ─── STANDALONE HELPERS ───────────────────────────────────────────────────────

/**
 * Builds a standardised error result object.
 * Used internally and exported so callers can construct consistent errors too.
 *
 * @param {string} code    - A key from SHOP_ERRORS.
 * @param {string} message - Human-readable description.
 * @param {Object} [extra] - Any additional context fields.
 * @returns {{ success: false, error: string, message: string }}
 */
export const failure = (code, message, extra = {}) => ({
  success: false,
  error:   code,
  message,
  ...extra,
});

/**
 * Type-guard: returns true when a shop operation result is a success.
 *
 * @param {Object} result - Return value of any ShopSystem operation.
 * @returns {boolean}
 */
export const isSuccess = (result) => result?.success === true;

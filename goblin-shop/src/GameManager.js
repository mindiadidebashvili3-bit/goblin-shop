// ─────────────────────────────────────────────────────────────────────────────
// GameManager.js — Goblin Shopkeeper
// Depends on: ShopSystem.js, AdventurerSystem.js, CustomerSystem.js, ItemSystem.js
// ─────────────────────────────────────────────────────────────────────────────

import { createShop }                        from './ShopSystem.js';
import { generateAdventurerWithOffer }       from './AdventurerSystem.js';
import { generateCustomer }                  from './CustomerSystem.js';
import { generateShopInventory }             from './ItemSystem.js';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

export const PHASES = {
  IDLE:             'idle',
  ADVENTURER_VISIT: 'adventurer_visit',
  CUSTOMER_VISIT:   'customer_visit',
  DAY_END:          'day_end',
};

export const GM_ERRORS = {
  WRONG_PHASE:    'WRONG_PHASE',
  PENDING_ACTION: 'PENDING_ACTION',   // must resolve active adventurer/customer first
  NO_ACTIVE:      'NO_ACTIVE',        // call next*() first
  SHOP_ERROR:     'SHOP_ERROR',
};

// ─── FACTORY ──────────────────────────────────────────────────────────────────

/**
 * Creates a self-contained game manager connecting all subsystems.
 *
 * @param {Object} [config]
 * @param {number} [config.startingGold=200]
 * @param {number} [config.maxInventory=30]
 * @param {number} [config.adventurersPerDay=3]
 * @param {number} [config.customersPerDay=5]
 * @param {number} [config.buyMarkup=1.3]
 * @param {number} [config.sellMarkdown=0.4]
 * @param {number} [config.seedInventorySize=6]
 */
export const createGameManager = ({
  startingGold      = 200,
  maxInventory      = 30,
  adventurersPerDay = 3,
  customersPerDay   = 5,
  buyMarkup         = 1.3,
  sellMarkdown      = 0.4,
  seedInventorySize = 6,
} = {}) => {

  // ── Subsystems ─────────────────────────────────────────────────────────────

  const shop = createShop({ startingGold, maxInventory, buyMarkup, sellMarkdown });

  // ── Private state ──────────────────────────────────────────────────────────

  let day              = 0;
  let phase            = PHASES.IDLE;
  let adventurerQueue  = [];   // Array<{ adventurer, offer }>
  let customerQueue    = [];   // Array<Customer>
  let activeAdventurer = null;
  let activeOffer      = null;
  let activeCustomer   = null;
  let eventLog         = [];
  let stats = {
    goldEarned:     0,
    goldSpent:      0,
    itemsBought:    0,
    itemsSold:      0,
    offersDeclined: 0,
    customersLost:  0,
    daysPlayed:     0,
  };

  // ── Internal helpers ───────────────────────────────────────────────────────

  const failure = (code, message, extra = {}) =>
    ({ success: false, error: code, message, ...extra });

  const requirePhase = (...allowed) =>
    allowed.includes(phase)
      ? null
      : failure(GM_ERRORS.WRONG_PHASE,
          `Expected phase [${allowed.join(' | ')}], current is "${phase}".`);

  const log = (type, data = {}) => {
    eventLog.push({ id: crypto.randomUUID(), day, phase, type, timestamp: Date.now(), ...data });
    if (eventLog.length > 500) eventLog = eventLog.slice(-500);
  };

  // ── Day lifecycle ──────────────────────────────────────────────────────────

  /**
   * Starts a new day. Generates adventurer and customer queues.
   * Optionally seeds the shop inventory if it's empty.
   *
   * @param {Object}  [opts]
   * @param {boolean} [opts.seedInventory=false]
   * @returns {{ success, day, phase, adventurersCount, customersCount }}
   */
  const startDay = ({ seedInventory = false } = {}) => {
    const e = requirePhase(PHASES.IDLE, PHASES.DAY_END);
    if (e) return e;

    day++;
    adventurerQueue  = Array.from({ length: adventurersPerDay }, () => generateAdventurerWithOffer());
    customerQueue    = Array.from({ length: customersPerDay   }, () => generateCustomer());
    activeAdventurer = null;
    activeOffer      = null;
    activeCustomer   = null;
    phase            = PHASES.ADVENTURER_VISIT;

    if (seedInventory && shop.getInventory().length === 0) {
      generateShopInventory({ size: seedInventorySize }).forEach(item => shop.addItem(item));
    }

    log('DAY_START', {
      shopGold:        shop.getGold(),
      inventorySize:   shop.getInventory().length,
      adventurersCount: adventurerQueue.length,
      customersCount:   customerQueue.length,
    });

    return {
      success:          true,
      day,
      phase,
      adventurersCount: adventurerQueue.length,
      customersCount:   customerQueue.length,
    };
  };

  /**
   * Closes the day, compiles a summary, and returns to IDLE.
   *
   * @returns {{ success, summary }}
   */
  const endDay = () => {
    const e = requirePhase(PHASES.DAY_END);
    if (e) return e;

    stats.daysPlayed++;
    phase = PHASES.IDLE;

    const summary = {
      day,
      gold:          shop.getGold(),
      inventorySize: shop.getInventory().length,
      goldEarned:    stats.goldEarned,
      goldSpent:     stats.goldSpent,
      profit:        stats.goldEarned - stats.goldSpent,
      itemsBought:   stats.itemsBought,
      itemsSold:     stats.itemsSold,
      offersDeclined:stats.offersDeclined,
      customersLost: stats.customersLost,
    };

    log('DAY_END', summary);
    return { success: true, summary };
  };

  // ── Adventurer phase ───────────────────────────────────────────────────────

  /**
   * Pulls the next adventurer+offer from the queue.
   * When the queue is empty, advances phase to CUSTOMER_VISIT.
   * Requires any previous adventurer to have been resolved first.
   *
   * @returns {{ success, done, adventurer?, offer?, remaining? }}
   */
  const nextAdventurer = () => {
    const e = requirePhase(PHASES.ADVENTURER_VISIT);
    if (e) return e;

    if (activeAdventurer) {
      return failure(GM_ERRORS.PENDING_ACTION,
        'Resolve the current adventurer first via acceptOffer() or declineOffer().');
    }

    if (adventurerQueue.length === 0) {
      phase = PHASES.CUSTOMER_VISIT;
      log('ADVENTURERS_DONE');
      return { success: true, done: true, phase };
    }

    const { adventurer, offer } = adventurerQueue.shift();
    activeAdventurer = adventurer;
    activeOffer      = offer;

    log('ADVENTURER_ARRIVED', {
      adventurer:  adventurer.name,
      archetype:   adventurer.archetype,
      backstory:   adventurer.backstory,
      item:        offer.item.name,
      rarity:      offer.item.rarity,
      askingPrice: offer.askingPrice,
      fairValue:   offer.fairValue,
      dealQuality: offer.dealQuality,
    });

    return {
      success:   true,
      done:      false,
      adventurer,
      offer,
      remaining: adventurerQueue.length,
    };
  };

  /**
   * Player accepts the adventurer's offer.
   * Shop spends gold to buy the item.
   *
   * @param {number} [overridePrice] - Haggled price; defaults to offer.askingPrice.
   * @returns {{ success, item, goldPaid, newGold }}
   */
  const acceptOffer = (overridePrice) => {
    const e = requirePhase(PHASES.ADVENTURER_VISIT);
    if (e) return e;
    if (!activeOffer) return failure(GM_ERRORS.NO_ACTIVE, 'No active offer. Call nextAdventurer() first.');

    const price  = overridePrice !== undefined ? overridePrice : activeOffer.askingPrice;
    const result = shop.buyItem(activeOffer.item, price);

    if (!result.success) return failure(GM_ERRORS.SHOP_ERROR, result.message, { shopError: result.error });

    stats.goldSpent  += result.goldPaid;
    stats.itemsBought++;

    log('OFFER_ACCEPTED', {
      adventurer: activeAdventurer.name,
      item:       activeOffer.item.name,
      goldPaid:   result.goldPaid,
      newGold:    result.newGold,
    });

    activeAdventurer = null;
    activeOffer      = null;

    return { success: true, item: result.item, goldPaid: result.goldPaid, newGold: result.newGold };
  };

  /**
   * Player declines the adventurer's offer. Adventurer leaves empty-handed.
   *
   * @returns {{ success }}
   */
  const declineOffer = () => {
    const e = requirePhase(PHASES.ADVENTURER_VISIT);
    if (e) return e;
    if (!activeOffer) return failure(GM_ERRORS.NO_ACTIVE, 'No active offer. Call nextAdventurer() first.');

    stats.offersDeclined++;
    log('OFFER_DECLINED', { adventurer: activeAdventurer.name, item: activeOffer.item.name });

    activeAdventurer = null;
    activeOffer      = null;
    return { success: true };
  };

  // ── Customer phase ─────────────────────────────────────────────────────────

  /**
   * Pulls the next customer from the queue.
   * When the queue is empty, advances phase to DAY_END.
   * Requires any previous customer to have been resolved first.
   *
   * @returns {{ success, done, customer?, remaining? }}
   */
  const nextCustomer = () => {
    const e = requirePhase(PHASES.CUSTOMER_VISIT);
    if (e) return e;

    if (activeCustomer) {
      return failure(GM_ERRORS.PENDING_ACTION,
        'Resolve the current customer first via runCustomerVisit() or dismissCustomer().');
    }

    if (customerQueue.length === 0) {
      phase = PHASES.DAY_END;
      log('CUSTOMERS_DONE');
      return { success: true, done: true, phase };
    }

    activeCustomer = customerQueue.shift();

    log('CUSTOMER_ARRIVED', {
      customer:  activeCustomer.name,
      archetype: activeCustomer.archetype,
      mood:      activeCustomer.mood,
      budget:    activeCustomer.budget,
      wealth:    activeCustomer.wealth,
      patience:  activeCustomer.patience,
    });

    return {
      success:   true,
      done:      false,
      customer:  activeCustomer,
      remaining: customerQueue.length,
    };
  };

  /**
   * Runs the active customer's shopping visit.
   *
   * The customer browses up to `patience` items (randomly ordered).
   * They buy the first item they decide to purchase, then leave.
   *
   * @param {Record<string, number>} [priceOverrides={}]
   *   Optional map of { [itemId]: customPrice } to override shop markup prices.
   *
   * @returns {{
   *   success,
   *   bought,
   *   item,
   *   goldReceived,
   *   reason,
   *   inspected: Array<{ item, price, chance, reason }>,
   * }}
   */
  const runCustomerVisit = (priceOverrides = {}) => {
    const e = requirePhase(PHASES.CUSTOMER_VISIT);
    if (e) return e;
    if (!activeCustomer) return failure(GM_ERRORS.NO_ACTIVE, 'No active customer. Call nextCustomer() first.');

    const inventory = shop.getInventory();
    const sample    = [...inventory]
      .sort(() => Math.random() - 0.5)
      .slice(0, activeCustomer.patience);

    let bought        = false;
    let purchasedItem = null;
    let goldReceived  = 0;
    let finalReason   = 'Browsed without buying.';
    const inspected   = [];

    for (const item of sample) {
      const price      = priceOverrides[item.id] ?? item.buyPrice;
      const evaluation = activeCustomer.willBuy(item, price);

      inspected.push({
        item:   item.name,
        rarity: item.rarity,
        price,
        chance: evaluation.chance,
        reason: evaluation.reason,
      });

      if (evaluation.willBuy) {
        const sale = shop.sellItem(item.id, price);
        if (sale.success) {
          bought        = true;
          purchasedItem = sale.item;
          goldReceived  = sale.goldReceived;
          finalReason   = evaluation.reason;
          stats.goldEarned += goldReceived;
          stats.itemsSold++;

          log('ITEM_SOLD', {
            customer:     activeCustomer.name,
            item:         purchasedItem.name,
            goldReceived,
            newGold:      sale.newGold,
            reason:       finalReason,
          });
          break;
        }
      }
    }

    if (!bought) {
      stats.customersLost++;
      finalReason = sample.length === 0
        ? 'Nothing in stock.'
        : inspected[inspected.length - 1]?.reason ?? 'Decided to pass.';

      log('CUSTOMER_LEFT_EMPTY', {
        customer: activeCustomer.name,
        inspected: inspected.length,
      });
    }

    activeCustomer = null;

    return {
      success:      true,
      bought,
      item:         purchasedItem,
      goldReceived,
      reason:       finalReason,
      inspected,
    };
  };

  /**
   * Dismisses the current customer without them browsing.
   *
   * @returns {{ success }}
   */
  const dismissCustomer = () => {
    const e = requirePhase(PHASES.CUSTOMER_VISIT);
    if (e) return e;
    if (!activeCustomer) return failure(GM_ERRORS.NO_ACTIVE, 'No active customer. Call nextCustomer() first.');

    stats.customersLost++;
    log('CUSTOMER_DISMISSED', { customer: activeCustomer.name });
    activeCustomer = null;
    return { success: true };
  };

  // ── Read-only ──────────────────────────────────────────────────────────────

  /** Full snapshot of current game state. */
  const getState = () => ({
    day,
    phase,
    gold:             shop.getGold(),
    inventory:        shop.getInventory(),
    inventorySize:    shop.getInventory().length,
    activeAdventurer,
    activeOffer,
    activeCustomer,
    adventurersLeft:  adventurerQueue.length,
    customersLeft:    customerQueue.length,
    stats:            { ...stats },
  });

  /** Last `limit` events from the event log. */
  const getEventLog = (limit = 50) => eventLog.slice(-limit);

  /** Direct access to the underlying ShopInstance (all ShopSystem methods). */
  const getShop = () => shop;

  /** Accumulated session stats. */
  const getStats = () => ({ ...stats });

  // ── Public API ─────────────────────────────────────────────────────────────

  return Object.freeze({
    // Day lifecycle
    startDay,
    endDay,
    // Adventurer phase (ADVENTURER_VISIT)
    nextAdventurer,
    acceptOffer,
    declineOffer,
    // Customer phase (CUSTOMER_VISIT)
    nextCustomer,
    runCustomerVisit,
    dismissCustomer,
    // Read-only
    getState,
    getEventLog,
    getShop,
    getStats,
  });
};

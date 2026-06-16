import { useState, useRef, useCallback, useEffect } from "react";
import { createUpgradeManager, UPGRADES, getUpgradeCost } from "./UpgradeSystem.js";
import ShopScene from "./ShopScene.jsx";

// ─── uuid ────────────────────────────────────────────────────────────────────
const uuid = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// ─── ITEM SYSTEM ─────────────────────────────────────────────────────────────
const RARITIES = {
  COMMON:    { id:'common',    label:'Common',    color:'#9d9d9d', weight:60, multiplier:1.0  },
  UNCOMMON:  { id:'uncommon',  label:'Uncommon',  color:'#1eff00', weight:25, multiplier:2.5  },
  RARE:      { id:'rare',      label:'Rare',      color:'#0070dd', weight:10, multiplier:6.0  },
  EPIC:      { id:'epic',      label:'Epic',      color:'#a335ee', weight:4,  multiplier:15.0 },
  LEGENDARY: { id:'legendary', label:'Legendary', color:'#ff8000', weight:1,  multiplier:40.0 },
};
const ITEM_CATEGORIES = { WEAPON:'weapon', ARMOR:'armor', POTION:'potion', SCROLL:'scroll', GEM:'gem', MISC:'misc' };
const TEMPLATES = {
  weapon:[
    {name:'Dagger',      baseValue:15, statRange:{atk:[2,5]}},
    {name:'Short Sword', baseValue:30, statRange:{atk:[4,8]}},
    {name:'Long Sword',  baseValue:60, statRange:{atk:[7,14]}},
    {name:'Battle Axe',  baseValue:75, statRange:{atk:[9,16]}},
    {name:'War Hammer',  baseValue:90, statRange:{atk:[10,18],spd:[-2,-1]}},
    {name:'Rapier',      baseValue:55, statRange:{atk:[5,10], spd:[1,3]}},
    {name:'Staff',       baseValue:40, statRange:{atk:[3,7],  mgk:[3,8]}},
    {name:'Wand',        baseValue:50, statRange:{atk:[2,4],  mgk:[5,12]}},
    {name:'Crossbow',    baseValue:80, statRange:{atk:[8,15]}},
    {name:'Spear',       baseValue:45, statRange:{atk:[6,12]}},
  ],
  armor:[
    {name:'Leather Cap',   baseValue:10, statRange:{def:[1,3]}},
    {name:'Cloth Robe',    baseValue:12, statRange:{def:[1,2],mgk:[1,4]}},
    {name:'Leather Tunic', baseValue:20, statRange:{def:[2,5]}},
    {name:'Chain Mail',    baseValue:50, statRange:{def:[5,10]}},
    {name:'Plate Armor',   baseValue:90, statRange:{def:[9,18],spd:[-3,-1]}},
    {name:'Iron Shield',   baseValue:35, statRange:{def:[4,8]}},
    {name:'Magic Cloak',   baseValue:45, statRange:{def:[2,4],mgk:[3,7]}},
    {name:'Boots',         baseValue:15, statRange:{def:[1,3],spd:[1,2]}},
    {name:'Gauntlets',     baseValue:25, statRange:{def:[2,5],atk:[1,3]}},
    {name:'Helm',          baseValue:30, statRange:{def:[3,7]}},
  ],
  potion:[
    {name:'Health Potion',   baseValue:20, effect:{type:'heal',   value:[20,40]}},
    {name:'Mana Potion',     baseValue:20, effect:{type:'mana',   value:[20,40]}},
    {name:'Stamina Brew',    baseValue:18, effect:{type:'stamina',value:[15,30]}},
    {name:'Strength Elixir', baseValue:35, effect:{type:'buff',   stat:'atk',value:[3,8], duration:[30,60]}},
    {name:'Speed Tonic',     baseValue:30, effect:{type:'buff',   stat:'spd',value:[2,5], duration:[20,45]}},
    {name:'Magic Brew',      baseValue:35, effect:{type:'buff',   stat:'mgk',value:[3,8], duration:[30,60]}},
    {name:'Defense Draught', baseValue:30, effect:{type:'buff',   stat:'def',value:[3,8], duration:[25,50]}},
    {name:'Antidote',        baseValue:15, effect:{type:'cure',   cures:['poison','bleed']}},
    {name:'Invisibility Vial',baseValue:60,effect:{type:'stealth',duration:[10,20]}},
    {name:'Explosive Flask', baseValue:40, effect:{type:'damage', value:[15,35]}},
  ],
  scroll:[
    {name:'Scroll of Fireball',   baseValue:45, effect:{type:'spell',spell:'fireball',  damage:[20,50]}},
    {name:'Scroll of Ice Bolt',   baseValue:40, effect:{type:'spell',spell:'ice_bolt',  damage:[15,40]}},
    {name:'Scroll of Lightning',  baseValue:55, effect:{type:'spell',spell:'lightning', damage:[25,60]}},
    {name:'Scroll of Healing',    baseValue:35, effect:{type:'spell',spell:'heal',      heal:[25,60]}},
    {name:'Scroll of Teleport',   baseValue:50, effect:{type:'util', spell:'teleport'}},
    {name:'Scroll of Identify',   baseValue:20, effect:{type:'util', spell:'identify'}},
    {name:'Scroll of Town Portal',baseValue:30, effect:{type:'util', spell:'town_portal'}},
    {name:'Scroll of Confusion',  baseValue:35, effect:{type:'spell',spell:'confuse',   duration:[2,5]}},
    {name:'Scroll of Summon',     baseValue:70, effect:{type:'spell',spell:'summon'}},
    {name:'Scroll of Curse',      baseValue:40, effect:{type:'spell',spell:'curse',     duration:[5,10]}},
  ],
  gem:[
    {name:'Ruby',     baseValue:50,  bonus:{atk:[1,4]}},
    {name:'Sapphire', baseValue:50,  bonus:{mgk:[1,4]}},
    {name:'Emerald',  baseValue:50,  bonus:{def:[1,4]}},
    {name:'Topaz',    baseValue:50,  bonus:{spd:[1,3]}},
    {name:'Diamond',  baseValue:120, bonus:{atk:[2,5],def:[2,5]}},
    {name:'Amethyst', baseValue:60,  bonus:{mgk:[2,6]}},
    {name:'Onyx',     baseValue:45,  bonus:{def:[2,5]}},
    {name:'Pearl',    baseValue:40,  bonus:{lck:[1,5]}},
    {name:'Opal',     baseValue:70,  bonus:{mgk:[1,3],spd:[1,2]}},
    {name:'Garnet',   baseValue:35,  bonus:{atk:[1,3],lck:[1,2]}},
  ],
  misc:[
    {name:'Lucky Charm',  baseValue:25, bonus:{lck:[2,8]}, tags:['trinket']},
    {name:"Thief's Tools",baseValue:30, tags:['utility','stealth']},
    {name:'Rope',         baseValue:5,  tags:['utility']},
    {name:'Lantern',      baseValue:10, tags:['utility','light']},
    {name:'Map Fragment', baseValue:15, tags:['quest']},
    {name:'Old Coin',     baseValue:3,  tags:['collectible']},
    {name:'Goblin Ear',   baseValue:2,  tags:['trophy']},
    {name:'Dragon Scale', baseValue:100,tags:['crafting']},
    {name:'Runestone',    baseValue:55, tags:['crafting','magic']},
    {name:'Cursed Idol',  baseValue:80, tags:['cursed','artifact']},
  ],
};
const RARITY_PREFIXES = {
  common:[],
  uncommon:['Fine','Quality','Sturdy','Keen'],
  rare:['Superior','Refined','Enchanted','Masterwork'],
  epic:['Ancient','Runic','Arcane','Heroic'],
  legendary:['Divine','Mythical','Godforged','Eternal'],
};

const randInt   = (min,max) => Math.floor(Math.random()*(max-min+1))+min;
const randFloat = (min,max) => Math.random()*(max-min)+min;
const randPick  = (arr)     => arr[Math.floor(Math.random()*arr.length)];
const clamp     = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
const round2    = (n)       => Math.round(n*100)/100;

const weightedRandom = (items) => {
  const total = items.reduce((s,i)=>s+i.weight,0);
  let roll = Math.random()*total;
  for (const item of items){ roll-=item.weight; if(roll<=0) return item; }
  return items[items.length-1];
};
const weightedRandomPool = (pool) => {
  const total = pool.reduce((s,e)=>s+e.weight,0);
  let roll = Math.random()*total;
  for (const e of pool){ roll-=e.weight; if(roll<=0) return e.key; }
  return pool[pool.length-1].key;
};

const resolveRange  = (r) => Array.isArray(r) ? randInt(r[0],r[1]) : r;
const resolveRanges = (obj) => Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,resolveRange(v)]));

const getRarityByKey = (key) => RARITIES[key?.toUpperCase()] ?? RARITIES.COMMON;

const rollRarity = (luckBonus=0) => {
  const list = Object.values(RARITIES);
  if (luckBonus<=0) return weightedRandom(list);
  const adj = list.map((r,i)=>({...r, weight:Math.max(0,r.weight+(i===0?-luckBonus:luckBonus*(i/(list.length-1))))}));
  return weightedRandom(adj);
};

const calculateBaseValue = (item) => {
  const rarity = getRarityByKey(item.rarity);
  let v = (item.baseValue??10)*rarity.multiplier;
  if (item.stats) v += Object.values(item.stats).reduce((s,x)=>s+Math.abs(x),0)*rarity.multiplier*1.5;
  if (item.bonus) v += Object.values(item.bonus).reduce((s,x)=>s+Math.abs(x),0)*rarity.multiplier*2.0;
  if (item.effect?.value!=null && !Array.isArray(item.effect.value)) v += item.effect.value*rarity.multiplier*0.5;
  return Math.floor(v);
};

const calculateShopPrices = (baseValue,{buyMarkup=1.3,sellMarkdown=0.4}={}) => ({
  buyPrice:  Math.max(1,Math.floor(baseValue*buyMarkup)),
  sellPrice: Math.max(1,Math.floor(baseValue*sellMarkdown)),
});

const generateItem = ({category,rarityKey,luckBonus=0}={}) => {
  const catKeys = Object.values(ITEM_CATEGORIES);
  const cat = category??randPick(catKeys);
  const pool = TEMPLATES[cat]??TEMPLATES.misc;
  const tmpl = randPick(pool);
  const rarity = rarityKey ? getRarityByKey(rarityKey) : rollRarity(luckBonus);
  const pfxs = RARITY_PREFIXES[rarity.id]??[];
  const name = `${pfxs.length>0?`${randPick(pfxs)} `:''}${tmpl.name}`;
  const stats  = tmpl.statRange ? resolveRanges(tmpl.statRange) : undefined;
  const bonus  = tmpl.bonus     ? resolveRanges(tmpl.bonus)     : undefined;
  let effect;
  if (tmpl.effect){
    effect={...tmpl.effect};
    for (const k of ['value','damage','heal','duration']) if(Array.isArray(effect[k])) effect[k]=resolveRange(effect[k]);
  }
  const item = {
    id:uuid(), name, baseName:tmpl.name, category:cat,
    rarity:rarity.id, rarityLabel:rarity.label, rarityColor:rarity.color,
    baseValue:tmpl.baseValue??10,
    ...(stats&&{stats}), ...(effect&&{effect}), ...(bonus&&{bonus}),
    ...(tmpl.tags&&{tags:[...tmpl.tags]}),
  };
  const calculatedValue = calculateBaseValue(item);
  return {...item, calculatedValue, ...calculateShopPrices(calculatedValue)};
};

const generateShopInventory = ({size=12,luckBonus=0,categories=null}={}) => {
  const cats = categories??Object.values(ITEM_CATEGORIES);
  return Array.from({length:size},()=>generateItem({category:randPick(cats),luckBonus}));
};

const formatItemStats = (item) => {
  const p=[];
  if(item.stats) for(const[k,v] of Object.entries(item.stats)) p.push(`${k.toUpperCase()}:${v>=0?'+':''}${v}`);
  if(item.bonus) for(const[k,v] of Object.entries(item.bonus)) p.push(`${k.toUpperCase()}:+${v}✦`);
  if(item.effect){
    const e=item.effect;
    if(e.value!=null)  p.push(`${e.type}:${e.value}`);
    else if(e.damage!=null) p.push(`dmg:${e.damage}`);
    else if(e.heal!=null)   p.push(`heal:${e.heal}`);
    else if(e.spell)        p.push(e.spell.replace('_',' '));
    else                    p.push(e.type);
    if(e.duration!=null)    p.push(`${e.duration}s`);
  }
  return p.join(' · ')||'—';
};

// ─── SHOP SYSTEM ─────────────────────────────────────────────────────────────
const SHOP_ERRORS = {
  INSUFFICIENT_GOLD:'INSUFFICIENT_GOLD', INVENTORY_FULL:'INVENTORY_FULL',
  ITEM_NOT_FOUND:'ITEM_NOT_FOUND',       INVALID_ITEM:'INVALID_ITEM',
  INVALID_AMOUNT:'INVALID_AMOUNT',       INVALID_PRICE:'INVALID_PRICE',
  DUPLICATE_ITEM:'DUPLICATE_ITEM',
};
const shopFail = (code,msg,extra={}) => ({success:false,error:code,message:msg,...extra});

const createShop = ({startingGold=200,maxInventory=30,buyMarkup=1.3,sellMarkdown=0.4}={}) => {
  let gold=Math.max(0,Math.floor(startingGold)), inventory=[];
  const isValid = (item) => item!==null&&typeof item==='object'&&typeof item.id==='string'&&item.id.length>0;
  const idx     = (id)   => inventory.findIndex(i=>i.id===id);
  const resolveSellPrice = (item) => calculateShopPrices(calculateBaseValue(item),{buyMarkup,sellMarkdown}).buyPrice;
  const resolveBuyPrice  = (item) => {
    if(typeof item.sellPrice==='number'&&item.sellPrice>0) return item.sellPrice;
    return calculateShopPrices(calculateBaseValue(item),{buyMarkup,sellMarkdown}).sellPrice;
  };
  const addItem = (item) => {
    if(!isValid(item)) return shopFail(SHOP_ERRORS.INVALID_ITEM,'Invalid item.');
    if(inventory.length>=maxInventory) return shopFail(SHOP_ERRORS.INVENTORY_FULL,`Inventory full (${maxInventory}).`);
    if(idx(item.id)!==-1) return shopFail(SHOP_ERRORS.DUPLICATE_ITEM,'Duplicate item.');
    inventory.push({...item});
    return {success:true,item:{...item},inventorySize:inventory.length};
  };
  const removeItem = (itemId) => {
    const i=idx(itemId);
    if(i===-1) return shopFail(SHOP_ERRORS.ITEM_NOT_FOUND,`Item not found.`);
    const[removed]=inventory.splice(i,1);
    return {success:true,item:{...removed},inventorySize:inventory.length};
  };
  const buyItem = (item,overridePrice) => {
    if(!isValid(item)) return shopFail(SHOP_ERRORS.INVALID_ITEM,'Invalid item.');
    if(inventory.length>=maxInventory) return shopFail(SHOP_ERRORS.INVENTORY_FULL,`Inventory full.`);
    if(idx(item.id)!==-1) return shopFail(SHOP_ERRORS.DUPLICATE_ITEM,'Duplicate item.');
    const goldPaid = overridePrice!==undefined ? Math.max(0,Math.floor(overridePrice)) : resolveBuyPrice(item);
    if(goldPaid>gold) return shopFail(SHOP_ERRORS.INSUFFICIENT_GOLD,`Need ${goldPaid}g, have ${gold}g.`,{required:goldPaid,available:gold});
    gold-=goldPaid; inventory.push({...item});
    return {success:true,item:{...item},goldPaid,newGold:gold,inventorySize:inventory.length};
  };
  const sellItem = (itemOrId,price) => {
    const itemId = typeof itemOrId==='string'?itemOrId:itemOrId?.id;
    const i = idx(itemId);
    if(i===-1) return shopFail(SHOP_ERRORS.ITEM_NOT_FOUND,`Item not found.`);
    const item = inventory[i];
    const goldReceived = price!==undefined ? Math.max(0,Math.floor(price)) : resolveSellPrice(item);
    if(!isFinite(goldReceived)) return shopFail(SHOP_ERRORS.INVALID_PRICE,'Invalid price.');
    inventory.splice(i,1); gold+=goldReceived;
    return {success:true,item:{...item},goldReceived,newGold:gold,inventorySize:inventory.length};
  };
  const getGold      = () => gold;
  const getInventory = () => [...inventory];
  const getState     = () => ({gold,inventory:[...inventory],inventorySize:inventory.length,maxInventory});
  return Object.freeze({buyItem,sellItem,addItem,removeItem,getGold,getInventory,getState});
};

// ─── CUSTOMER SYSTEM ─────────────────────────────────────────────────────────
const CUSTOMER_ARCH_DEFS = {
  warrior:   {label:'Seasoned Warrior',  description:'Seeks weapons and armor above all else.',wealthRange:[80,400],   budgetRatio:[0.30,0.70],haggleRange:[0.10,0.35],patienceRange:[3,7],  categoryWeights:{weapon:0.90,armor:0.80,potion:0.45,scroll:0.10,gem:0.20,misc:0.15},rarityWeights:{common:0.40,uncommon:0.70,rare:0.88,epic:0.70,legendary:0.50}},
  mage:      {label:'Wandering Mage',    description:'Craves scrolls and magical reagents.',  wealthRange:[120,600],  budgetRatio:[0.25,0.60],haggleRange:[0.05,0.20],patienceRange:[4,9],  categoryWeights:{weapon:0.15,armor:0.20,potion:0.55,scroll:0.92,gem:0.65,misc:0.25},rarityWeights:{common:0.20,uncommon:0.55,rare:0.85,epic:0.92,legendary:0.80}},
  rogue:     {label:'Shifty Rogue',      description:'Eyes gems with a suspicious gleam.',    wealthRange:[60,280],   budgetRatio:[0.20,0.55],haggleRange:[0.40,0.80],patienceRange:[2,5],  categoryWeights:{weapon:0.72,armor:0.48,potion:0.60,scroll:0.30,gem:0.82,misc:0.78},rarityWeights:{common:0.50,uncommon:0.80,rare:0.75,epic:0.55,legendary:0.35}},
  cleric:    {label:'Traveling Cleric',  description:'Stocks up on potions and scrolls.',     wealthRange:[70,320],   budgetRatio:[0.35,0.65],haggleRange:[0.05,0.20],patienceRange:[4,9],  categoryWeights:{weapon:0.15,armor:0.42,potion:0.92,scroll:0.78,gem:0.30,misc:0.22},rarityWeights:{common:0.65,uncommon:0.80,rare:0.72,epic:0.45,legendary:0.28}},
  ranger:    {label:'Forest Ranger',     description:'Values practical, reliable gear.',       wealthRange:[70,260],   budgetRatio:[0.30,0.60],haggleRange:[0.10,0.30],patienceRange:[3,6],  categoryWeights:{weapon:0.78,armor:0.60,potion:0.65,scroll:0.22,gem:0.28,misc:0.58},rarityWeights:{common:0.58,uncommon:0.82,rare:0.70,epic:0.40,legendary:0.22}},
  merchant:  {label:'Traveling Merchant',description:'Buys anything at the right price.',     wealthRange:[200,900],  budgetRatio:[0.15,0.45],haggleRange:[0.50,0.90],patienceRange:[6,12], categoryWeights:{weapon:0.52,armor:0.52,potion:0.52,scroll:0.52,gem:0.72,misc:0.62},rarityWeights:{common:0.62,uncommon:0.72,rare:0.78,epic:0.68,legendary:0.62}},
  noble:     {label:'Haughty Noble',     description:'Demands only the finest.',               wealthRange:[500,2000], budgetRatio:[0.08,0.30],haggleRange:[0.00,0.08],patienceRange:[2,4],  categoryWeights:{weapon:0.42,armor:0.58,potion:0.28,scroll:0.48,gem:0.92,misc:0.35},rarityWeights:{common:0.04,uncommon:0.18,rare:0.62,epic:0.90,legendary:0.98}},
  collector: {label:'Eccentric Collector',description:'Fixated on rarity above all.',         wealthRange:[150,1000], budgetRatio:[0.20,0.65],haggleRange:[0.05,0.28],patienceRange:[5,11], categoryWeights:{weapon:0.55,armor:0.55,potion:0.45,scroll:0.65,gem:0.78,misc:0.62},rarityWeights:{common:0.08,uncommon:0.32,rare:0.70,epic:0.90,legendary:0.99}},
};
const MOOD_DEFS = {
  eager:      {label:'Eager',      modifier:1.35,description:'Ready to buy — eyes wide open.'},
  neutral:    {label:'Neutral',    modifier:1.00,description:'Browsing without urgency.'},
  suspicious: {label:'Suspicious', modifier:0.65,description:'Wary of being overcharged.'},
  impatient:  {label:'Impatient',  modifier:0.82,description:'In a hurry — short fuse.'},
  generous:   {label:'Generous',   modifier:1.52,description:'Flush with recent luck.'},
  frugal:     {label:'Frugal',     modifier:0.52,description:'Watching every copper coin.'},
};
const MOOD_POOL    = [{key:'neutral',weight:35},{key:'eager',weight:20},{key:'suspicious',weight:15},{key:'impatient',weight:15},{key:'frugal',weight:10},{key:'generous',weight:5}];
const C_ARCH_POOL  = [{key:'warrior',weight:25},{key:'rogue',weight:20},{key:'cleric',weight:15},{key:'mage',weight:12},{key:'ranger',weight:12},{key:'merchant',weight:8},{key:'collector',weight:5},{key:'noble',weight:3}];
const C_FIRST = ['Aiden','Brynn','Caspian','Dara','Edric','Fiona','Gareth','Hilda','Isarn','Jora','Kael','Lyra','Maren','Norrin','Orin','Petra','Quill','Reva','Soren','Tilda','Ulric','Vex','Wren','Xander','Yara','Zora'];
const C_LAST  = ['Ironboot','Stonehand','Goldpurse','Swiftblade','Grimshaw','Brightmantle','Thornwood','Ashveil','Coldwater','Emberfist','Silverquill','Darkhelm','Mossfield','Oakenshield','Redforge','Windwhisper'];

const computeAffordability = (price,budget,wealth) => {
  if(price>wealth) return 0; if(price<=0) return 1.0;
  const r=price/Math.max(1,budget);
  if(r<=0.5) return 1.0; if(r<=1.0) return 1.0-(r-0.5)*0.5;
  return Math.max(0.05,0.75*Math.exp(-(r-1.0)*2.2));
};

const willBuyFn = (customer,item,price) => {
  const arch = CUSTOMER_ARCH_DEFS[customer.archetype];
  const catI   = arch.categoryWeights[item.category]??0.10;
  const rarI   = arch.rarityWeights[item.rarity]    ??0.30;
  const deal   = clamp((item.calculatedValue??item.baseValue??10)/Math.max(1,price),0.15,2.0);
  const mood   = MOOD_DEFS[customer.mood]?.modifier??1.0;
  const afford = computeAffordability(price,customer.budget,customer.wealth);
  const chance = clamp(catI*rarI*deal*mood*afford,0,0.97);
  const roll   = Math.random();
  const bought = roll<chance;
  let reason;
  if(bought){
    if(deal>=1.8)        reason="Couldn't pass up the price!";
    else if(rarI>=0.85)  reason='The rarity sealed the deal.';
    else if(catI>=0.80)  reason='Exactly what they wanted.';
    else if(mood>=1.4)   reason='Feeling generous today.';
    else                 reason='Liked it well enough.';
  } else {
    if(afford<=0)        reason='Cannot afford it.';
    else if(catI<=0.15)  reason='No interest in that type.';
    else if(rarI<=0.12)  reason='Unimpressed by quality.';
    else if(deal<=0.40)  reason='Wildly overpriced.';
    else if(deal<=0.70)  reason='Not worth it to them.';
    else                 reason='Decided to pass.';
  }
  return {willBuy:bought,chance:round2(chance),roll:round2(roll),reason,factors:{catI:round2(catI),rarI:round2(rarI),deal:round2(deal),mood:round2(mood),afford:round2(afford)}};
};

const generateCustomer = ({archetype,mood}={}) => {
  const aKey = archetype??weightedRandomPool(C_ARCH_POOL);
  const arch = CUSTOMER_ARCH_DEFS[aKey];
  const mKey = mood??weightedRandomPool(MOOD_POOL);
  const mDef = MOOD_DEFS[mKey];
  const wealth = randInt(...arch.wealthRange);
  const budget = Math.max(1,Math.floor(wealth*randFloat(...arch.budgetRatio)));
  return Object.freeze({
    id:uuid(), name:`${randPick(C_FIRST)} ${randPick(C_LAST)}`,
    archetype:aKey, archetypeLabel:arch.label, archetypeDesc:arch.description,
    wealth, budget,
    haggleSkill:round2(randFloat(...arch.haggleRange)),
    patience:randInt(...arch.patienceRange),
    mood:mKey, moodLabel:mDef.label, moodDescription:mDef.description, moodModifier:mDef.modifier,
    preferences:{categories:{...arch.categoryWeights},rarities:{...arch.rarityWeights}},
    willBuy(item,price){ return willBuyFn(this,item,price); },
  });
};

// ─── ADVENTURER SYSTEM ───────────────────────────────────────────────────────
const ADV_ARCH_DEFS = {
  warrior:  {label:'Seasoned Warrior',    description:'Offloads surplus combat gear.',         wealthRange:[20,150], greedRange:[0.80,1.40],desperationRange:[0.20,0.70],haggleRange:[0.10,0.30],luckBonus:5,  categoryWeights:{weapon:0.85,armor:0.75,potion:0.30,scroll:0.05,gem:0.15,misc:0.10}},
  mage:     {label:'Wandering Mage',      description:'Trades surplus scrolls for travel funds.',wealthRange:[30,200],greedRange:[0.90,1.50],desperationRange:[0.15,0.60],haggleRange:[0.05,0.20],luckBonus:18, categoryWeights:{weapon:0.10,armor:0.15,potion:0.45,scroll:0.90,gem:0.65,misc:0.20}},
  rogue:    {label:'Shifty Rogue',        description:'Selling items of questionable origin.',  wealthRange:[10,120], greedRange:[1.10,1.80],desperationRange:[0.40,1.00],haggleRange:[0.40,0.80],luckBonus:22, categoryWeights:{weapon:0.60,armor:0.35,potion:0.45,scroll:0.22,gem:0.88,misc:0.82}},
  cleric:   {label:'Traveling Cleric',    description:'Selling duplicate holy supplies.',       wealthRange:[25,160], greedRange:[0.70,1.10],desperationRange:[0.15,0.55],haggleRange:[0.05,0.20],luckBonus:8,  categoryWeights:{weapon:0.10,armor:0.32,potion:0.90,scroll:0.72,gem:0.28,misc:0.18}},
  ranger:   {label:'Forest Ranger',       description:'Trading gear looted from bandits.',      wealthRange:[20,130], greedRange:[0.75,1.20],desperationRange:[0.25,0.70],haggleRange:[0.10,0.30],luckBonus:10, categoryWeights:{weapon:0.78,armor:0.58,potion:0.62,scroll:0.15,gem:0.22,misc:0.58}},
  wanderer: {label:'Wandering Adventurer',description:'Drifter with odds and ends to sell.',   wealthRange:[5,80],   greedRange:[0.60,1.30],desperationRange:[0.50,1.00],haggleRange:[0.10,0.40],luckBonus:0,  categoryWeights:{weapon:0.50,armor:0.50,potion:0.50,scroll:0.40,gem:0.38,misc:0.62}},
};
const A_ARCH_POOL  = [{key:'warrior',weight:30},{key:'rogue',weight:25},{key:'cleric',weight:15},{key:'ranger',weight:15},{key:'mage',weight:10},{key:'wanderer',weight:5}];
const A_FIRST = ['Bryn','Cael','Dorn','Edris','Fenn','Garet','Holt','Ira','Jax','Kira','Lorn','Mira','Nael','Orin','Pell','Rael','Siv','Tarn','Ulra','Vael','Wren','Xen','Yael','Zorn'];
const A_LAST  = ['Ashblade','Boldmarch','Coldpeak','Dustrun','Embervale','Farwatch','Grimtrek','Hardfell','Ironpath','Jadepeak','Keenedge','Lastwatch','Mudmarch','Northrun','Oldpass','Proudtrek'];
const BACKSTORIES = ['just cleared a dungeon','fleeing unpaid debts','funding a long journey','down on their luck','unloading extra gear','needs gold for supplies','found it in a ruin','won it in a bet','looted it off a boss','switching weapon styles','passing through town'];

const resolveDealQuality = (r) => r<=0.45?'steal':r<=0.65?'good':r<=0.90?'fair':r<=1.30?'overpriced':'absurd';

const generateAdventurer = ({archetype}={}) => {
  const aKey = archetype??weightedRandomPool(A_ARCH_POOL);
  const arch = ADV_ARCH_DEFS[aKey];
  return Object.freeze({
    id:uuid(), name:`${randPick(A_FIRST)} ${randPick(A_LAST)}`,
    archetype:aKey, archetypeLabel:arch.label, archetypeDesc:arch.description,
    backstory:randPick(BACKSTORIES),
    gold:randInt(...arch.wealthRange),
    greed:round2(randFloat(...arch.greedRange)),
    desperation:round2(randFloat(...arch.desperationRange)),
    haggleSkill:round2(randFloat(...arch.haggleRange)),
    luckBonus:arch.luckBonus,
    preferences:{categories:{...arch.categoryWeights}},
  });
};

const pickWeightedCategory = (weights) => weightedRandomPool(Object.entries(weights).map(([key,weight])=>({key,weight})));

const generateOffer = (adv,{category,rarityKey}={}) => {
  const cat  = category??pickWeightedCategory(adv.preferences.categories);
  const item = generateItem({category:cat,rarityKey,luckBonus:adv.luckBonus});
  const fv   = item.calculatedValue;
  const adj  = round2(adv.greed*(1-adv.desperation*0.5));
  const ask  = Math.max(1,Math.round(clamp(fv*adj,fv*0.20,fv*2.0)));
  return {item,askingPrice:ask,fairValue:fv,dealQuality:resolveDealQuality(ask/Math.max(1,fv)),priceFactors:{greed:adv.greed,desperation:adv.desperation,adjustment:adj}};
};

const generateAdventurerWithOffer = () => {
  const adv = generateAdventurer(); return {adventurer:adv, offer:generateOffer(adv)};
};

// ─── GAME MANAGER ────────────────────────────────────────────────────────────
const PHASES = {IDLE:'idle',ADVENTURER_VISIT:'adventurer_visit',CUSTOMER_VISIT:'customer_visit',DAY_END:'day_end'};
const GM_ERRORS = {WRONG_PHASE:'WRONG_PHASE',PENDING_ACTION:'PENDING_ACTION',NO_ACTIVE:'NO_ACTIVE',SHOP_ERROR:'SHOP_ERROR'};

const createGameManager = ({startingGold=200,maxInventory=30,adventurersPerDay=3,customersPerDay=5,buyMarkup=1.3,sellMarkdown=0.4,seedInventorySize=6,bonusPatience=0}={}) => {
  const shop = createShop({startingGold,maxInventory,buyMarkup,sellMarkdown});
  let day=0, phase=PHASES.IDLE;
  let advQ=[], custQ=[];
  let activeAdv=null, activeOffer=null, activeCust=null;
  let eventLog=[];
  let stats={goldEarned:0,goldSpent:0,itemsBought:0,itemsSold:0,offersDeclined:0,customersLost:0,daysPlayed:0};

  const fail = (code,msg,extra={}) => ({success:false,error:code,message:msg,...extra});
  const reqPhase = (...a) => a.includes(phase)?null:fail(GM_ERRORS.WRONG_PHASE,`Need [${a.join('|')}], in "${phase}".`);
  const log = (type,data={}) => { eventLog.push({id:uuid(),day,phase,type,timestamp:Date.now(),...data}); if(eventLog.length>500) eventLog=eventLog.slice(-500); };

  const startDay = ({seedInventory=false}={}) => {
    const e=reqPhase(PHASES.IDLE,PHASES.DAY_END); if(e) return e;
    day++;
    advQ  = Array.from({length:adventurersPerDay},()=>generateAdventurerWithOffer());
    custQ = Array.from({length:customersPerDay},()=>generateCustomer());
    activeAdv=null; activeOffer=null; activeCust=null;
    phase=PHASES.ADVENTURER_VISIT;
    if(seedInventory&&shop.getInventory().length===0) generateShopInventory({size:seedInventorySize}).forEach(i=>shop.addItem(i));
    log('DAY_START',{shopGold:shop.getGold(),inventorySize:shop.getInventory().length});
    return {success:true,day,phase,adventurersCount:advQ.length,customersCount:custQ.length};
  };

  const endDay = () => {
    const e=reqPhase(PHASES.DAY_END); if(e) return e;
    stats.daysPlayed++; phase=PHASES.IDLE;
    const summary={day,gold:shop.getGold(),inventorySize:shop.getInventory().length,...stats,profit:stats.goldEarned-stats.goldSpent};
    log('DAY_END',summary);
    return {success:true,summary};
  };

  const nextAdventurer = () => {
    const e=reqPhase(PHASES.ADVENTURER_VISIT); if(e) return e;
    if(activeAdv) return fail(GM_ERRORS.PENDING_ACTION,'Resolve current adventurer first.');
    if(advQ.length===0){ phase=PHASES.CUSTOMER_VISIT; log('ADVENTURERS_DONE'); return {success:true,done:true,phase}; }
    const {adventurer,offer}=advQ.shift(); activeAdv=adventurer; activeOffer=offer;
    log('ADVENTURER_ARRIVED',{name:adventurer.name,item:offer.item.name,asking:offer.askingPrice,fair:offer.fairValue});
    return {success:true,done:false,adventurer,offer,remaining:advQ.length};
  };

  const acceptOffer = (overridePrice) => {
    const e=reqPhase(PHASES.ADVENTURER_VISIT); if(e) return e;
    if(!activeOffer) return fail(GM_ERRORS.NO_ACTIVE,'No active offer.');
    const price=overridePrice!==undefined?overridePrice:activeOffer.askingPrice;
    const result=shop.buyItem(activeOffer.item,price);
    if(!result.success) return fail(GM_ERRORS.SHOP_ERROR,result.message,{shopError:result.error});
    stats.goldSpent+=result.goldPaid; stats.itemsBought++;
    log('OFFER_ACCEPTED',{name:activeAdv.name,item:activeOffer.item.name,goldPaid:result.goldPaid});
    activeAdv=null; activeOffer=null;
    return {success:true,item:result.item,goldPaid:result.goldPaid,newGold:result.newGold};
  };

  const declineOffer = () => {
    const e=reqPhase(PHASES.ADVENTURER_VISIT); if(e) return e;
    if(!activeOffer) return fail(GM_ERRORS.NO_ACTIVE,'No active offer.');
    stats.offersDeclined++;
    log('OFFER_DECLINED',{name:activeAdv.name,item:activeOffer.item.name});
    activeAdv=null; activeOffer=null;
    return {success:true};
  };

  const nextCustomer = () => {
    const e=reqPhase(PHASES.CUSTOMER_VISIT); if(e) return e;
    if(activeCust) return fail(GM_ERRORS.PENDING_ACTION,'Resolve current customer first.');
    if(custQ.length===0){ phase=PHASES.DAY_END; log('CUSTOMERS_DONE'); return {success:true,done:true,phase}; }
    activeCust=custQ.shift();
    log('CUSTOMER_ARRIVED',{name:activeCust.name,mood:activeCust.mood,budget:activeCust.budget});
    return {success:true,done:false,customer:activeCust,remaining:custQ.length};
  };

  const runCustomerVisit = (priceOverrides={}) => {
    const e=reqPhase(PHASES.CUSTOMER_VISIT); if(e) return e;
    if(!activeCust) return fail(GM_ERRORS.NO_ACTIVE,'No active customer.');
    const inv=shop.getInventory();
    const sample=[...inv].sort(()=>Math.random()-0.5).slice(0,activeCust.patience+bonusPatience);
    let bought=false,purchasedItem=null,goldReceived=0,finalReason='Browsed without buying.';
    const inspected=[];
    for(const item of sample){
      const price=priceOverrides[item.id]??item.buyPrice;
      const ev=activeCust.willBuy(item,price);
      inspected.push({item:item.name,rarity:item.rarity,price,chance:ev.chance,reason:ev.reason});
      if(ev.willBuy){
        const sale=shop.sellItem(item.id,price);
        if(sale.success){
          bought=true; purchasedItem=sale.item; goldReceived=sale.goldReceived; finalReason=ev.reason;
          stats.goldEarned+=goldReceived; stats.itemsSold++;
          log('ITEM_SOLD',{customer:activeCust.name,item:purchasedItem.name,goldReceived});
          break;
        }
      }
    }
    if(!bought){ stats.customersLost++; finalReason=sample.length===0?'Nothing in stock.':inspected[inspected.length-1]?.reason??'Decided to pass.'; log('CUSTOMER_LEFT_EMPTY',{name:activeCust.name}); }
    activeCust=null;
    return {success:true,bought,item:purchasedItem,goldReceived,reason:finalReason,inspected};
  };

  const dismissCustomer = () => {
    const e=reqPhase(PHASES.CUSTOMER_VISIT); if(e) return e;
    if(!activeCust) return fail(GM_ERRORS.NO_ACTIVE,'No active customer.');
    stats.customersLost++;
    log('CUSTOMER_DISMISSED',{name:activeCust.name});
    activeCust=null;
    return {success:true};
  };

  const getState = () => ({day,phase,gold:shop.getGold(),inventory:shop.getInventory(),inventorySize:shop.getInventory().length,activeAdventurer:activeAdv,activeOffer,activeCustomer:activeCust,adventurersLeft:advQ.length,customersLeft:custQ.length,stats:{...stats}});
  const getEventLog = (limit=50) => eventLog.slice(-limit);
  const getShop = () => shop;
  const getStats = () => ({...stats});

  return Object.freeze({startDay,endDay,nextAdventurer,acceptOffer,declineOffer,nextCustomer,runCustomerVisit,dismissCustomer,getState,getEventLog,getShop,getStats});
};

// ─── DIALOGUE LINES ───────────────────────────────────────────────────────────
const rline = (arr) => arr[Math.floor(Math.random() * arr.length)];

const GOBLIN_LINES = {
  day_start:      ["Open for business!", "Another day, more gold!", "Don't touch anything expensive!"],
  adv_arrives:    ["What're you selling?", "Hmm, what's this?", "Let me have a look..."],
  adv_steal:      ["Ha! Practically free!", "What a bargain, yes!", "Grumble is pleased!"],
  adv_good:       ["Decent deal.", "I'll take it.", "Added to stock — good."],
  adv_fair:       ["Fine, fine.", "Acceptable price.", "It'll do, I suppose."],
  adv_overpriced: ["Robbery! But fine.", "Ouch, that stings.", "Better sell this fast."],
  declined:       ["Get out!", "Not interested.", "Next! Out with you!"],
  cust_arrives:   ["Welcome, spender!", "Browse carefully!", "Don't breathe on the rare shelf!"],
  item_sold:      ["GOLD! Yes, yes!", "Excellent taste!", "Come again, friend!"],
  cust_left:      ["Hmph. Useless.", "Just looking... bah.", "Next time, maybe."],
  day_end:        ["Counting the gold...", "A profitable day!", "Finally, some peace."],
  not_enough:     ["Not enough gold!", "Come back richer!", "Short on coin!"],
  inv_full:       ["No room! Stuffed full!", "Can't buy more!", "Sell something first!"],
};

const ADV_LINES = {
  steal:      ["Please! I really need gold.", "Any price, take it!", "I'm desperate here..."],
  good:       ["Quality goods, I assure you.", "Got something nice here.", "Interested?"],
  fair:       ["Standard market rate.", "Worth every coin.", "Good value for both of us."],
  overpriced: ["Premium quality, I tell you!", "Top shelf item, this.", "Can't find better!"],
  accepted:   ["Pleasure doing business!", "Thanks, friend!", "Knew you'd see the value!"],
  declined:   ["Your loss, shopkeep!", "I'll find another buyer.", "Bah!"],
};

const CUST_LINES = {
  eager:      ["Show me everything!", "Oh! What do you have?", "I've been looking for something great!"],
  neutral:    ["Just browsing...", "What do you have today?", "Anything interesting in?"],
  suspicious: ["Don't try to cheat me.", "I know market prices.", "Hmm... let me think."],
  impatient:  ["Make it quick, please!", "I haven't got all day.", "Come on, come on!"],
  generous:   ["Feeling spendy today!", "Money's no object!", "Show me the finest items!"],
  frugal:     ["Any bargains here?", "On a tight budget.", "Nothing too pricey..."],
  bought:     ["I'll take it!", "Perfect — just what I needed!", "Worth every coin!"],
  left:       ["Nothing for me today.", "Maybe next time.", "I'll look elsewhere."],
};

// ─── UI CONSTANTS ─────────────────────────────────────────────────────────────
const DEAL_COLOR = {steal:'#6fae44',good:'#9bc956',fair:'#e8c468',overpriced:'#d2793f',absurd:'#cc5a4e'};
const CAT_ICON   = {weapon:'⚔️',armor:'🛡️',potion:'⚗️',scroll:'📜',gem:'💎',misc:'🎒'};
const PHASE_LABEL = {idle:'Shop Closed',adventurer_visit:'Adventurers Calling',customer_visit:'Customers Browsing',day_end:'Counting the Coin'};

// ─── COMPONENTS ──────────────────────────────────────────────────────────────
// ─── COMPONENTS ──────────────────────────────────────────────────────────────
function DealBadge({quality}){
  const color = DEAL_COLOR[quality];
  return <span className="gs-dealtag" style={{borderColor:color,color,background:color+'1a'}}>{quality}</span>;
}

function ItemCard({item,compact=false}){
  return (
    <div className="gs-itemcard" style={{borderColor:item.rarityColor, boxShadow:`inset 0 0 16px ${item.rarityColor}22`}}>
      <div className="gs-itemcard-head">
        <span className="gs-itemcard-icon">{CAT_ICON[item.category]}</span>
        <span className="gs-itemcard-name" style={{color:item.rarityColor}}>{item.name}</span>
      </div>
      <div className="gs-itemcard-stats">{formatItemStats(item)}</div>
      {!compact && <div className="gs-itemcard-price">🪙 {item.buyPrice}g</div>}
    </div>
  );
}

function LogPanel({entries}){
  const [open,setOpen] = useState(false);
  const typeStyle={
    buy:{color:'#e0a050',borderLeft:'3px solid #a8702a'},
    sell:{color:'#9bd96e',borderLeft:'3px solid #5a8a3a'},
    miss:{color:'#9a9ac0',borderLeft:'3px solid #555588'},
    info:{color:'#9a8a62',borderLeft:'3px solid #4a3e28'},
    day:{color:'#e8c468',borderLeft:'3px solid #a87830'},
    error:{color:'#e08a7e',borderLeft:'3px solid #a8453a'},
  };
  const typeIcon={buy:'🪙',sell:'✅',miss:'↩',info:'·',day:'📋',error:'⚠'};
  const last = entries[entries.length-1];
  return (
    <div className="gs-logpanel">
      <button className="gs-log-toggle" onClick={()=>setOpen(o=>!o)}>
        <span className="gs-log-icon">📜</span>
        <span className="gs-log-label" style={{color:open?'#e8c468':'#9a8a62'}}>Log</span>
        {entries.length>0 && <span className="gs-chip" style={{borderColor:'rgba(240,192,64,.35)',color:'#e8c468'}}>{entries.length}</span>}
        {last && !open && (
          <span className="gs-log-preview" style={{...(typeStyle[last.type]||typeStyle.info),borderLeft:'none'}}>
            {last.msg}
          </span>
        )}
        <span className="gs-log-caret">{open?'▲':'▼'}</span>
      </button>
      {open && (
        <div className="gs-log-drop">
          {entries.length===0 && <span className="gs-muted">No activity yet.</span>}
          {[...entries].reverse().map(e=>(
            <div key={e.id} className="gs-log-row" style={typeStyle[e.type]||typeStyle.info}>
              <span className="gs-log-row-icon">{typeIcon[e.type]||'·'}</span>
              <span>{e.msg}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── UPGRADE PANEL ───────────────────────────────────────────────────────────
function UpgradePanel({upgMgr, gold, phase, onPurchase}){
  const levels = upgMgr.getLevels();
  const canBuy = phase==='idle'||phase==='day_end';
  const handleBuy = (id) => {
    const def=UPGRADES[id], cost=getUpgradeCost(def,levels[id]);
    const r=upgMgr.purchase(id,gold);
    if(r.success) onPurchase(id,cost,r.newLevel);
  };
  return (
    <div className="gs-upgrade-list">
      {!canBuy && <div className="gs-upgrade-note">Upgrades available between days</div>}
      {Object.values(UPGRADES).map(def=>{
        const lvl=levels[def.id], maxed=lvl>=def.maxLevel;
        const cost=maxed?0:getUpgradeCost(def,lvl);
        const canAfford=gold>=cost, buyable=canBuy&&!maxed&&canAfford;
        return (
          <div key={def.id} className="gs-upgrade-row">
            <div className="gs-upgrade-row-head">
              <span className="gs-upgrade-label">{def.icon} {def.label}</span>
              {!maxed
                ? <button className="gs-upgrade-buy" onClick={()=>handleBuy(def.id)} disabled={!buyable}
                    style={{color:canAfford?'#e8c468':'#5a4e34',borderColor:canAfford?'#a8702a':'#3a2e14'}}>{cost}g</button>
                : <span className="gs-upgrade-full">FULL</span>
              }
            </div>
            <div className="gs-upgrade-track">
              {Array.from({length:def.maxLevel}).map((_,i)=>(
                <div key={i} className={`gs-upgrade-pip${i<lvl?' filled':''}`}>{i<lvl?def.icon:''}</div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function GoblinShop(){
  const gmRef  = useRef(null);
  const upgRef = useRef(null);
  if(!upgRef.current) upgRef.current = createUpgradeManager();
  const upgMgr = upgRef.current;

  const buildGM = (snapGold, snapInventory=[]) => {
    const mods=upgMgr.getModifiers();
    const ng=createGameManager({startingGold:snapGold,seedInventorySize:0,maxInventory:mods.maxInventory,customersPerDay:5+mods.bonusCustomers,bonusPatience:mods.bonusPatience});
    snapInventory.forEach(i=>ng.getShop().addItem(i));
    return ng;
  };

  if(!gmRef.current) gmRef.current = buildGM(200);

  const [gs,setGs]         = useState(()=>gmRef.current.getState());
  const [actLog,setActLog] = useState([]);
  const [lastVisit,setLastVisit] = useState(null);
  const [,forceUpd]        = useState(0);

  // ── Dialogue state ──────────────────────────────────────────────────────────
  // Each speaker: { text, id, name } or null
  const [dialogues, setDialogues] = useState({ goblin: null, adventurer: null, customer: null });
  const dlgTimers = useRef({});

  useEffect(() => {
    // Cleanup all timers on unmount
    const timers = dlgTimers.current;
    return () => Object.values(timers).forEach(clearTimeout);
  }, []);

  const addDialogue = useCallback((speaker, text, name = null, delay = 0) => {
    const id = Date.now() + Math.random();
    if (dlgTimers.current[speaker]) clearTimeout(dlgTimers.current[speaker]);

    const apply = () => {
      setDialogues(prev => ({ ...prev, [speaker]: { text, id, name } }));
      dlgTimers.current[speaker] = setTimeout(() => {
        setDialogues(prev => ({ ...prev, [speaker]: null }));
      }, 4000);
    };

    if (delay > 0) {
      dlgTimers.current[`${speaker}_delay`] = setTimeout(apply, delay);
    } else {
      apply();
    }
  }, []);

  const clearDialogue = useCallback((speaker) => {
    if (dlgTimers.current[speaker]) clearTimeout(dlgTimers.current[speaker]);
    setDialogues(prev => ({ ...prev, [speaker]: null }));
  }, []);

  // ── Shared helpers ──────────────────────────────────────────────────────────
  const refresh = () => setGs({...gmRef.current.getState()});
  const addLog  = (msg,type='info') => setActLog(p=>[...p.slice(-29),{msg,type,id:Date.now()+Math.random()}]);

  const handle = (fn,...args) => {
    const r=fn(...args);
    if(r?.success===false) addLog(r.message,'error');
    refresh();
    return r;
  };

  // ── Event handlers (with dialogue triggers) ─────────────────────────────────
  const onStartDay = () => {
    const g = gmRef.current;
    const r = handle(g.startDay.bind(g), { seedInventory: gs.day === 0 });
    if (r?.success) {
      addDialogue('goblin', rline(GOBLIN_LINES.day_start));
    }
  };

  const onNextAdv = () => {
    const g = gmRef.current;
    const r = handle(g.nextAdventurer.bind(g));
    if (r?.success && !r.done) {
      const { adventurer, offer } = r;
      // Goblin speaks first, adventurer replies with slight delay
      addDialogue('goblin', rline(GOBLIN_LINES.adv_arrives));
      const dealKey = offer.dealQuality === 'steal' ? 'steal'
                    : offer.dealQuality === 'good'  ? 'good'
                    : offer.dealQuality === 'fair'  ? 'fair'
                    : 'overpriced';
      addDialogue('adventurer', rline(ADV_LINES[dealKey]), adventurer.name, 900);
    }
    return r;
  };

  const onAccept = () => {
    // Capture pre-action state before handle clears it
    const offer    = gs.activeOffer;
    const advName  = gs.activeAdventurer?.name;
    const g = gmRef.current;
    const r = handle(g.acceptOffer.bind(g));
    if (r?.success) {
      addLog(`Bought "${r.item.name}" for ${r.goldPaid}g — ${r.newGold}g remaining`, 'buy');
      const quality = offer?.dealQuality;
      const goblinLine =
        quality === 'steal'      ? rline(GOBLIN_LINES.adv_steal)      :
        quality === 'good'       ? rline(GOBLIN_LINES.adv_good)       :
        quality === 'fair'       ? rline(GOBLIN_LINES.adv_fair)       :
        /* overpriced / absurd */ rline(GOBLIN_LINES.adv_overpriced);
      addDialogue('goblin', goblinLine);
      addDialogue('adventurer', rline(ADV_LINES.accepted), advName, 700);
    }
  };

  const onDecline = () => {
    const advName = gs.activeAdventurer?.name;
    const g = gmRef.current;
    handle(g.declineOffer.bind(g));
    addLog('Offer declined.', 'info');
    addDialogue('goblin', rline(GOBLIN_LINES.declined));
    addDialogue('adventurer', rline(ADV_LINES.declined), advName, 600);
  };

  const onNextCust = () => {
    const g = gmRef.current;
    const r = handle(g.nextCustomer.bind(g));
    if (r?.success && !r.done) {
      const { customer } = r;
      addDialogue('goblin', rline(GOBLIN_LINES.cust_arrives));
      const moodKey = CUST_LINES[customer.mood] ? customer.mood : 'neutral';
      addDialogue('customer', rline(CUST_LINES[moodKey]), customer.name, 800);
    }
    return r;
  };

  const onDismissCust = () => {
    const custName = gs.activeCustomer?.name;
    const g = gmRef.current;
    handle(g.dismissCustomer.bind(g));
    addLog(`Customer dismissed.`, 'miss');
    addDialogue('goblin', rline(GOBLIN_LINES.cust_left), null, 200);
    addDialogue('customer', rline(CUST_LINES.left), custName);
  };

  const onSell = () => {
    const custName = gs.activeCustomer?.name;
    const g = gmRef.current;
    const r = handle(g.runCustomerVisit.bind(g));
    if (r?.success) {
      setLastVisit(r);
      if (r.bought) {
        addLog(`Sold "${r.item.name}" for ${r.goldReceived}g — ${r.reason}`, 'sell');
        addDialogue('goblin', rline(GOBLIN_LINES.item_sold), null, 400);
        addDialogue('customer', rline(CUST_LINES.bought), custName);
      } else {
        addLog(`Customer left empty — ${r.reason}`, 'miss');
        addDialogue('goblin', rline(GOBLIN_LINES.cust_left), null, 400);
        addDialogue('customer', rline(CUST_LINES.left), custName);
      }
    }
  };

  const onEndDay = () => {
    const g = gmRef.current;
    const r = handle(g.endDay.bind(g));
    if (r?.success) {
      const s = r.summary;
      addLog(`Day ${s.day} complete. Earned ${s.goldEarned}g · Spent ${s.goldSpent}g · Net ${s.profit>=0?'+':''}${s.profit}g`, 'day');
      addDialogue('goblin', rline(GOBLIN_LINES.day_end));
    }
    setLastVisit(null);
  };

  const onUpgradePurchase = (id, cost, newLevel) => {
    const snap=gmRef.current.getShop().getState();
    const newGold=Math.max(0,snap.gold-cost);
    gmRef.current=buildGM(newGold, snap.inventory);
    addLog(`Upgraded ${UPGRADES[id].label} to Lv${newLevel} (−${cost}g)`,'day');
    forceUpd(n=>n+1);
    refresh();
  };

  const {phase,day,gold,inventory,activeAdventurer:adv,activeOffer:offer,activeCustomer:cust,adventurersLeft,customersLeft,stats} = gs;

  const phaseColor = {idle:'#9a8a62',adventurer_visit:'#d2793f',customer_visit:'#4f93c9',day_end:'#6fae44'};


  const [upgradesOpen, setUpgradesOpen] = useState(false);
  const prevGoldRef = useRef(gold);
  const [goldPulse, setGoldPulse] = useState(false);
  useEffect(() => {
    if (prevGoldRef.current !== gold) {
      setGoldPulse(true);
      const t = setTimeout(() => setGoldPulse(false), 600);
      prevGoldRef.current = gold;
      return () => clearTimeout(t);
    }
  }, [gold]);

  return (
    <div className="gs-root">
      <style>{`
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=EB+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Space+Mono:wght@400;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html,body{background:#0d0a06;}
button{cursor:pointer;font-family:'EB Garamond',Georgia,serif;background:none;border:none;}
button:disabled{opacity:.4;cursor:not-allowed;filter:grayscale(.35);}
::-webkit-scrollbar{width:6px;height:6px;}
::-webkit-scrollbar-track{background:transparent;}
::-webkit-scrollbar-thumb{background:#4a3318;border-radius:4px;}
.gs-root{position:relative;width:100%;height:100vh;height:100dvh;overflow:hidden;background:#0d0a06;color:#e8d9ae;font-family:'EB Garamond',Georgia,serif;}
.gs-stage{position:fixed;inset:0;z-index:1;}
.gs-vignette{position:fixed;inset:0;z-index:5;pointer-events:none;background:radial-gradient(ellipse 75% 70% at 50% 45%,transparent 40%,rgba(0,0,0,.45) 80%,rgba(0,0,0,.8) 100%);}
.gs-grain{position:fixed;inset:0;z-index:6;pointer-events:none;opacity:.045;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");}
.gs-hud{position:fixed;inset:0;z-index:10;pointer-events:none;}
.gs-hud > *{pointer-events:auto;}
.gs-topbar{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:12px clamp(14px,3vw,30px);background:linear-gradient(180deg,rgba(28,19,10,.92) 0%,rgba(20,15,9,.7) 75%,transparent 100%);border-bottom:1px solid rgba(74,51,24,.45);animation:gs-sign-in .65s cubic-bezier(.2,.8,.2,1) both;}
@keyframes gs-sign-in{from{transform:translateY(-14px);opacity:0;}to{transform:translateY(0);opacity:1;}}
.gs-shopname{font-family:'Cinzel',serif;font-weight:600;letter-spacing:.4px;font-size:clamp(15px,2vw,21px);color:#f0c040;text-shadow:0 0 16px rgba(240,192,64,.35),0 2px 3px rgba(0,0,0,.6);display:flex;align-items:center;gap:9px;}
.gs-shopname-icon{font-size:.82em;filter:drop-shadow(0 0 6px rgba(0,0,0,.6));}
.gs-topbar-right{display:flex;align-items:center;gap:10px;}
.gs-plaque{font-family:'Space Mono',monospace;font-size:11.5px;letter-spacing:.4px;background:rgba(19,16,9,.78);border:1px solid #4a3318;border-radius:5px;padding:6px 12px;color:#9a8a62;}
.gs-plaque-gold{color:#f0c040;font-weight:700;font-size:14px;border-color:rgba(240,192,64,.4);display:flex;align-items:center;gap:6px;transition:transform .15s;}
.gs-coin{font-size:13px;}
.gs-pulse{animation:gs-pulse .55s ease;}
@keyframes gs-pulse{0%{transform:scale(1);}35%{transform:scale(1.15);box-shadow:0 0 16px rgba(240,192,64,.55);}100%{transform:scale(1);}}
.gs-phase-ribbon{font-family:'Space Mono',monospace;font-size:10px;letter-spacing:1.4px;text-transform:uppercase;padding:6px 13px;border-radius:5px;border:1px solid;}
.gs-upgrade-launcher{position:absolute;top:66px;left:clamp(14px,3vw,30px);background:linear-gradient(180deg,#2e2010,#1c130a);border:1px solid #4a3318;border-radius:7px;color:#e8d9ae;font-family:'Cinzel',serif;font-size:11.5px;letter-spacing:.5px;padding:9px 14px;display:flex;align-items:center;gap:7px;box-shadow:0 4px 14px rgba(0,0,0,.4);transition:border-color .15s,color .15s;}
.gs-upgrade-launcher:hover{border-color:#c98e22;color:#f0c040;}
.gs-log-corner{position:absolute;top:66px;right:clamp(14px,3vw,30px);width:236px;}
.gs-logpanel{position:relative;}
.gs-log-toggle{display:flex;align-items:center;gap:7px;width:100%;background:rgba(19,16,9,.85);border:1px solid #2a2418;border-radius:7px;padding:8px 12px;font-size:11.5px;font-family:'Space Mono',monospace;color:#9a8a62;transition:border-color .15s;}
.gs-log-toggle:hover{border-color:#4a3318;}
.gs-log-icon{font-size:13px;}
.gs-log-label{font-weight:700;letter-spacing:1px;text-transform:uppercase;font-family:'Cinzel',serif;font-size:10.5px;}
.gs-log-preview{margin-left:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;text-align:left;font-size:10.5px;}
.gs-log-caret{margin-left:auto;font-size:9px;color:#5a4e34;flex-shrink:0;}
.gs-log-drop{position:absolute;top:calc(100% + 6px);left:0;right:0;z-index:30;background:rgba(16,13,8,.96);border:1px solid #3a2e14;border-radius:7px;padding:8px 10px;max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;box-shadow:0 10px 28px rgba(0,0,0,.7);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);}
.gs-log-row{font-size:11px;font-family:'Space Mono',monospace;padding-left:8px;display:flex;gap:6px;align-items:baseline;}
.gs-log-row-icon{flex-shrink:0;opacity:.7;}
.gs-modal-backdrop{position:fixed;inset:0;background:rgba(8,7,4,.66);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;z-index:50;animation:gs-fade-in .18s ease both;}
@keyframes gs-fade-in{from{opacity:0;}to{opacity:1;}}
.gs-modal-card{width:min(92vw,430px);max-height:80vh;overflow-y:auto;background:linear-gradient(180deg,rgba(30,21,11,.98),rgba(16,13,8,.98));border:1px solid #4a3318;border-radius:12px;box-shadow:0 18px 40px rgba(0,0,0,.6);padding:18px 20px 22px;animation:gs-panel-in .25s cubic-bezier(.2,.8,.2,1) both;}
.gs-modal-header{display:flex;justify-content:space-between;align-items:center;font-family:'Cinzel',serif;font-size:15px;color:#f0c040;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid #3a2e14;}
.gs-modal-close{color:#9a8a62;font-size:17px;line-height:1;padding:4px;}
.gs-modal-close:hover{color:#e8d9ae;}
.gs-stagepanel-wrap{position:absolute;left:50%;bottom:128px;transform:translateX(-50%);width:min(92vw,460px);}
.gs-stagepanel{background:linear-gradient(180deg,rgba(28,19,10,.93),rgba(15,12,7,.96));border:1px solid #4a3318;border-radius:11px;box-shadow:0 16px 38px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.04);padding:18px 20px;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:gs-panel-in .32s cubic-bezier(.2,.8,.2,1) both;}
@keyframes gs-panel-in{from{opacity:0;transform:translateY(10px) scale(.985);}to{opacity:1;transform:translateY(0) scale(1);}}
.gs-panel-idle{text-align:center;}
.gs-panel-title{font-family:'Cinzel',serif;font-size:17px;color:#f0c040;margin-bottom:6px;}
.gs-panel-sub{font-size:13px;color:#9a8a62;font-style:italic;margin-bottom:14px;line-height:1.5;}
.gs-panel-header{display:flex;justify-content:space-between;align-items:baseline;font-family:'Cinzel',serif;font-size:13px;letter-spacing:.4px;color:#9a8a62;margin-bottom:11px;text-transform:uppercase;}
.gs-badge{background:rgba(240,192,64,.1);border:1px solid rgba(240,192,64,.3);color:#f0c040;padding:2px 10px;border-radius:10px;font-family:'Space Mono',monospace;font-size:10.5px;letter-spacing:0;text-transform:none;}
.gs-visitor-card{margin-top:2px;}
.gs-visitor-name{font-family:'Cinzel',serif;font-size:17px;color:#e8d9ae;margin-bottom:1px;}
.gs-visitor-sub{font-size:12.5px;color:#9a8a62;font-style:italic;margin-bottom:10px;}
.gs-statline{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;}
.gs-stat{font-family:'Space Mono',monospace;font-size:11px;color:#9a8a62;}
.gs-chip{display:inline-flex;align-items:center;padding:2px 10px;border-radius:20px;font-family:'Space Mono',monospace;font-size:10.5px;font-weight:700;border:1px solid;}
.gs-dealtag{display:inline-flex;align-items:center;gap:4px;border-radius:20px;padding:3px 11px 3px 9px;font-family:'Space Mono',monospace;font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;border:1px solid;}
.gs-dealtag::before{content:'◆';font-size:7px;}
.gs-itemcard{position:relative;border-radius:8px;padding:11px 13px;margin:10px 0;border:1px solid;background:linear-gradient(160deg,rgba(236,223,194,.06),rgba(236,223,194,.015));}
.gs-itemcard-head{display:flex;align-items:center;gap:7px;margin-bottom:4px;}
.gs-itemcard-icon{font-size:15px;}
.gs-itemcard-name{font-weight:600;font-size:14px;font-family:'Cinzel',serif;}
.gs-itemcard-stats{font-family:'Space Mono',monospace;font-size:10.5px;color:#7fa06a;margin-bottom:3px;}
.gs-itemcard-price{font-family:'Space Mono',monospace;font-size:11.5px;color:#f0c040;}
.gs-deal-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 4px;font-family:'Space Mono',monospace;font-size:12px;}
.gs-fairvalue{color:#9a8a62;}
.gs-asking{font-weight:700;}
.gs-row{display:flex;gap:9px;margin-top:11px;}
.gs-muted{color:#9a8a62;font-style:italic;font-size:13px;text-align:center;padding:10px 0;}
.gs-warn{font-size:11.5px;color:#cc5a4e;margin-top:7px;font-style:italic;text-align:center;}
.gs-ledger{font-family:'Space Mono',monospace;font-size:12.5px;background:rgba(13,10,6,.5);border:1px solid #4a3318;border-radius:8px;padding:13px 15px;margin:12px 0 16px;display:flex;flex-direction:column;gap:6px;}
.gs-ledger-row{display:flex;justify-content:space-between;}
.gs-ledger-row span:first-child{color:#9a8a62;}
.gs-lastvisit{margin-top:13px;padding:11px 13px;border-radius:8px;background:rgba(10,12,8,.5);border:1px solid #3a2e14;}
.gs-lastvisit-status{font-family:'Space Mono',monospace;font-size:11.5px;font-weight:700;margin-bottom:4px;}
.gs-lastvisit-reason{font-size:12px;color:#9a8a62;font-style:italic;}
.gs-inspect-row{display:flex;justify-content:space-between;font-family:'Space Mono',monospace;font-size:10px;color:#7a6a48;margin-top:5px;}
.gs-inspect-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:140px;}
.gs-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:6px;border:1px solid;padding:10px 16px;font-size:14px;font-weight:600;letter-spacing:.3px;font-family:'EB Garamond',serif;transition:filter .15s,transform .08s;flex:1;}
.gs-btn:active:not(:disabled){transform:scale(.96);}
.gs-btn:hover:not(:disabled){filter:brightness(1.18);}
.gs-btn-gold{width:100%;background:linear-gradient(180deg,#3a2a10,#241a0c);border-color:#f0c040;color:#f0c040;box-shadow:0 3px 0 #160f07,inset 0 1px 0 rgba(255,255,255,.06);padding:12px;font-size:15px;font-family:'Cinzel',serif;}
.gs-btn-amber{width:100%;background:rgba(240,192,64,.08);border-color:#c98e22;color:#f0c040;}
.gs-btn-green{background:rgba(111,174,68,.1);border-color:#6fae44;color:#9bd96e;}
.gs-btn-red{background:rgba(204,90,78,.1);border-color:#cc5a4e;color:#e08a7e;}
.gs-btn-blue{width:100%;background:rgba(79,147,201,.1);border-color:#4f93c9;color:#7cc0ee;}
.gs-upgrade-note{font-size:11px;color:#9a8a62;font-style:italic;margin-bottom:12px;text-align:center;}
.gs-upgrade-list{display:flex;flex-direction:column;gap:15px;}
.gs-upgrade-row-head{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:5px;}
.gs-upgrade-label{font-size:12px;color:#b8a877;}
.gs-upgrade-buy{background:#12100a;border:1px solid;border-radius:4px;padding:2px 9px;font-size:10.5px;font-family:'Space Mono',monospace;}
.gs-upgrade-full{font-family:'Space Mono',monospace;font-size:10px;color:#9a8a62;}
.gs-upgrade-track{background:linear-gradient(180deg,#3d2b10 0%,#2a1d0a 60%,#1e1408 100%);border-radius:5px;height:34px;display:flex;align-items:center;padding-inline:7px;gap:5px;border:1px solid #4a3318;box-shadow:0 3px 0 #12100a,inset 0 1px 0 rgba(255,255,255,.05);}
.gs-upgrade-pip{width:22px;height:22px;border-radius:4px;background:#0f0c06;border:1px solid #251a08;display:flex;align-items:center;justify-content:center;font-size:13px;flex-shrink:0;}
.gs-upgrade-pip.filled{background:#1a1206;border-color:#6b5020;box-shadow:inset 0 1px 3px rgba(0,0,0,.6);}
.gs-shelf-wrap{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(96vw,780px);padding:0 0 12px;}
.gs-shelf-label{font-family:'Space Mono',monospace;font-size:10px;letter-spacing:1.6px;text-transform:uppercase;color:#9a8a62;display:flex;justify-content:space-between;padding:0 8px 6px;}
.gs-shelf-label span{color:#c98e22;}
.gs-shelf{display:grid;grid-template-columns:repeat(12,1fr);gap:5px;background:linear-gradient(180deg,#2e2010 0%,#1c130a 60%,#120c06 100%);border:1px solid #4a3318;border-radius:9px 9px 0 0;padding:9px 11px 11px;box-shadow:0 -12px 28px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.05);}
.gs-slot{aspect-ratio:1;border-radius:4px;background:#0d0b07;border:1px solid #251e0e;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:2px;min-width:0;}
.gs-slot-icon{font-size:13px;}
.gs-slot-price{font-size:7px;font-family:'Space Mono',monospace;text-align:center;line-height:1.1;overflow:hidden;width:100%;text-overflow:ellipsis;white-space:nowrap;}
.gs-slot-empty{border:1px dashed #251e0e;}
@media (max-width:680px){
  .gs-shelf{grid-template-columns:repeat(6,1fr);}
  .gs-stagepanel-wrap{bottom:172px;}
  .gs-log-corner{width:188px;}
}
@media (prefers-reduced-motion:reduce){
  .gs-topbar,.gs-stagepanel,.gs-modal-card,.gs-modal-backdrop,.gs-pulse{animation:none !important;}
}
      `}</style>

      <div className="gs-stage">
        <ShopScene gameState={gs} dialogues={dialogues} />
      </div>
      <div className="gs-vignette" />
      <div className="gs-grain" />

      <div className="gs-hud">
        <header className="gs-topbar">
          <div className="gs-shopname">
            <span className="gs-shopname-icon">🏚️</span>
            Grumble's Emporium
          </div>
          <div className="gs-topbar-right">
            <div className="gs-plaque">Day {day}</div>
            <div className={`gs-plaque gs-plaque-gold${goldPulse?' gs-pulse':''}`}>
              <span className="gs-coin">🪙</span>{gold.toLocaleString()}g
            </div>
            <div className="gs-phase-ribbon" style={{color:phaseColor[phase],borderColor:phaseColor[phase]+'66',background:phaseColor[phase]+'18'}}>
              {PHASE_LABEL[phase]}
            </div>
          </div>
        </header>

        <button className="gs-upgrade-launcher" onClick={()=>setUpgradesOpen(true)}>
          🪵 Shop Upgrades
        </button>

        <div className="gs-log-corner">
          <LogPanel entries={actLog}/>
        </div>

        {upgradesOpen && (
          <div className="gs-modal-backdrop" onClick={()=>setUpgradesOpen(false)}>
            <div className="gs-modal-card" onClick={e=>e.stopPropagation()}>
              <div className="gs-modal-header">
                <span>🪵 Shop Upgrades</span>
                <button className="gs-modal-close" onClick={()=>setUpgradesOpen(false)}>✕</button>
              </div>
              <UpgradePanel upgMgr={upgMgr} gold={gold} phase={phase} onPurchase={onUpgradePurchase}/>
            </div>
          </div>
        )}

        <div className="gs-stagepanel-wrap">
          <div key={`${phase}-${adv?.id||''}-${cust?.id||''}`} className="gs-stagepanel">

            {phase==='idle' && (
              <div className="gs-panel-idle">
                <div className="gs-panel-title">The shop is closed</div>
                <p className="gs-panel-sub">Grumble waits behind the counter, counting yesterday's coin.</p>
                <button className="gs-btn gs-btn-gold" onClick={onStartDay}>Open Shop — Day {day+1}</button>
              </div>
            )}

            {phase==='adventurer_visit' && (
              <div>
                <div className="gs-panel-header">
                  <span>⚔️ Adventurers</span>
                  <span className="gs-badge">{adventurersLeft} waiting</span>
                </div>
                {!adv && adventurersLeft>0 && <button className="gs-btn gs-btn-amber" onClick={onNextAdv}>Next Adventurer →</button>}
                {!adv && adventurersLeft===0 && (
                  <div>
                    <div className="gs-muted">All adventurers seen.</div>
                    <button className="gs-btn gs-btn-amber" style={{marginTop:10}} onClick={onNextAdv}>Continue to Customers →</button>
                  </div>
                )}
                {adv && offer && (
                  <div className="gs-visitor-card">
                    <div className="gs-visitor-name">{adv.name}</div>
                    <div className="gs-visitor-sub">{adv.archetypeLabel} · {adv.backstory}</div>
                    <ItemCard item={offer.item}/>
                    <div className="gs-deal-row">
                      <span className="gs-fairvalue">Fair value {offer.fairValue}g</span>
                      <span className="gs-asking" style={{color:DEAL_COLOR[offer.dealQuality]}}>{offer.askingPrice}g</span>
                      <DealBadge quality={offer.dealQuality}/>
                    </div>
                    <div className="gs-row">
                      <button className="gs-btn gs-btn-green" onClick={onAccept} disabled={gold<offer.askingPrice}>Buy ({offer.askingPrice}g)</button>
                      <button className="gs-btn gs-btn-red" onClick={onDecline}>Pass</button>
                    </div>
                    {gold<offer.askingPrice && <div className="gs-warn">Not enough gold!</div>}
                  </div>
                )}
              </div>
            )}

            {phase==='customer_visit' && (
              <div>
                <div className="gs-panel-header">
                  <span>🧑 Customers</span>
                  <span className="gs-badge">{customersLeft} left</span>
                </div>
                {!cust && customersLeft>0 && <button className="gs-btn gs-btn-amber" onClick={onNextCust}>Next Customer →</button>}
                {!cust && customersLeft===0 && <div className="gs-muted">All customers seen today.</div>}
                {cust && (
                  <div className="gs-visitor-card">
                    <div className="gs-visitor-name">{cust.name}</div>
                    <div className="gs-visitor-sub">{cust.archetypeLabel}</div>
                    <div className="gs-statline">
                      <span className="gs-chip" style={{
                        ...(cust.mood==='eager'||cust.mood==='generous'?{background:'rgba(111,174,68,.12)',color:'#9bd96e',borderColor:'rgba(111,174,68,.4)'}:
                            cust.mood==='suspicious'||cust.mood==='impatient'?{background:'rgba(204,90,78,.12)',color:'#e08a7e',borderColor:'rgba(204,90,78,.4)'}:
                            cust.mood==='frugal'?{background:'rgba(79,147,201,.12)',color:'#7cc0ee',borderColor:'rgba(79,147,201,.4)'}:
                            {background:'rgba(154,138,98,.1)',color:'#b8a877',borderColor:'rgba(154,138,98,.3)'})
                      }}>{cust.moodLabel}</span>
                      <span className="gs-stat">💰 {cust.budget}g</span>
                      <span className="gs-stat">⏳ {cust.patience}</span>
                    </div>
                    <p className="gs-panel-sub" style={{margin:'6px 0 10px'}}>{cust.moodDescription}</p>
                    <div className="gs-row">
                      <button className="gs-btn gs-btn-blue" onClick={onSell}>
                        {inventory.length===0 ? 'Nothing to Sell' : 'Serve Customer'}
                      </button>
                      <button className="gs-btn gs-btn-red" onClick={onDismissCust}>Pass</button>
                    </div>
                    {inventory.length===0 && <div className="gs-warn">Nothing in stock — customer will leave.</div>}
                  </div>
                )}
                {lastVisit && (
                  <div className="gs-lastvisit">
                    <div className="gs-lastvisit-status" style={{color:lastVisit.bought?'#9bd96e':'#9a8a62'}}>
                      {lastVisit.bought?`✓ Sold for ${lastVisit.goldReceived}g`:'✗ Left empty-handed'}
                    </div>
                    <div className="gs-lastvisit-reason">{lastVisit.reason}</div>
                    {lastVisit.inspected.length>0 && (
                      <div style={{marginTop:6}}>
                        {lastVisit.inspected.map((ins,i)=>(
                          <div key={i} className="gs-inspect-row">
                            <span className="gs-inspect-name">{ins.item}</span>
                            <span style={{color:`hsl(${Math.round(ins.chance*120)},60%,60%)`}}>{Math.round(ins.chance*100)}%</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {phase==='day_end' && (
              <div>
                <div className="gs-panel-title">Closing time</div>
                <div className="gs-ledger">
                  {[['Earned',`+${stats.goldEarned}g`,'#9bd96e'],['Spent',`-${stats.goldSpent}g`,'#e08a7e'],['Net',(stats.goldEarned-stats.goldSpent>=0?'+':'')+`${stats.goldEarned-stats.goldSpent}g`,stats.goldEarned-stats.goldSpent>=0?'#9bd96e':'#e08a7e'],['Sold',`${stats.itemsSold} items`,'#e8c468'],['Bought',`${stats.itemsBought} items`,'#e8c468']].map(([l,v,c])=>(
                    <div key={l} className="gs-ledger-row"><span>{l}</span><span style={{color:c,fontWeight:700}}>{v}</span></div>
                  ))}
                </div>
                <button className="gs-btn gs-btn-gold" onClick={onEndDay}>Close for the Night</button>
              </div>
            )}

          </div>
        </div>

        <div className="gs-shelf-wrap">
          <div className="gs-shelf-label">🎒 Shelf <span>{inventory.length}/12</span></div>
          <div className="gs-shelf">
            {Array.from({length:12}).map((_,i)=>{
              const item = inventory[i];
              return item ? (
                <div key={item.id} className="gs-slot" style={{borderColor:item.rarityColor+'77',boxShadow:`inset 0 0 6px ${item.rarityColor}22`}}
                  title={`${item.name}\n${formatItemStats(item)}\n${item.buyPrice}g`}>
                  <span className="gs-slot-icon">{CAT_ICON[item.category]}</span>
                  <span className="gs-slot-price" style={{color:item.rarityColor}}>{item.buyPrice}g</span>
                </div>
              ) : <div key={i} className="gs-slot gs-slot-empty"/>;
            })}
          </div>
        </div>

      </div>
    </div>
  );
}

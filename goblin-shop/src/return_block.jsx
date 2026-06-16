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
                {!adv && adventurersLeft===0 && <div className="gs-muted">No more adventurers today.</div>}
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
                    <button className="gs-btn gs-btn-blue" onClick={onSell} disabled={inventory.length===0}>Serve Customer</button>
                    {inventory.length===0 && <div className="gs-warn">Nothing in stock!</div>}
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

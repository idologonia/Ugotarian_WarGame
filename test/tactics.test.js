// Стандартні правила варгеймів (07m_tactics.js): зони контролю, перехресний вогонь, штурм,
// реактивний вогонь оборони, притиснутість, ізоляція, прогноз бою.
const L=require('./load.js')();
const {Engine,Scenario,Intel,Combat,CONFIG,TERRAIN_ID,Tactics,Logistics,Politics}=L;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m);}else console.log('ok  ',m);};
const K=CONFIG.tactics;
function blank(seed=1999){
  const s=Engine.newGame(seed);s.campaign.disabled=true;const g=Engine.grid(s);
  for(let i=0;i<g.size;i++){s.map.terrain[i]=TERRAIN_ID.plain;s.map.river[i]=0;s.map.bridge[i]=0;s.map.road[i]=0;s.map.roadDirs[i]=0;s.map.control[i]=0;s.map.settlement[i]=-1;}
  s.units=[];s.intel=[{},{},{}];s.facilities=[];
  return {s,g};
}
const mk=(s,type,f,idx,o={})=>{const u=Scenario.createUnit(s,type,f,idx,1);Object.assign(u,o);s.units.push(u);return u;};

{ // 1. зона контролю: дорожче для піхоти, не для розвідки й не для відступу; прев’ю = виконання
  const {s,g}=blank();
  const a=mk(s,'inf_squad',0,g.idx(20,20)), r=mk(s,'recon',0,g.idx(20,20));
  mk(s,'inf_squad',1,g.idx(23,20)); Intel.update(s);
  const to=g.idx(22,20), zoc=Tactics.zocHexes(s,0);
  ok(zoc.size===6&&zoc.has(to),'ZOC: six hexes around a visible enemy');
  const p=Engine.previewMove(s,a.id,to), q=Engine.previewMove(s,r.id,to), w=Engine.previewMove(s,a.id,to,'retreat');
  ok(Math.abs(p.total-q.total-Engine.mpMax(a)*K.zoc.extraShare)<1e-9,'infantry pays the ZOC surcharge, recon does not: '+p.total+' / '+q.total);
  ok(w.total===q.total,'retreat order pays no surcharge');
  ok(p.risks.some(x=>/Зона контролю/.test(x)),'preview warns about ZOC');
  const reach=Engine.reachable(s,a); ok(Math.abs(reach.now.get(to)-p.total)<1e-9,'reachable() agrees with the route cost');
  const mp=a.mp; Engine.issueMoveOrder(s,a.id,to); ok(a.idx===to&&Math.abs(mp-a.mp-p.total)<1e-9,'executed cost equals the preview');
  s.units=s.units.filter(u=>u.faction===0); mk(s,'medevac',1,g.idx(30,20)); mk(s,'inf_squad',0,g.idx(28,20)); Intel.update(s);
  ok(Tactics.zocHexes(s,0).size===0,'medics exert no ZOC');
}
{ // 2. перехресний вогонь
  const run=flank=>{const {s,g}=blank();
    const d=mk(s,'inf_platoon',1,g.idx(20,20),{stance:'defend',fort:2});
    const dir=[0,1,2,3,4,5].map(k=>g.neighbor(d.idx,k));
    const a=mk(s,'inf_platoon',0,dir[0]); const b=mk(s,'inf_squad',0,flank==='opposite'?dir[3]:flank==='side'?dir[1]:g.idx(50,40));
    Intel.update(s); const f=Tactics.flanker(s,a,d.idx,'soft'); const r=Combat.attack(s,a.id,{unitId:d.id}); return {f,b,loss:r.report.result.lossD,r};};
  const none=run('none'),side=run('side'),opp=run('opposite');
  ok(!none.f&&!side.f,'no crossfire from the same side'); ok(opp.f===opp.b,'crossfire from the opposite side');
  ok(opp.loss>none.loss,`crossfire hurts more: ${none.loss} -> ${opp.loss}`);
  ok(opp.r.report.steps.some(x=>x.lines.some(l=>/Перехресний вогонь/.test(l))),'the report explains the bonus');
}
{ // 2а. медики поруч із ціллю флангу не тримають
  const {s,g}=blank(); const d=mk(s,'inf_squad',1,g.idx(20,20)); const a=mk(s,'inf_platoon',0,g.neighbor(d.idx,0)); mk(s,'medevac',0,g.neighbor(d.idx,3)); Intel.update(s);
  ok(!Tactics.flanker(s,a,d.idx,'soft'),'medics give no crossfire');
}
{ // 3. штурм: вибиває оборону й займає гекс
  const {s,g}=blank(); const t=g.idx(20,20);
  const d=mk(s,'inf_squad',1,t,{morale:55}); const a=mk(s,'inf_platoon',0,g.neighbor(t,0)); Intel.update(s);
  const pv=Combat.previewAssault(s,a.id,{unitId:d.id}); ok(pv.ok&&pv.assault&&pv.intensity==='high','assault preview');
  const r=Combat.assault(s,a.id,{unitId:d.id});
  ok(r.ok&&r.report.result.advanced===true&&a.idx===t,'attacker occupies the hex after a won assault');
  ok(d.idx!==t||!s.units.includes(d),'defender gave ground'); ok(a.mp===0&&a.attackedTurn===s.time.turn,'assault takes the rest of the hour');
  ok(s.log.some(e=>/^ШТУРМ/.test(e.text)),'assault is logged');
}
{ // 4. обмеження штурму
  const {s,g}=blank(); const t=g.idx(20,20);
  const d=mk(s,'inf_squad',1,t); const far=mk(s,'inf_platoon',0,g.idx(22,20)); const mo=mk(s,'mortar',0,g.neighbor(t,0));
  const pin=mk(s,'inf_platoon',0,g.neighbor(t,1),{suppression:K.pinned.at}); const low=mk(s,'inf_platoon',0,g.neighbor(t,2),{morale:K.assault.minMorale-1});
  Intel.update(s);
  for(const [u,why,n] of [[far,/сусідньому/,'not adjacent'],[mo,/піхота/,'mortar'],[pin,/притиснутий/,'pinned'],[low,/мораль/,'low morale']]){const r=Combat.previewAssault(s,u.id,{unitId:d.id});ok(!r.ok&&why.test(r.reason),'assault refused: '+n);}
  const far2=mk(s,'inf_platoon',0,g.neighbor(t,3)); mk(s,'inf_platoon',1,t); Intel.update(s);
  Combat.assault(s,far2.id,{unitId:d.id}); ok(far2.idx!==t,'no advance while another enemy unit holds the hex');
}
{ // 5. реактивний вогонь: раз на годину, не витрачає атаки, не порушує перемир’я, береже набої
  const go=(prep)=>{const {s,g}=blank(); const w=mk(s,'inf_platoon',1,g.idx(20,20),{stance:'defend',fort:1}); const m=mk(s,'inf_platoon',0,g.idx(24,20));
    if(prep)prep(s,w); Intel.update(s); m.order=null; Engine.issueMoveOrder(s,m.id,g.idx(21,20)); if(m.order)Engine.issueMoveOrder(s,m.id,g.idx(21,20));
    return {s,w,m,n:s.log.filter(e=>/^РЕАКТИВНИЙ/.test(e.text)).length};};
  const x=go(); ok(x.n===1,'defender fires once at a manoeuvring enemy: '+x.n);
  ok(x.w.reactTurn===x.s.time.turn&&x.w.attackedTurn!==x.s.time.turn&&x.w.stance==='defend','own attack and stance are kept');
  ok(go((s,w)=>{w.stance='none';}).n===0,'no reaction without the defend order');
  ok(go((s,w)=>{for(const k in w.ammo)w.ammo[k]=Math.floor(w.ammo[k]*0.1);}).n===0,'low ammo is saved');
  const p=go((s)=>{s.diplomacy.rel['0-1'].agreements.push({type:'ceasefire',from:0,to:1,terms:{},since:1,until:99});});
  ok(p.n===0&&p.s.diplomacy.rel['0-1'].agreements.length===1,'ceasefire is respected');
}
{ // 6. притиснутий: половина ОР на початку фази
  const {s,g}=blank(); const a=mk(s,'inf_squad',0,g.idx(20,20),{suppression:K.pinned.at}), b=mk(s,'inf_squad',0,g.idx(22,20));
  Engine.startFactionPhase(s); ok(a.mp===Engine.mpMax(a)/2&&b.mp===Engine.mpMax(b),'pinned unit starts with half MP');
}
{ // 7. ізоляція: вогонь слабшає, мораль не росте; постачання й видача вантажу скидають лічильник
  const {s,g}=blank(); const a=mk(s,'inf_squad',0,g.idx(20,20),{morale:50}); const f0=Combat.computeFire(s,a,1,'normal').soft;
  for(let i=0;i<7;i++){a.inSupply=false;Tactics.hour(s);} ok(!Tactics.isolationStage(a),'first hours run on carried supplies');
  Tactics.hour(s); ok(Math.abs(Combat.computeFire(s,a,1,'normal').soft/f0-K.isolation[0].fire)<1e-9,'isolated unit fires weaker');
  const m=a.morale; Engine.endOfHour(s); ok(a.morale<=m,'no morale recovery while isolated');
  for(let i=0;i<9;i++){a.inSupply=false;Tactics.hour(s);} ok(a.morale<m,'long isolation wears morale down');
  const v=mk(s,'veh_kamaz',0,a.idx); for(const k in a.ammo)a.ammo[k]=1; for(const k in a.ammo)v.cargo.ammo[k]=5000;
  const r=Logistics.issueFromCargo(s,v.id); ok(r.ok&&a.isolated===0,'supplies issued from a truck end the isolation: '+(r.reason||''));
}
{ // 8. прогноз збігається з боєм і не видає прихованого
  const {s,g}=blank(); const d=mk(s,'inf_platoon',1,g.idx(21,20)), a=mk(s,'inf_platoon',0,g.idx(20,20)); d.morale=60;d.experience=1; Intel.update(s);
  const pv=Combat.previewAttack(s,a.id,{unitId:d.id}); const before=JSON.stringify(s.units); const fc=Tactics.forecast(s,pv);
  ok(JSON.stringify(s.units)===before,'forecast changes nothing');
  const r=Combat.attack(s,a.id,{unitId:d.id}).report.result;
  ok(r.lossD>=fc.enemy.cas[0]&&r.lossD<=fc.enemy.cas[1]&&r.lossA>=fc.own.cas[0]&&r.lossA<=fc.own.cas[1],`forecast ${JSON.stringify([fc.enemy.cas,fc.own.cas])} covers ${r.lossD}/${r.lossA}`);
  const k=blank(); const e=mk(k.s,'inf_platoon',1,k.g.idx(23,20)), o=mk(k.s,'inf_platoon',0,k.g.idx(20,20)); Intel.update(k.s);
  const p2=Combat.previewAttack(k.s,o.id,{unitId:e.id}); const f1=JSON.stringify(Tactics.forecast(k.s,p2)); e.personnel.fit=3; e.morale=5; e.ammo={}; e.suppression=90;
  ok(Tactics.forecast(k.s,p2).rough&&JSON.stringify(Tactics.forecast(k.s,p2))===f1,'hidden enemy state does not leak into the forecast');
}
console.log(fails?`${fails} FAILED`:'ALL OK');process.exit(fails?1:0);

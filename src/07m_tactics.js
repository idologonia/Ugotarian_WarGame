// ============================================================================
// МОДУЛЬ: ТАКТИКА — СТАНДАРТНІ ПРАВИЛА ВАРГЕЙМІВ
// Зони контролю (ZOC), фланговий і перехресний вогонь, реактивний вогонь оборони,
// притиснутість, ізоляція від постачання, прогноз бою. Самі розрахунки вогню й втрат —
// у 07_combat.js, рух — у 05_engine.js; числа — CONFIG.tactics.
//
// Логістика — основа: підрозділ, відрізаний від складів, з часом стріляє гірше, не
// відновлює мораль, а далі й втрачає її. Лічильник скидає зона постачання, поповнення на
// складі або видача запасів із вантажу (вантажівка, група підносу).
// ============================================================================
const Tactics = (() => {
  const T = () => CONFIG.tactics;
  const allied = (state, a, b) => a === b || (state.diplomacy && Politics.allied(state, a, b));
  const atPeace = (state, a, b, idx) => allied(state, a, b) || Politics.attackCheck(state, a, b, idx).length > 0;

  // ---------------------------------------------------------- зони контролю
  // Бойовий підрозділ контролює сусідні гекси. Спираємось лише на тип і позицію — те, що
  // видно ззовні, щоб у мережевій грі прогноз маршруту збігався з розрахунком сервера.
  function exertsZoc(u) {
    if (u.embarked != null || u.personnel.fit <= 0 || T().zoc.noZoc.includes(u.type)) return false;
    return !CONFIG.unitTypes[u.type].vehicle || Combat.armorOf(u) === 'armored' || !!u.mount;
  }
  // Гекси під контролем ВІДОМОГО (видимого) противника
  function zocHexes(state, faction) {
    const g = Engine.grid(state), out = new Set();
    for (const id of Intel.visibleIds(state, faction)) {
      const e = Engine.unitById(state, id);
      if (!e || e.faction === faction || !exertsZoc(e) || atPeace(state, faction, e.faction, e.idx)) continue;
      for (let d = 0; d < 6; d++) { const n = g.neighbor(e.idx, d); if (n >= 0) out.add(n); }
    }
    return out;
  }
  // Для руху конкретного підрозділу: розвідка просочується, відступ не гальмується
  function zocFor(state, u, kind) {
    return T().zoc.exempt.includes(u.type) || kind === 'retreat' ? null : zocHexes(state, u.faction);
  }
  // Вартість кроку з надбавкою; не більша за повну годину — один гекс пройти можна завжди
  function withZoc(cost, zoc, to, mpMax) {
    return zoc && zoc.has(to) && isFinite(cost) ? Math.min(Math.max(cost, mpMax), cost + mpMax * T().zoc.extraShare) : cost;
  }

  // ------------------------------------------------ фланг, перехресний вогонь
  function bearing(g, from, to) { const a = g.center(from), b = g.center(to); return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; }
  // Свій (або союзний) підрозділ, що тримає ціль під прямим вогнем з іншого боку
  function flanker(state, a, targetIdx, armor) {
    const cfg = T().flank, g = Engine.grid(state);
    if (a.idx === targetIdx) return null;
    const base = bearing(g, targetIdx, a.idx);
    let best = null;
    for (const u of state.units) {
      if (u === a || u.stub || !allied(state, a.faction, u.faction) || u.embarked != null || !Engine.canAct(u) || !exertsZoc(u)) continue;   // медики, обози й розрахунки арт. фланг не тримають
      const d = g.dist(u.idx, targetIdx);
      if (d < 1 || d > cfg.maxDist) continue;
      let ang = Math.abs(bearing(g, targetIdx, u.idx) - base);
      if (ang > 180) ang = 360 - ang;
      if (ang < cfg.minAngle - 1e-6) continue;
      if (isPinned(u) || !Combat.weaponsInRange(u, d, false, { state, targetArmor: armor }).length) continue;
      if (d > 1 && !Intel.lineOfSight(state, u.idx, targetIdx, Engine.terrainKey(state, u.idx) === 'mountains').ok) continue;
      if (!best || u.id < best.id) best = u;
    }
    return best;
  }

  // ------------------------------------------------- притиснутість, ізоляція
  function isPinned(u) { return (u.suppression || 0) >= T().pinned.at; }
  function isolationStage(u) {
    const h = u.isolated || 0;
    let s = null;
    for (const x of T().isolation) if (h >= x.hours) s = x;
    return s;
  }
  function supplyFireMult(u) { const s = isolationStage(u); return s ? s.fire : 1; }
  function resetIsolation(u) { u.isolated = 0; }
  // Наприкінці години, після автопостачання (u.inSupply щойно оновлено)
  function hour(state) {
    for (const u of state.units) {
      if (u.embarked != null) continue;
      if (u.inSupply) {
        if (isolationStage(u)) Engine.log(state, `${u.name}: постачання відновлено.`, 'supply', u.faction, [u.faction], { at: u.idx, uid: u.id });
        u.isolated = 0;
        continue;
      }
      const was = isolationStage(u);
      u.isolated = (u.isolated || 0) + 1;
      const s = isolationStage(u);
      if (!s) continue;
      if (s.morale) u.morale = Math.max(0, u.morale - s.morale);
      if (s !== was) Engine.log(state, `БЕЗ ПОСТАЧАННЯ: ${u.name} — ${u.isolated} год поза зоною постачання: вогонь ×${Engine.fmt(s.fire)}, мораль не відновлюється${s.morale ? ` і падає на ${s.morale} за годину` : ''}. Підвезіть запаси або відкрийте дорогу до складу.`, 'warn', u.faction, [u.faction], { at: u.idx, uid: u.id });
    }
  }

  // ------------------------------------------------ реактивний вогонь оборони
  // Підрозділ у наказі «Оборона» раз на годину обстрілює ворога, що маневрує поруч.
  // Своєї атаки не витрачає; береже набої, коли їх мало; угод не порушує.
  function reactors(state, mover, ahead) {
    const R = T().reaction, g = Engine.grid(state), out = [];
    const armor = Combat.armorOf(mover);
    for (const w of state.units) {
      if (w.faction === mover.faction || w.stance !== 'defend' || w.embarked != null || !Engine.canAct(w)) continue;
      if (w.reactTurn === state.time.turn || w.attackedTurn === state.time.turn || isPinned(w)) continue;
      const d = g.dist(w.idx, mover.idx);
      if (d > R.maxDist || !ahead.every(i => g.dist(i, w.idx) >= d)) continue;   // чекає найближчої точки маршруту
      if (Logistics.supplyLevel(w) < R.minAmmo || atPeace(state, w.faction, mover.faction, mover.idx)) continue;
      if (!Combat.weaponsInRange(w, d, false, { state, targetArmor: armor }).length) continue;
      if (d > 1 && !Intel.lineOfSight(state, w.idx, mover.idx, Engine.terrainKey(state, w.idx) === 'mountains').ok) continue;
      out.push(w);
    }
    return out.sort((a, b) => g.dist(a.idx, mover.idx) - g.dist(b.idx, mover.idx) || a.id - b.id);
  }
  // Повертає тих, хто стріляв; stop — рух зірвано
  function reactionFire(state, mover, ahead) {
    const list = reactors(state, mover, ahead), fired = [];
    if (!list.length) return { fired, stop: false };
    const at = mover.idx;
    for (const w of list) {
      if (!state.units.includes(mover) || mover.personnel.fit <= 0 || mover.idx !== at) break;
      Intel.update(state);
      if (!Intel.isVisible(state, w.faction, mover.id)) continue;
      const r = Combat.attack(state, w.id, { unitId: mover.id }, 'normal', { anyPhase: true, reaction: true });
      if (r.ok) fired.push(w);
    }
    const alive = state.units.includes(mover);
    return { fired, stop: fired.length > 0 && (!alive || mover.idx !== at || isPinned(mover) || !Engine.canAct(mover)) };
  }

  // ----------------------------------------------------------------- штурм
  // Чому підрозділ не може штурмувати (null — може). target — підрозділ противника.
  function assaultReason(state, u, target) {
    const A = T().assault, g = Engine.grid(state);
    if (!u || !canAssaultType(u)) return 'Штурмувати може лише піхота або броньована техніка.';
    if (u.embarked != null) return 'Спершу висадіть підрозділ.';
    if (isPinned(u)) return `Підрозділ притиснутий вогнем (придушення ${Math.round(u.suppression)}) — штурм неможливий.`;
    if (u.morale < A.minMorale) return `Для штурму потрібна мораль щонайменше ${A.minMorale} (зараз ${u.morale}).`;
    if (u.personnel.fit < A.minFit && !u.vehicle) return `Для штурму потрібно щонайменше ${A.minFit} боєздатних.`;
    if (!target) return null;
    if (g.dist(u.idx, target.idx) !== 1) return 'Штурм можливий лише проти противника в сусідньому гексі.';
    if (!isFinite(Engine.stepCost(state, Engine.moveClass(u), u.idx, g.dirTo(u.idx, target.idx), target.idx))) return 'Гекс противника непрохідний для цього підрозділу (річка чи місцевість).';
    return null;
  }
  function canAssaultType(u) { return T().assault.types.includes(u.type); }

  // ----------------------------------------------------------- прогноз бою
  // Очікувані втрати обох сторін ДО наказу. Лише за розвідданими фракції: тип і чисельність
  // противника — з його позначки, озброєння — штатне для типу. Невідоме — припущення (rough).
  function forecast(state, pv) {
    if (!pv || !pv.ok || pv.path || pv.targetUnit == null) return null;
    const a = Engine.unitById(state, pv.unitId), real = Engine.unitById(state, pv.targetUnit);
    if (!a || !real) return null;
    const rec = Intel.ensure(state)[a.faction][real.id] || {};
    const C = CONFIG.combat, band = C.combatRoll.enabled ? C.combatRoll.band : 0;
    const vehicle = Combat.armorOf(real) !== 'soft';
    const type = rec.type || (vehicle ? (Combat.armorOf(real) === 'armored' ? 'veh_mtlb' : 'veh_uaz') : 'inf_squad');
    const fit = rec.fit != null ? rec.fit : CONFIG.unitTypes[type].personnel;
    const weapons = Scenario.weaponsFor(type, real.faction);
    // умовний противник: те, що відомо, решта — середня
    const d = { id: real.id, type, faction: real.faction, idx: real.idx, stance: real.stance === 'defend' ? 'defend' : 'none', fort: real.fort || 0,
      personnel: { assigned: CONFIG.unitTypes[type].personnel, fit }, weapons, ammo: Scenario.ammoFor(weapons),
      morale: 60, experience: 1, suppression: 0, dispersal: 0, embarked: null, carrying: [], deployed: true, mount: real.mount || null };
    const mods = Combat.fireMods(state, a, d, pv);
    const rng = (x, cap) => [Math.min(cap, Math.floor(x * (1 - band))), Math.min(cap, Math.ceil(x * (1 + band) - 1e-9))];
    const losses = (fire, t, cover, share = 1) => {
      const armor = Combat.armorOf(t);
      let cas = fire.soft * share * C.casualtyK * (1 - cover) * C.exposure[armor], cond = 0;
      if (armor !== 'soft') { cond = fire.at * share * C.vehicleDamageAT * (1 - cover) + fire.soft * share * C.vehicleDamageSmall[armor]; cas += cond / 100 * t.personnel.assigned * 0.5; }
      return { cas: rng(cas, Math.max(0, t.personnel.fit)), cond: rng(cond, 100), raw: cas / Math.max(1, t.personnel.fit) + cond / 100 };
    };
    const fA = Combat.groupFire(state, a, pv.dist, pv.intensity, { indirect: pv.indirect, targetArmor: Combat.armorOf(d), mult: mods.a * (pv.indirect ? pv.freshness : 1) });
    let share = 1;
    if (pv.indirect) { const dn = C.indirectDensity; share = Math.min(dn.max, Math.max(dn.min, Math.sqrt(fit / dn.base))); }
    const enemy = losses(fA, d, Combat.coverOf(state, d, { indirect: pv.indirect, flanked: mods.flanked }), share);
    let own = null;
    if (!pv.indirect) {
      const body = a.embarked != null ? (Engine.unitById(state, a.embarked) || a) : a;
      const can = Combat.weaponsInRange(d, pv.dist, false, { state, targetArmor: Combat.armorOf(body) }).length > 0;
      const fD = can ? Combat.groupFire(state, d, pv.dist, 'normal', { targetArmor: Combat.armorOf(body), mult: mods.d }) : { soft: 0, at: 0 };
      own = losses(fD, body, Combat.coverOf(state, body, { advancing: body === a && !(a.stance === 'defend' && a.fort > 0) }));
    }
    const ratio = own ? enemy.raw / Math.max(0.01, own.raw) : null;
    const verdict = ratio == null ? null : ratio >= 1.5 ? 'good' : ratio >= 0.8 ? 'even' : 'bad';
    return { enemy, own, ratio, verdict, rough: rec.type == null || rec.fit == null, mods: mods.list };
  }

  return { exertsZoc, zocHexes, zocFor, withZoc, flanker, isPinned, isolationStage, supplyFireMult, resetIsolation, hour, reactionFire, assaultReason, canAssaultType, forecast };
})();

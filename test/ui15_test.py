# Командна панель, гарячі клавіші, прогноз, штурм; телефонна ширина без горизонтального прокручування
from playwright.sync_api import sync_playwright
from ui_common import GAME, out
errs = []
SETUP = '''()=>{const s=window.__state,g=Engine.grid(s);const a=s.units.find(u=>u.faction===0&&u.type==='inf_platoon');const d=s.units.find(u=>u.faction===1&&u.type==='inf_squad');
  for(let k=0;k<6;k++){const n=g.neighbor(a.idx,k);if(n>=0&&!Engine.unitsAt(s,n).length&&Engine.hexPassable(s,'foot',n)){d.idx=n;d.morale=52;break;}}
  Intel.update(s);UI.renderAll();return {a:a.id,d:d.id,at:d.idx};}'''
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1440, 'height': 900})
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    pg.goto(GAME); pg.wait_for_timeout(700); pg.click('#btnBeginPhase')
    assert pg.locator('#cmdbar').is_hidden()
    idle = pg.locator('.urow.idle').count(); assert idle > 5
    pg.keyboard.press('Tab'); first = pg.inner_text('#cmdbar b')
    pg.keyboard.press('Tab'); assert pg.inner_text('#cmdbar b') != first
    pg.screenshot(path=out('t1_cmdbar.png'))
    pg.keyboard.press('n'); assert pg.locator('.urow.idle').count() == idle - 1, 'чекати прибирає зі списку'
    pg.click('[data-act=onlyIdle]'); assert pg.locator('.urow').count() == idle - 1
    pg.click('[data-act=onlyIdle]')
    pg.keyboard.press('4'); assert 'Оборона' in pg.inner_text('.urow.sel')
    ids = pg.evaluate(SETUP); pg.evaluate('id=>UI.__test.select(id)', ids['a'])
    # фізична клавіша працює в українській розкладці
    pg.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'я',code:'KeyZ'}))")
    assert pg.get_attribute('#tglZones', 'aria-pressed') == 'false'; pg.click('#tglZones')
    pg.keyboard.press('1'); pg.screenshot(path=out('t2_zoc.png')); pg.keyboard.press('Escape')
    pg.keyboard.press('3'); pg.wait_for_timeout(150)
    assert 'Втрати ворога' in pg.inner_text('#cmdbar'); pg.screenshot(path=out('t3_assault.png'))
    pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
    r = pg.evaluate('i=>({adv:__state.lastCombat.result.advanced,at:Engine.unitById(__state,i.a).idx===i.at})', ids); print('assault', r); assert r['adv'] == r['at']
    pg.screenshot(path=out('t4_report.png'))
    pg.keyboard.press('h'); assert 'Реактивний вогонь' in pg.inner_text('.modal'); pg.screenshot(path=out('t5_help.png')); pg.keyboard.press('Escape')
    pg.keyboard.press('Control+Enter'); pg.wait_for_timeout(200); assert pg.evaluate('Engine.phaseFaction(__state)') == 1
    m = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
    m.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    m.goto(GAME); m.wait_for_timeout(700); m.click('#btnBeginPhase'); m.click('.urow >> nth=0'); m.evaluate('scrollTo(0,0)'); m.wait_for_timeout(200)
    assert m.evaluate('document.documentElement.scrollWidth<=innerWidth'); m.screenshot(path=out('t6_phone.png'))
    b.close()
print('ERRORS', errs)

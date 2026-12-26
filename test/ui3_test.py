from playwright.sync_api import sync_playwright
from ui_common import GAME, OUT, out
path=GAME
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900})
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'ERR_TUNNEL' not in m.text else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR '+str(e)))
    pg.goto(path); pg.wait_for_timeout(800); pg.click('#btnBeginPhase'); pg.wait_for_timeout(200)
    ids=pg.evaluate('''()=>{const s=window.__state;const k=s.units.find(u=>u.type==='veh_kamaz'&&u.faction===0);const pl=s.units.find(u=>u.type==='inf_platoon'&&u.faction===0);pl.idx=k.idx;UI.renderAll();return {k:k.id,pl:pl.id}}''')
    pg.click(f'[data-unit="{ids["pl"]}"]'); pg.wait_for_timeout(200)
    pg.screenshot(path=out('u1_board.png'))
    pg.click(f'[data-act=board][data-vid="{ids["k"]}"]'); pg.wait_for_timeout(200)
    print('embarked', pg.evaluate(f'()=>Engine.unitById(window.__state,{ids["pl"]}).embarked'))
    pg.click(f'[data-unit="{ids["k"]}"]'); pg.wait_for_timeout(200)
    pg.click('[data-act=move]')
    box=pg.locator('#map').bounding_box()
    pg.mouse.click(box['x']+box['width']/2-260, box['y']+box['height']/2+30); pg.wait_for_timeout(200)
    pg.screenshot(path=out('u2_route.png'))
    pg.click('[data-act=confirm]'); pg.wait_for_timeout(300)
    pg.screenshot(path=out('u3_moved.png'))
    print('pos', pg.evaluate(f'()=>{{const s=window.__state;const k=Engine.unitById(s,{ids["k"]}),p=Engine.unitById(s,{ids["pl"]});return [k.idx,p.idx,k.vehicle.fuel]}}'))
    pg.click('[data-act=unloadAll]'); pg.wait_for_timeout(200)
    pg.click(f'[data-unit="{ids["pl"]}"]'); pg.wait_for_timeout(200)
    print('split disabled?', pg.locator('[data-act=split]').is_disabled())
    # next hour then split
    # черговість фаз щогодини змінюється, тож крутимо, доки знову не ходитиме СВ у новій годині
    for i in range(8):
        pg.click('#btnEndPhase'); pg.click('#btnBeginPhase')
        if pg.evaluate('()=>__state.time.turn>1&&Engine.phaseFaction(__state)===0'): break
    pg.click(f'[data-unit="{ids["pl"]}"]'); pg.wait_for_timeout(200)
    pg.click('[data-act=split]'); pg.wait_for_timeout(200)
    pg.screenshot(path=out('u4_split.png'))
    print('units', pg.evaluate('()=>window.__state.units.filter(u=>u.faction===0).length'))
    b.close()
print('ERRORS', errs)

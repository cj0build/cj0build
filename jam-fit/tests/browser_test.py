"""UI regression checks. --inline renders local source without navigation.
Inline mode simulates storage; real persistence/service-worker tests run in normal mode.
"""
from pathlib import Path
import argparse, json, shutil, subprocess, time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--inline',action='store_true');args=parser.parse_args()
shots=ROOT/'output/screenshots';shots.mkdir(parents=True,exist_ok=True)
results=[]
def record(name):results.append(name);print('PASS',name)
server=None
with sync_playwright() as p:
    exe=next((shutil.which(x) for x in ['chromium','google-chrome','chromium-browser'] if shutil.which(x)),None)
    browser=p.chromium.launch(executable_path=exe,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':1100},reduced_motion='reduce')
    page=context.new_page();errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    if args.inline:
        html=(ROOT/'public/index.html').read_text()
        import re
        html=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',html)
        html=re.sub(r'<link[^>]*>','',html)
        html=re.sub(r'<script[^>]*>.*?</script>','',html)
        page.set_content(html)
        page.add_style_tag(content=(ROOT/'public/style.css').read_text())
        parts=[]
        for file in ['data.mjs','core.mjs','motion.mjs','app.mjs']:
            src=(ROOT/'public'/file).read_text()
            src=re.sub(r'^import .*?;\n','',src,flags=re.M).replace('export ','')
            if file=='app.mjs':src='const esc=escapeHTML;\n'+src
            parts.append(src)
        fake="const localStorage={getItem:k=>window.__store[k]??null,setItem:(k,v)=>{if(window.__denyStorage)throw new Error('Storage denied');window.__store[k]=String(v)},removeItem:k=>{delete window.__store[k]}};"
        page.evaluate('window.__store={}')
        page.evaluate('()=>{'+fake+'\n'+'\n'.join(parts)+'}')
    else:
        server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        time.sleep(1);page.goto('http://localhost:4173')
    page.locator('.hero').wait_for()
    assert page.locator('.metric strong').first.inner_text()=='0'
    record('fresh user has zero invented workouts')
    page.screenshot(path=str(shots/'desktop.png'),full_page=True)
    for width in (390,320):
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(shots/'mobile.png'),full_page=True)
    record('desktop and 320px/390px mobile layouts fit')
    page.locator('[data-action="start"]').click();page.locator('#modal input[type=checkbox]').check();page.locator('#modal button[type=submit]').click()
    assert page.locator('[data-action="set"]').is_visible()
    page.locator('[data-action="set"]').click();assert page.locator('[data-action="set"]').is_disabled()
    record('set logging starts rest and prevents duplicate rapid logging')
    for i in range(9):
        page.locator('[data-action="restend"]').click();page.locator('[data-action="set"]').click()
    page.locator('[data-action="finish"]').click();page.locator('#minutes').fill('25');page.locator('#modal button[type=submit]').click()
    assert page.locator('.badge-card.earned').count()==1
    assert '100 XP' in page.locator('.level').inner_text()
    record('ten sets finish one workout and unlock first badge')
    page.locator('[data-route="food"]').click();page.locator('[data-food="sardines"]').click();page.locator('#portion').fill('150 g');page.locator('#modal button[type=submit]').click()
    assert '150 g' in page.locator('.meal-row').inner_text()
    page.locator('[data-action="custom-food"]').click();page.locator('#meal-name').fill('<img src=x onerror=alert(1)>');page.locator('#portion').fill('1 serving');page.locator('#modal button[type=submit]').click()
    assert page.locator('.meal-row img').count()==0
    record('meal logging and user-text escaping work')
    page.locator('#food-search').fill('sardines');assert page.locator('.food-item').count()==1
    page.locator('[data-action="settings"]').click();page.locator('[data-action="import"]').click();page.locator('#modal textarea').fill('{}');page.locator('#modal input[type=checkbox]').check();page.locator('#modal button[type=submit]').click()
    assert page.locator('#import-error').inner_text();page.locator('[data-action="close"]').click()
    page.locator('[data-action="export"]').click();backup=page.locator('#backup-text').input_value();data=json.loads(backup);assert len(data['workouts'])==1 and len(data['meals'])==2
    page.locator('[data-action="close"]').click()
    record('invalid restore preserves logs; backup includes completed records')
    page.locator('[data-route="today"]').click();page.locator('[data-action="lang"]').click()
    assert page.locator('html').get_attribute('dir')=='rtl'
    for width in (390,320):
        page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(shots/'mobile-arabic.png'),full_page=True)
    record('Arabic/RTL translation and narrow layout work')
    page.locator('[data-route="train"]').click();page.locator('[data-exercise="squat"]').click();page.screenshot(path=str(shots/'exercise.png'),full_page=True)
    if not args.inline:
        page.locator('[data-action="gif"]').click();page.wait_for_function('document.querySelector(".demo img").naturalWidth>0')
        page.reload();page.locator('.main').wait_for()
        assert page.evaluate('JSON.parse(localStorage.getItem("jamfit.v1")).workouts.length')==1
        record('real browser reload preserves progress; GIF assets load')
        page.evaluate('navigator.serviceWorker.ready')
        page.reload();page.wait_for_function('!!navigator.serviceWorker.controller')
        context.set_offline(True);page.reload();page.locator('.main').wait_for();assert page.evaluate('JSON.parse(localStorage.getItem("jamfit.v1")).meals.length')==2
        record('service-worker offline reload retains app and logs')
    if args.inline:
        page.locator('[data-route="food"]').click()
        page.evaluate('window.__denyStorage=true')
        page.locator('[data-food="sardines"]').click();page.locator('#portion').fill('1 bowl');page.locator('#modal button[type=submit]').click()
        assert page.locator('[data-storage-warning]').is_visible()
        assert 'Storage' in page.locator('#toast').inner_text() or 'التخزين' in page.locator('#toast').inner_text()
        record('storage write failures stay visible and are not reported as saved')
    assert not errors, errors
    record('no JavaScript runtime errors')
    report={'mode':'inline-render / simulated storage' if args.inline else 'HTTP browser / real storage and offline','passed':results,'errors':errors}
    (ROOT/'output/browser-tests.json').write_text(json.dumps(report,indent=2))
    browser.close()
if server:server.terminate()

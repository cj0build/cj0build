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
def wait_checked(page, expression, timeout=10):
    """Poll through CDP evaluation without page-side eval; preserve strict CSP."""
    deadline=time.monotonic()+timeout
    while not page.evaluate(expression):
        if time.monotonic()>=deadline:raise AssertionError("Browser condition timed out: "+expression)
        page.wait_for_timeout(50)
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
        page.add_style_tag(content=(ROOT/'public/style.css').read_text()+'\n'+(ROOT/'public/studio.css').read_text()+'\n'+(ROOT/'public/refine.css').read_text()+'\n'+(ROOT/'public/calm.css').read_text())
        parts=[]
        for file in ['data.mjs','core.mjs','upgrade.mjs','motion.mjs','coach.mjs','app.mjs']:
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
    # Studio 2.2 calm-first acceptance checks, independent of the date.
    assert page.locator('.calm-hero [data-action="start"]').count()==1
    assert page.locator('.quick-actions [data-action="food"]').is_visible()
    assert page.locator('.quick-actions [data-action="train"]').is_visible()
    assert page.locator('#view canvas:not([data-static-phase])').count()==0
    record('compact dashboard keeps workout, food and guides directly accessible without autoplay')
    page.emulate_media(reduced_motion='no-preference')
    page.locator('[data-route="train"]').click()
    assert page.locator('.exercise-card canvas:not([data-static-phase])').count()==0
    page.locator('[data-exercise="squat"]').click()
    assert page.locator('[data-coach-main]').get_attribute('data-playing')=='false'
    assert 'Focus' in page.locator('[data-action="focus"]').inner_text()
    record('guide library thumbnails are still; normal-motion users control playback and Focus is labelled')
    page.emulate_media(reduced_motion='reduce')
    assert page.locator('[data-coach-step]').count()==3
    assert page.locator('[data-coach-main]').get_attribute('data-playing')=='false'
    page.locator('[data-coach-step="0.5"]').click()
    assert abs(float(page.locator('[data-coach-main]').get_attribute('data-phase'))-.5)<.01
    page.wait_for_timeout(100)
    assert abs(float(page.locator('[data-coach-main]').get_attribute('data-phase'))-.5)<.01
    record('reduced motion starts paused; choosing a teaching frame holds its exact pose')
    page.locator('[data-coach-scrub]').fill('25')
    assert abs(float(page.locator('[data-coach-main]').get_attribute('data-phase'))-.25)<.01
    page.locator('[data-coach-scrub]').focus();page.locator('[data-coach-scrub]').press('ArrowRight')
    assert abs(float(page.locator('[data-coach-main]').get_attribute('data-phase'))-.26)<.01
    page.locator('[data-coach-speed="0.5"]').click()
    assert page.locator('[data-coach-speed="0.5"]').get_attribute('aria-pressed')=='true'
    page.locator('[data-coach-toggle]').click();page.wait_for_timeout(250)
    assert page.locator('[data-coach-main]').get_attribute('data-playing')=='true'
    page.locator('[data-coach-toggle]').click()
    record('frame slider, half speed, explicit play and pause work')
    for kind in ['squat','pushup','row','bridge','plank','boxing','march']:
        page.locator('[data-route="train"]').click();page.locator('[data-exercise="'+kind+'"]').click()
        page.locator('[data-coach-step="0.5"]').click()
        assert page.locator('.coach-note').count()==2
        for size in [320,390,768,1440]:
            page.set_viewport_size({'width':size,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        page.set_viewport_size({'width':390,'height':844})
        page.locator('.demo').screenshot(path=str(shots/(kind+'-studio.png')))
    record('all seven guides have teaching frames and easier-option cues without horizontal overflow')
    page.locator('[data-route="train"]').click();page.locator('[data-exercise="bridge"]').click()
    assert page.evaluate('location.hash')=='#exercise/bridge'
    if not args.inline:
        page.reload();page.locator('[data-coach="bridge"]').wait_for()
    record('exercise links identify the selected guide'+(' and survive reload' if not args.inline else ' (inline URL check)'))
    page.locator('[data-route="today"]').click()
    page.locator('[data-action="start"]').click();page.locator('#modal input[type=checkbox]').check();page.locator('#modal button[type=submit]').click()
    assert page.locator('[data-action="set"]').is_visible()
    page.locator('[data-action="set"]').click();assert page.locator('[data-action="set"]').is_disabled()
    assert page.locator('[data-rest-mini]').inner_text().startswith('Rest')
    record('set logging starts rest and prevents duplicate rapid logging; status follows the action bar')
    for i in range(9):
        page.locator('[data-action="restend"]').click();page.locator('[data-action="set"]').click()
    assert page.locator('.session-actions [data-action="finish"]').count()==1
    page.locator('[data-action="finish"]').click();page.locator('#minutes').fill('25');page.locator('#modal button[type=submit]').click()
    assert page.locator('.badge-card.earned').count()==1
    assert '100 XP' in page.locator('.level').inner_text()
    record('ten sets finish one workout and unlock first badge')
    page.locator('[data-route="food"]').click();assert page.locator('.food-log-top [data-action="custom-food"]').is_visible();page.screenshot(path=str(shots/'food-calm.png'),full_page=True);page.locator('[data-food="sardines"]').click();page.locator('#portion').fill('150 g');page.locator('#modal button[type=submit]').click()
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
        page.locator('[data-action="gif"]').click();wait_checked(page,'document.querySelector(".demo img").naturalWidth>0')
        page.reload();page.locator('.main').wait_for()
        assert page.evaluate('JSON.parse(localStorage.getItem("jamfit.v1")).workouts.length')==1
        record('real browser reload preserves progress; GIF assets load')
        page.evaluate('navigator.serviceWorker.ready')
        page.reload();wait_checked(page,'!!navigator.serviceWorker.controller')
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

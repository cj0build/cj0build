"""Studio 2.1 interaction regression tests; every context has isolated synthetic data."""
from pathlib import Path
import argparse,json,os,re,shutil,subprocess,time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--inline',action='store_true');parser.add_argument('--url');args=parser.parse_args()
output=ROOT/'output';output.mkdir(exist_ok=True);shots=output/'screenshots';shots.mkdir(exist_ok=True)
results=[];errors=[];server=None

def record(label):results.append(label);print('PASS',label)
def load_inline(page,seed=None,deny=False):
 html=(ROOT/'public/index.html').read_text();html=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',html);html=re.sub(r'<link[^>]*>','',html);html=re.sub(r'<script[^>]*>.*?</script>','',html);page.set_content(html)
 for filename in ['style.css','studio.css','refine.css','calm.css']:page.add_style_tag(content=(ROOT/'public'/filename).read_text())
 page.evaluate('(seed)=>{window.__store=seed||{};window.__denyStorage=false}',seed)
 if deny:page.evaluate('window.__denyStorage=true')
 parts=[]
 for filename in ['data.mjs','core.mjs','upgrade.mjs','motion.mjs','coach.mjs','app.mjs']:
  src=(ROOT/'public'/filename).read_text();src=re.sub(r'^import .*?;\n','',src,flags=re.M).replace('export ','')
  if filename=='app.mjs':src='const esc=escapeHTML;\n'+src
  parts.append(src)
 storage="const localStorage={getItem:k=>{if(window.__denyStorage)throw Error('Denied');return window.__store[k]??null},setItem:(k,v)=>{if(window.__denyStorage)throw Error('Denied');window.__store[k]=String(v)},removeItem:k=>delete window.__store[k]};"
 page.evaluate('()=>{'+storage+'\n'+'\n'.join(parts)+'}')

def get_state(page):
 return page.evaluate('JSON.parse('+('window.__store["jamfit.v1"]' if args.inline else 'localStorage.getItem("jamfit.v1")')+')')

def set_remote(page,fn):
 storage='window.__store["jamfit.v1"]' if args.inline else 'localStorage.getItem("jamfit.v1")'
 write='window.__store["jamfit.v1"]=JSON.stringify(data)' if args.inline else 'localStorage.setItem("jamfit.v1",JSON.stringify(data))'
 page.evaluate('()=>{let data=JSON.parse('+storage+');'+fn+';'+write+'}')

try:
 with sync_playwright() as p:
  exe=next((shutil.which(x) for x in ['chromium','google-chrome','chromium-browser'] if shutil.which(x)),None)
  browser=p.chromium.launch(executable_path=exe,args=['--no-sandbox']);context=browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
  if args.inline:load_inline(page)
  else:
   if not args.url:
    server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,env={**os.environ,'PORT':'4174'},stdout=subprocess.DEVNULL);time.sleep(.7)
   page.goto(args.url or 'http://localhost:4174',wait_until='networkidle')
  page.locator('.hero').wait_for()
  page.locator('[data-route=train]').click();page.locator('[data-week-goal="2"]').click()
  assert get_state(page)['settings']['weeklyGoal']==2
  page.locator('[data-route=today]').click();assert '/ 2' in page.locator('.ring-text').inner_text()
  assert page.locator('.day small').all_inner_texts().count('Strength')==2
  record('two-day goal changes calendar and progress target and is saved')
  page.locator('[data-route=train]').click();page.locator('[data-exercise=squat]').click();page.locator('[data-action=focus]').click()
  assert page.locator('#focus-modal').evaluate('(el)=>el.open')
  page.locator('#focus-modal [data-coach-step="0.5"]').click();assert page.locator('#focus-modal [data-coach-main]').get_attribute('data-phase')=='0.5'
  page.locator('#focus-modal [data-coach-scrub]').fill('30');assert page.locator('#focus-modal [data-coach-main]').get_attribute('data-phase')=='0.3'
  page.screenshot(path=str(shots/'focus-21.png'))
  for width,height in [(320,700),(844,390),(1440,900)]:
   page.set_viewport_size({'width':width,'height':height});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  page.keyboard.press('Escape');assert not page.locator('#focus-modal').evaluate('(el)=>el.open')
  assert page.locator('#view [data-coach-main]').count()==1
  assert page.locator('[data-action=focus]').evaluate('(el)=>el===document.activeElement')
  record('focus dialog supports scrubbing, responsive sizing, Escape and restored keyboard focus')
  page.set_viewport_size({'width':390,'height':844});page.locator('[data-action=settings]').click();page.locator('#sound-setting').check();page.locator('#awake-setting').check()
  assert get_state(page)['settings']['sound'] is True and get_state(page)['settings']['keepAwake'] is True
  page.locator('[data-action=export]').click();backup=json.loads(page.locator('#backup-text').input_value());assert backup['settings']['weeklyGoal']==2 and backup['settings']['keepAwake'] is True
  page.locator('[data-action=close]').click();record('sound, awake preference and weekly goal are included in portable backups')
  page.locator('[data-route=food]').click();page.locator('[data-food=sardines]').click();page.locator('#portion').fill('local entry')
  # Another browser tab saves while this form is open. This page receives no event.
  set_remote(page,"data.meals.push({id:'remote-test',date:'2026-12-23',food:'rice',portion:'remote entry',name:''})")
  page.locator('#modal button[type=submit]').click();assert sorted(x['portion'] for x in get_state(page)['meals'])==['local entry','remote entry']
  record('an open meal form merges the other tab\'s new entry instead of overwriting it')
  page.locator('[data-food=sardines]').click();page.locator('#portion').fill('second local entry')
  set_remote(page,"data.meals=data.meals.filter(x=>x.id!=='remote-test')")
  page.locator('#modal button[type=submit]').click();assert len(get_state(page)['meals'])==2 and all(x['id']!='remote-test' for x in get_state(page)['meals'])
  record('saving a new entry does not resurrect a record removed in another tab')
  page.locator('[data-route=today]').click();page.locator('[data-action=start]').click();page.locator('#modal input[type=checkbox]').check();page.locator('#modal button[type=submit]').click()
  set_remote(page,'data.active.index=1')
  page.locator('[data-action=set]').click();assert get_state(page)['active']['sets']==[0,0,0,0,0]
  assert 'Another tab' in page.locator('#toast').inner_text()
  record('conflicting session changes load latest saved state and explain the conflict')
  if not args.inline:
   page.reload();assert get_state(page)['settings']['weeklyGoal']==2
   record('preferences and concurrent-save result survive a real browser reload')
  page.locator('[data-action=lang]').first.click();assert page.locator('html').get_attribute('dir')=='rtl'
  page.locator('[data-route=train]').click();page.locator('[data-exercise=bridge]').click();page.locator('[data-action=focus]').click();assert 'إغلاق' in page.locator('#focus-modal').inner_text()
  page.screenshot(path=str(shots/'focus-arabic-21.png'));page.keyboard.press('Escape');page.locator('[data-action=settings]').click();page.screenshot(path=str(shots/'settings-arabic-21.png'),full_page=True)
  record('new settings and focus controls work in Arabic and RTL')
  page.locator('[data-action=lang]').first.click();page.locator('[data-route=train]').click();page.screenshot(path=str(shots/'training-21.png'),full_page=True);page.locator('[data-route=today]').click();page.screenshot(path=str(shots/'dashboard-21.png'),full_page=True)
  if args.inline:
   denied=context.new_page();load_inline(denied,deny=True);assert denied.locator('[data-storage-warning]').is_visible();record('storage denial is visible immediately at startup, not only after the first save')
   broken=context.new_page();raw='{bad backup';load_inline(broken,seed={'jamfit.v1':raw});broken.locator('[data-action=settings]').click();broken.locator('[data-action=export]').click();assert broken.locator('#backup-text').input_value()==raw;record('corrupt existing data remains exportable without being overwritten')
  assert not errors,errors;record('no JavaScript runtime errors in upgrade flows')
  browser.close()
finally:
 if server:server.terminate();server.wait(timeout=5)
(output/('upgrade-live-tests.json' if args.url else 'upgrade-browser-tests.json')).write_text(json.dumps({'mode':'inline / simulated persistence' if args.inline else args.url or 'HTTP / actual browser storage','passed':results,'errors':errors},indent=2))

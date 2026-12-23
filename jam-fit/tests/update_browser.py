"""Real service-worker update lifecycle; run in CI where local HTTP is allowed."""
from pathlib import Path
import os,json,shutil,subprocess,tempfile,time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];results=[]
def wait(page,expression,seconds=20):
 end=time.monotonic()+seconds
 while not page.evaluate(expression):
  if time.monotonic()>end:raise AssertionError('Timed out: '+expression)
  page.wait_for_timeout(100)
def ok(label):results.append(label);print('PASS',label)
with tempfile.TemporaryDirectory() as tmp:
 dest=Path(tmp)/'site';shutil.copytree(ROOT/'public',dest)
 sw=dest/'sw.js';original=sw.read_text();sw.write_text(original.replace('jam-fit-v2.1.0','jam-fit-update-test-old'))
 server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,env={**os.environ,'PORT':'4175','SERVE_DIR':str(dest)},stdout=subprocess.DEVNULL)
 try:
  time.sleep(.6)
  with sync_playwright() as p:
   exe=next((shutil.which(x) for x in ['chromium','google-chrome','chromium-browser'] if shutil.which(x)),None)
   browser=p.chromium.launch(executable_path=exe,args=['--no-sandbox']);context=browser.new_context(reduced_motion='reduce');page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto('http://localhost:4175',wait_until='networkidle');page.evaluate('navigator.serviceWorker.ready');page.reload();wait(page,'!!navigator.serviceWorker.controller')
   page.locator('[data-route=train]').click();page.locator('[data-week-goal="2"]').click();page.locator('[data-action=start]').click();page.locator('#modal input[type=checkbox]').check();page.locator('#modal button[type=submit]').click()
   session=page.evaluate('JSON.parse(localStorage.getItem("jamfit.v1")).active.id');page.evaluate('window.__uninterrupted=true')
   sw.write_text(original.replace('jam-fit-v2.1.0','jam-fit-update-test-new'))
   page.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update())');wait(page,'navigator.serviceWorker.getRegistration().then(r=>Boolean(r.waiting))')
   page.locator('[data-action=apply-update]').wait_for();assert page.locator('[data-action=apply-update]').is_disabled()
   assert page.evaluate('window.__uninterrupted') is True
   assert page.evaluate('JSON.parse(localStorage.getItem("jamfit.v1")).active.id')==session
   ok('an installed web update waits without interrupting an active workout')
   page.locator('[data-action=today]').click();assert page.locator('[data-action=apply-update]').is_disabled()
   ok('saving and leaving an unfinished workout still blocks update activation')
   page.locator('[data-action=start]').click();page.locator('[data-action=discard]').click();page.locator('#modal button[type=submit]').click();assert page.locator('[data-action=apply-update]').is_enabled()
   with page.expect_navigation(wait_until='networkidle'):
    page.locator('[data-action=apply-update]').click()
   wait(page,"caches.keys().then(keys=>keys.includes('jam-fit-update-test-new')&&!keys.includes('jam-fit-update-test-old'))")
   assert page.evaluate('JSON.parse(localStorage.getItem("jamfit.v1")).settings.weeklyGoal')==2
   ok('explicit update activates the new cache, reloads and preserves preferences')
   context.set_offline(True);page.reload();page.locator('.main').wait_for();assert page.locator('.connection-chip').inner_text().startswith('Offline')
   assert page.evaluate('JSON.parse(localStorage.getItem("jamfit.v1")).settings.weeklyGoal')==2
   page.locator('[data-route=train]').click();page.locator('[data-exercise=squat]').click();page.locator('[data-action=focus]').click();assert page.locator('#focus-modal [data-coach-main]').is_visible()
   ok('updated app, saved preferences and focus tutorials work offline')
   assert not errors,errors;ok('no runtime errors during the real update lifecycle');browser.close()
 finally:server.terminate();server.wait(timeout=5)
(ROOT/'output/update-tests.json').write_text(json.dumps({'passed':results,'mode':'HTTP real service-worker lifecycle','errors':[]},indent=2))

"""Build original lightweight exercise GIF previews and icons from app artwork.
Requires Pillow, Playwright, CairoSVG; Chrome/Chromium must be installed.
No external media or licensed font files are used.
"""
from pathlib import Path
import base64, io, shutil, subprocess, time, urllib.request
from PIL import Image
import cairosvg
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
for size in (192,512):
    cairosvg.svg2png(url=str(ROOT/'public/icon.svg'),write_to=str(ROOT/f'public/icon-{size}.png'),output_width=size,output_height=size)
media=ROOT/'public/demos';media.mkdir(exist_ok=True)
server=None
try:
    try: urllib.request.urlopen('http://127.0.0.1:4173',timeout=1)
    except Exception:
        server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        time.sleep(1)
    with sync_playwright() as p:
        exe=next((shutil.which(x) for x in ['chromium','google-chrome','chromium-browser','google-chrome-stable'] if shutil.which(x)),None)
        if not exe: raise RuntimeError('Install Chrome or Chromium to generate media.')
        browser=p.chromium.launch(executable_path=exe,args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':800,'height':600},device_scale_factor=1)
        page.set_content('<canvas id="art" style="width:420px;height:300px"></canvas>')
        source=(ROOT/'public/motion.mjs').read_text().replace('export ', '')
        page.evaluate('()=>{'+source+';window.draw=drawPose;}')
        for kind in ['squat','pushup','row','bridge','plank','boxing','march']:
            dest=media/f'{kind}.gif'
            if dest.exists(): continue
            frames=[]
            for i in range(90):
                png=page.evaluate("""([kind,phase])=>{const c=document.getElementById('art');window.draw(c,kind,phase);return c.toDataURL('image/png').split(',')[1]}""",[kind,i/90])
                im=Image.open(io.BytesIO(base64.b64decode(png))).convert('RGBA')
                bg=Image.new('RGBA',im.size,(24,22,31,255));bg.alpha_composite(im)
                frames.append(bg.convert('RGB').quantize(colors=64))
            frames[0].save(dest,save_all=True,append_images=frames[1:],duration=40,loop=0,disposal=2,optimize=True)
            print(kind, dest.stat().st_size)
        browser.close()
finally:
    if server: server.terminate()

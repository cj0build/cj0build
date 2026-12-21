"""Generate all original Studio GIFs directly from the app's deterministic Canvas.
No network, licensed font files or external artwork. Requirements: Pillow,
Playwright, CairoSVG, Chrome/Chromium. Safe to rerun; generated media is replaced.
"""
from pathlib import Path
import base64, io, shutil
from PIL import Image
import cairosvg
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
for size in (192,512):
    cairosvg.svg2png(url=str(ROOT/'public/icon.svg'),write_to=str(ROOT/f'public/icon-{size}.png'),output_width=size,output_height=size)
media=ROOT/'public/demos';media.mkdir(exist_ok=True)
with sync_playwright() as p:
    exe=next((shutil.which(x) for x in ['chromium','google-chrome','chromium-browser','google-chrome-stable'] if shutil.which(x)),None)
    browser=p.chromium.launch(executable_path=exe,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':800,'height':600},device_scale_factor=1)
    page.set_content('<canvas id="art" style="width:400px;height:320px"></canvas>')
    source=(ROOT/'public/motion.mjs').read_text().replace('export ', '')
    page.evaluate('()=>{'+source+';window.draw=drawPose;}')
    for kind in ['squat','pushup','row','bridge','plank','boxing','march']:
        frames=[]
        for i in range(110):
            png=page.evaluate("""([kind,phase])=>{const c=document.getElementById('art');window.draw(c,kind,phase,{guides:true});return c.toDataURL('image/png').split(',')[1]}""",[kind,i/110])
            im=Image.open(io.BytesIO(base64.b64decode(png))).convert('RGBA')
            bg=Image.new('RGBA',im.size,(22,31,39,255));bg.alpha_composite(im)
            frames.append(bg.convert('RGB').quantize(colors=64))
        dest=media/f'{kind}.gif'
        frames[0].save(dest,save_all=True,append_images=frames[1:],duration=40,loop=0,disposal=2,optimize=True)
        print(kind,dest.stat().st_size)
    browser.close()

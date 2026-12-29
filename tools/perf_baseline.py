# Counts what each frame asks of the phone: drawing calls and triangles, per track.
# usage: python3 tools/perf_baseline.py [game folder] [three.min.js r128] [quality 0-2]
import json, pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.').resolve()
three = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/home/claude/mrdoob/three.js/build/three.min.js').read_bytes()
tier = int(sys.argv[3]) if len(sys.argv) > 3 else 2
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 844, 'height': 390})
    pg.route('**/three.min.js', lambda r: r.fulfill(body=three, content_type='application/javascript'))
    pg.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    # the same random numbers every time, so two versions meet the same traffic and scenery
    pg.add_init_script("let s=7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;window.__raf=[];window.requestAnimationFrame=f=>__raf.push(f)")
    for t in range(6):
        pg.goto((root / 'prince/index.html').as_uri()); pg.wait_for_timeout(1200)
        out[t] = pg.evaluate("""([t,q])=>{const set=setTier;set(q);setTier=()=>{};weather=0;trk=t;level=0;document.getElementById('start').click();
          let now=performance.now();const real=render;render=()=>{};const c=[],tri=[];
          for(let i=0;i<900;i++){now+=33;me.inv=9;__raf.splice(0);if(i>150&&i%50==0){render=real;loop(now);c.push(ren.info.render.calls);tri.push(ren.info.render.triangles);render=()=>{}}else loop(now)}
          const avg=a=>Math.round(a.reduce((x,y)=>x+y)/a.length);return {track:TRACKS[t].name,draws:avg(c),worstDraws:Math.max(...c),kTris:Math.round(avg(tri)/1000)}}""", [t, tier])
        print(out[t], flush=True)
    b.close()
print(json.dumps(list(out.values())))

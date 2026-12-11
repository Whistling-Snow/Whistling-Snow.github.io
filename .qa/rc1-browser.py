"""Browser acceptance against exact checked-out candidate. All browser requests intercepted.
No real account, no live data, no remote writes or deployments."""
from pathlib import Path
from urllib.parse import urlparse, unquote
import json, mimetypes, traceback
from playwright.sync_api import sync_playwright
ROOT=Path.cwd().resolve()
ORIGIN="https://preview.invalid"
results=[]; errors=[]; requests=[]
def check(name, condition):
    results.append({"name":name,"pass":bool(condition)})
    if not condition: print("FAIL",name,flush=True)
def serve(route):
    u=urlparse(route.request.url)
    if u.netloc=="preview.invalid":
        name=unquote(u.path).lstrip("/") or "index.html"
        p=(ROOT/name).resolve()
        if p.is_relative_to(ROOT) and p.is_file():
            route.fulfill(status=200,body=p.read_bytes(),content_type=mimetypes.guess_type(str(p))[0] or "application/octet-stream")
            return
        route.fulfill(status=404,body="Not found")
    elif u.netloc=="cdn.jsdelivr.net" and "supabase" in u.path:
        # Preview origin intentionally denies real authentication in unmodified config.
        route.fulfill(status=200,content_type="application/javascript",body="/* Offline QA: SDK unavailable by design. */")
    else:
        requests.append((u.netloc,u.path))
        route.fulfill(status=503,content_type="application/json",body='{"error":"QA network isolated"}',headers={"access-control-allow-origin":"*"})
def dimensions(p,label):
    a=p.evaluate("""()=>{const r=e=>e.getBoundingClientRect(),nav=document.querySelector('#nav'),items=[...nav.querySelectorAll('a,.ws-letters-nav')].filter(e=>r(e).width>0),b=r(nav),v=items.map(e=>r(e).width),mark=r(document.querySelector('.header .mark')),brand=r(document.querySelector('.header .brand span')),controls=r(document.querySelector('.header .controls'));return{overflow:document.documentElement.scrollWidth-innerWidth,count:v.length,equal:Math.max(...v)-Math.min(...v),center:Math.abs((r(items[0]).left+r(items.at(-1)).right)/2-(b.left+b.right)/2),hit:Math.min(mark.width,mark.height),brandOverlap:brand.left<controls.right&&brand.right>controls.left&&brand.top<controls.bottom&&brand.bottom>controls.top}}""")
    check(label+" / viewport fit",a["overflow"]<=2)
    check(label+" / 6 equal links",a["count"]==6 and a["equal"]<=1.1 and a["center"]<=2)
    check(label+" / mark and controls",a["hit"]>=43.5 and not a["brandOverlap"])
def settings(p):
    p.locator("#theme").click()
    p.locator("#at-settings-dialog[open]").wait_for()
def choose(p, key):
    p.locator('#at-settings-dialog [data-choice="'+key+'"]').click()
def close_settings(p):
    p.locator("#at-settings-dialog [data-close]").click()
def valley(p,season,label):
    p.wait_for_function("""s=>document.querySelector('.hero .ws-living-snow')&&!!document.querySelector('.hero .christmas-art')===s""",arg=season,timeout=8000)
    p.wait_for_timeout(120)
    a=p.evaluate("""()=>{const land=document.querySelector('.hero .landscape'),r=land.getBoundingClientRect(),moon=land.querySelector('.ws-moon-entry'),m=moon.getBoundingClientRect(),t=land.querySelector('.ch-entry'),b=t?.getBoundingClientRect();return{canvases:land.querySelectorAll('.ws-living-snow').length,moon:!moon.hidden&&m.width>=43.5&&m.height>=43.5&&m.left>=r.left-2&&m.right<=r.right+2&&moon.getAttribute('href')==='tools/course-planner.html',tree:!!t,treeHit:!b||b.width>=43.5&&b.height>=43.5&&b.left>=r.left-2&&b.right<=r.right+2,treeHref:!t||t.href.endsWith('/assets/themes/christmas/index.html')}}""")
    check(label+" / one engine",a["canvases"]==1)
    check(label+" / real moon link",a["moon"])
    check(label+" / seasonal tree link",a["tree"]==season and a["treeHit"] and a["treeHref"])
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width in [320,390,768,930,1440]:
      for os_mode in ["light","dark"]:
        ctx=browser.new_context(viewport={"width":width,"height":900},color_scheme=os_mode,reduced_motion="reduce",service_workers="block")
        ctx.route("**/*",serve)
        p=ctx.new_page()
        p.on("pageerror",lambda e:errors.append(str(e)))
        try:
          p.goto(ORIGIN+"/#home",wait_until="load")
          p.locator(".hero .landscape").wait_for()
          settings(p);choose(p,"season:classic");close_settings(p)
          valley(p,False,f"{width}/{os_mode}/regular")
          for lang in ["zh-CN","en"]:
            if p.locator("html").get_attribute("lang")!=lang: p.locator("#lang").click()
            for palette in ["a","b","c"]:
              settings(p);p.locator(f'[data-ws-palette="{palette}"]').click();close_settings(p)
              check(f"{width}/{os_mode}/{lang}/{palette} preference",p.locator("html").get_attribute("data-ws-atelier-palette")==palette)
              for mode in ["light","dark","system"]:
                settings(p);choose(p,"theme:"+mode);close_settings(p)
                dimensions(p,f"{width}/{os_mode}/{lang}/{palette}/{mode}")
          p.reload(wait_until="load");check("palette persisted across reload",p.locator("html").get_attribute("data-ws-atelier-palette")=="c")
          settings(p);choose(p,"season:christmas");close_settings(p);valley(p,True,f"{width}/{os_mode}/Christmas")
          settings(p);p.locator("#at-settings-dialog input[role=switch]").uncheck();close_settings(p)
          check("snow preference off",p.locator("html").get_attribute("data-ws-ch-snow")=="off")
          check("snow canvas clear",p.evaluate("""()=>{const c=document.querySelector('.ws-living-snow');return c&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.every((n,i)=>i%4!==3||n===0)}"""))
          for name in ["journal","photography","collection","works","about","home"]:
            p.locator(f'#nav a[href="#{name}"]').click()
            p.wait_for_function("n=>location.hash==='#'+n",arg=name)
            check("native route "+name,p.locator(f'#nav a[href="#{name}"]').get_attribute("aria-current")=="page")
            if name!="home": check("canvas disposed "+name,p.locator(".ws-living-snow").count()==0)
          p.go_back();check("browser history",p.evaluate("location.hash")=="#about")
          p.locator('#nav a[href="#home"]').click()
          p.locator(".header .mark").click(click_count=3,delay=80)
          p.locator("dialog.ws-guest[open]").wait_for(timeout=5000)
          check("original guest gesture",p.locator("dialog.ws-guest input[type=password]").count()==1)
          p.keyboard.press("Escape")
          for n in range(5):p.locator("#footer .brand").click()
          check("original Studio gesture",p.locator("dialog.ws-dialog[open]").count()>=1)
          p.keyboard.press("Escape")
          p.locator("#footer .notes-entry").click()
          check("original feedback opens",p.locator("dialog.notes-dialog[open]").count()==1)
          p.keyboard.press("Escape")
          settings(p);choose(p,"edition:classic")
          p.wait_for_function("()=>document.documentElement.dataset.wsEdition==='classic'")
          check("Classic no new canvas",p.locator(".ws-living-snow").count()==0)
          p.evaluate("WSEdition.set('atelier')");p.locator(".ws-living-snow").wait_for(state="attached")
          check("Atelier reduced-motion canvas stays hidden",not p.locator(".ws-living-snow").is_visible())
          check("Atelier remount",p.locator(".ws-living-snow").count()==1)
          check("no visitor private letters button",p.locator(".ws-letters-nav").count()==0)
        except Exception as e:
          errors.append(f"{width}/{os_mode}: {e}")
        finally:ctx.close()
    browser.close()
report={"scope":"Exact full source, Chromium, isolated preview origin (backend deliberately unavailable); no live identity or backend test.","checks":len(results),"passed":sum(r["pass"] for r in results),"failures":[r["name"] for r in results if not r["pass"]],"errors":errors,"blocked_network_requests":len(requests)}
Path("rc1-browser-report.json").write_text(json.dumps(report,indent=2,ensure_ascii=False))
print(json.dumps(report,indent=2,ensure_ascii=False),flush=True)
if report["failures"] or errors: raise SystemExit(1)

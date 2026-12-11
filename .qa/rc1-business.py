"""Actual full browser source, synthetic SDK and intercepted HTTP only.
No real credentials, account or backend requests. Test data is explicitly fictional."""
from pathlib import Path
from urllib.parse import urlparse,unquote
import json,mimetypes
from playwright.sync_api import sync_playwright
ROOT=Path.cwd().resolve()
HOST='whistling-snow.github.io'
SDK=(ROOT/'.qa/sdk-fixture.js').read_text()
OUT=ROOT/'qa-output'; OUT.mkdir(exist_ok=True)
checks=[]; errors=[]
def check(n,v):
    checks.append({'name':n,'pass':bool(v)})
    if not v: print('FAIL',n,flush=True)
def wait(p,expr,arg=None):
    p.wait_for_function(expr,arg=arg,timeout=8000)
def setup(browser,role,width,os_mode='light'):
    c=browser.new_context(viewport={'width':width,'height':900},color_scheme=os_mode,reduced_motion='no-preference',service_workers='block')
    c.add_init_script("window.__qaRole="+json.dumps(role)+";if(window.location.hostname==="+json.dumps(HOST)+"){localStorage.setItem('ws-edition-v1','atelier');if(!localStorage.getItem('ws-christmas-preferences-v1'))localStorage.setItem('ws-christmas-preferences-v1',JSON.stringify({mode:'classic',period:WS_PERIOD(),snow:true}));"+("if(!sessionStorage.getItem('qa-started')){localStorage.setItem('ws-guest-session-v1','"+"f"*64+"');sessionStorage.setItem('qa-started','1')}" if role=='friend' else "")+"}function WS_PERIOD(){const p=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit'}).formatToParts(new Date());const y=p.find(x=>x.type==='year').value,m=p.find(x=>x.type==='month').value;return y+(m==='12'?'-dec':'-off')}")
    requests={'snow':[],'feedback':[],'other':[]}
    def respond(route,status,data):
        route.fulfill(status=status,content_type='application/json',body=json.dumps(data),headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET, POST, OPTIONS'})
    def serve(route):
        u=urlparse(route.request.url)
        if u.netloc==HOST:
            file=(ROOT/(unquote(u.path).lstrip('/') or 'index.html')).resolve()
            if file.is_relative_to(ROOT) and file.is_file():
                route.fulfill(status=200,body=file.read_bytes(),content_type=mimetypes.guess_type(str(file))[0] or 'application/octet-stream')
            else: route.fulfill(status=404,body='Not found')
        elif u.netloc=='cdn.jsdelivr.net' and 'supabase' in u.path:
            route.fulfill(status=200,content_type='application/javascript',body=SDK)
        elif route.request.method=='OPTIONS': respond(route,200,{})
        elif u.path.endswith('/ws-snowflake'):
            requests['snow'].append(route.request.post_data_json)
            respond(route,503 if len(requests['snow'])==1 else 200,{'accepted':len(requests['snow'])>1})
        elif u.path.endswith('/ws-feedback'):
            requests['feedback'].append(route.request.post_data_json)
            respond(route,503 if len(requests['feedback'])==1 else 200,{'accepted':len(requests['feedback'])>1})
        elif u.path.endswith('/ws-analytics'):respond(route,200,{'accepted':True})
        else:
            requests['other'].append(u.path);respond(route,503,{'error':'Synthetic unimplemented endpoint'})
    c.route('**/*',serve)
    p=c.new_page();p.on('pageerror',lambda e:errors.append(f'{role}/{width}: {e}'))
    p.goto('https://'+HOST+'/#home',wait_until='load')
    p.locator('.ws-public .ws-post').first.wait_for()
    p.locator('.ws-living-snow').wait_for()
    return c,p,requests
def home_content(p,role):
    text=p.locator('.ws-public').inner_text()
    check(role+' public entries', 'QA_PUBLIC_ARTICLE' in text and 'QA_PUBLIC_FRAGMENT' in text)
    check(role+' invited visibility',('QA_INVITED_ONLY' in text)==(role in ['owner','friend']))
    check(role+' private visibility',('QA_OWNER_ONLY' in text)==(role=='owner'))
def geometry(p,role,width):
    d=p.evaluate("""()=>{const r=e=>e.getBoundingClientRect(),nav=document.querySelector('#nav'),a=[...nav.querySelectorAll('a,.ws-letters-nav')].filter(x=>r(x).width>0),w=a.map(x=>r(x).width),m=r(document.querySelector('.header .mark')),b=r(document.querySelector('.header .brand span')),c=r(document.querySelector('.header .controls'));return{count:a.length,delta:Math.max(...w)-Math.min(...w),overflow:document.documentElement.scrollWidth-innerWidth,mark:Math.min(m.width,m.height),overlap:b.left<c.right&&b.right>c.left&&b.top<c.bottom&&b.bottom>c.top}}""")
    check(f'{role}/{width} native role nav geometry',d['count']==(6 if role=='visitor' else 7) and d['delta']<=1.1 and d['overflow']<=2 and d['mark']>=43.5 and not d['overlap'])
def frame(p):
    return p.evaluate("""()=>{const c=document.querySelector('.ws-living-snow');if(!c)return null;const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,h=2166136261;for(let i=3;i<a.length;i+=4)if(a[i]){n++;h=Math.imul(h^(i+a[i]),16777619)>>>0}return{n,h}}""")
def run_visitor(p,req):
    home_content(p,'visitor')
    check('visitor no letters or identity',p.locator('.ws-letters-nav,.ws-id-wrap').count()==0)
    p.locator('.hero .landscape').scroll_into_view_if_needed();wait(p,"()=>{const c=document.querySelector('.ws-living-snow');return c&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)}")
    a=frame(p);p.wait_for_timeout(350);b=frame(p);check('real animated canvas pixels change',a['n']>0 and b['n']>0 and a['h']!=b['h'])
    p.evaluate("WSChristmasPreferences.set({snow:false})");wait(p,"()=>document.documentElement.dataset.wsChSnow==='off'");p.wait_for_timeout(100);check('normal motion snow off clears',frame(p)['n']==0)
    p.evaluate("WSChristmasPreferences.set({snow:true})");p.wait_for_timeout(200);check('snow resumes',frame(p)['n']>0)
    p.emulate_media(reduced_motion='reduce');wait(p,"()=>matchMedia('(prefers-reduced-motion: reduce)').matches");wait(p,"()=>{const c=document.querySelector('.ws-living-snow');return c&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.every((v,i)=>i%4!==3||v===0)}");check('OS reduced clears',frame(p)['n']==0 and p.locator('.ws-living-snow').evaluate('(e)=>getComputedStyle(e).visibility')=='hidden')
    p.emulate_media(reduced_motion='no-preference');p.wait_for_timeout(200);check('OS preference release resumes',frame(p)['n']>0)
    p.locator('#nav a[href="#journal"]').click();p.locator('.ws-public .ws-post').first.wait_for()
    check('route disposes canvas',p.locator('.ws-living-snow').count()==0)
    p.locator('[data-filter="2"]').click();check('real fragment filtering','QA_PUBLIC_FRAGMENT' in p.locator('.ws-public').inner_text() and 'QA_PUBLIC_ARTICLE' not in p.locator('.ws-public').inner_text())
    p.locator('[data-filter="1"]').click();p.locator('.ws-entry-open').first.click();p.locator('dialog.ws-entry-detail[open]').wait_for();check('real reader opens',p.locator('dialog.ws-entry-detail[open]').count()==1);p.keyboard.press('Escape')
    p.evaluate("window.__qaPostsFail=true");p.locator('#nav a[href="#home"]').click();p.locator('.ws-public .ws-status').wait_for();p.wait_for_timeout(150);check('load failure remains honest','暂时无法加载' in p.locator('.ws-public .ws-status').inner_text() or 'Entries unavailable' in p.locator('.ws-public .ws-status').inner_text())
    p.evaluate("window.__qaPostsFail=false");p.reload(wait_until='load');p.locator('.ws-public .ws-post').first.wait_for()
    snow=p.locator('#footer .ws-site-snow');fb=p.locator('#footer .notes-entry');snow.scroll_into_view_if_needed();rect=lambda:fb.evaluate('(e)=>{const r=e.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}}');a=rect();snow.click();p.wait_for_timeout(250);check('snow failure permits retry',snow.is_enabled() and snow.get_attribute('data-sent')!='true' and len(req['snow'])==1)
    snow.click();wait(p,"()=>document.querySelector('#footer .ws-site-snow').dataset.sent==='true'");b=rect();check('snow acknowledged only after success',len(req['snow'])==2 and snow.get_attribute('data-sent')=='true');print('Footer document rect before/after',a,b,flush=True);check('footer feedback slot stable after acknowledgement',all(abs(a[k]-b[k])<=1 for k in ['x','y','w','h']))
    snow.click();p.wait_for_timeout(150);check('snow deduplicates successful click',len(req['snow'])==2)
    fb.click();d=p.locator('dialog.notes-dialog[open]');d.locator('textarea').fill('QA synthetic feedback');d.locator('button[type=submit]').click();p.wait_for_timeout(250);check('feedback failure retains input',d.locator('textarea').input_value()=='QA synthetic feedback' and len(req['feedback'])==1)
    d.locator('button[type=submit]').click();wait(p,"()=>document.querySelector('dialog.notes-dialog[open] h3')");check('feedback success uses same id and credential',len(req['feedback'])==2 and req['feedback'][0]==req['feedback'][1])
    p.keyboard.press('Escape')
    p.locator('#nav a[href="#about"]').click();p.locator('[data-ws-releases]').click();check('version history preserved',all(v in p.locator('dialog.ws-about-releases').inner_text() for v in ['V0.10.3','V0.10.2','V0.10.1','V0.10.0','V0.9.7','V0.5']))
    p.keyboard.press('Escape')
def run_role(p,role):
    p.locator('.ws-letters-nav').wait_for();wait(p,"()=>document.querySelector('.ws-id-wrap .ws-identity')")
    home_content(p,role)
    check(role+' actual identity entry',('Studio' if role=='owner' else 'Friends') in p.locator('.ws-identity').inner_text())
    p.locator('.ws-letters-nav').click();p.locator('.pv-page').wait_for();p.wait_for_timeout(150)
    check(role+' real letters route and home cleanup',p.locator('#main').is_hidden() and p.locator('.ws-living-snow').count()==0 and p.evaluate('location.hash')=='#letters')
    check(role+' letters list RPC',p.evaluate("window.__qaRpcCalls.includes('ws_letters_list')"))
    p.locator('#nav a[href="#home"]').click();p.locator('.ws-living-snow').wait_for();check(role+' home restored',p.locator('#main').is_visible() and p.locator('.pv-page').count()==0)
    if role=='friend':
        p.evaluate("window.__qaExpired=true;window.dispatchEvent(new Event('focus'))")
        wait(p,"()=>!document.querySelector('.ws-id-wrap')&&!document.querySelector('.ws-letters-nav')")
        check('friend expiration removes private navigation',p.locator('.ws-id-wrap,.ws-letters-nav').count()==0)
        wait(p,"()=>document.querySelector('.ws-public')&&!document.querySelector('.ws-public').innerText.includes('QA_INVITED_ONLY')")
        check('friend expiration purges invited post', 'QA_INVITED_ONLY' not in p.locator('.ws-public').inner_text())
with sync_playwright() as pw:
  browser=pw.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND'])
  for role in ['visitor','friend','owner']:
    for width in [320,390,768,930,1440]:
      c=None
      try:
        c,p,req=setup(browser,role,width)
        if role!='visitor':p.locator('.ws-letters-nav').wait_for()
        wait(p,"r=>r==='visitor'||document.querySelector('.ws-public')?.innerText.includes(r==='owner'?'QA_OWNER_ONLY':'QA_INVITED_ONLY')",role)
        for lang in ['zh-CN','en']:
          if p.locator('html').get_attribute('lang')!=lang:p.locator('#lang').click()
          if role!='visitor':p.locator('.ws-letters-nav').wait_for()
          geometry(p,role,width)
        if p.locator('html').get_attribute('lang')!='zh-CN':p.locator('#lang').click()
        if width in [390,1440]:
          p.locator('.ws-living-snow').wait_for();p.evaluate('window.scrollTo(0,0)');p.wait_for_timeout(150);p.screenshot(path=str(OUT/f'{role}-{width}.png'),full_page=True,animations='disabled')
        if width==390:
          if role=='visitor':run_visitor(p,req)
          else:run_role(p,role)
      except Exception as e:errors.append(f'{role}/{width}: {e}')
      finally:
        if c:c.close()
  browser.close()
report={'scope':'Exact full site in Chromium; local source at intercepted synthetic production origin, fake SDK and synthetic content/HTTP responses only; no live backend writes or real identity.','checks':len(checks),'passed':sum(r['pass'] for r in checks),'failures':[r['name'] for r in checks if not r['pass']],'errors':errors}
(OUT/'business-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2),flush=True)
if errors or report['failures']:raise SystemExit(1)

"""Actual full browser source, synthetic SDK and intercepted HTTP only.
No real credentials, account or backend requests. Test data is explicitly fictional."""
from pathlib import Path
from urllib.parse import urlparse,unquote
import json,mimetypes,time,statistics,traceback
from playwright.sync_api import sync_playwright
QA_ROOT=Path.cwd().resolve()
ROOT=QA_ROOT/'baseline'
HOST='whistling-snow.github.io'
SDK=(QA_ROOT/'.qa/sdk-fixture.js').read_text()
SDK=SDK.replace("window.__qaRpcCalls=[];", """window.__qaRpcCalls=[];window.__qaDeleteCalls=[];
let qaDraft={id:'00000000-0000-4000-8000-000000000777',revision:7,thread_id:null,subject:'QA draft',body:'QA synthetic body',stamp:'snowpine',recipients:[],updated_at:'2026-12-10T00:00:00Z'};
const qaComment={id:'00000000-0000-4000-8000-000000000888',state:'visible',author_name:'QA Commenter',author_avatar:'snow',body:'QA comment',created_at:'2026-12-10T00:00:00Z',liked:false,like_count:0,reply_count:0,mine:false};""")
SDK=SDK.replace("case'ws_letters_list':case'ws_letters_drafts':case'ws_corner_timeline':return result({items:[],total:0});","""case'ws_letters_list':case'ws_corner_timeline':return result({items:[],total:0});
case'ws_letters_drafts':return result({items:qaDraft&&(!rpcArgs.p_id||rpcArgs.p_id===qaDraft.id)?[qaDraft]:[],total:qaDraft?1:0});
case'ws_letters_draft_delete':window.__qaDeleteCalls.push({id:rpcArgs.p_id,revision:rpcArgs.p_revision});if(window.__qaDeleteMode==='conflict')return result(null,{code:'40001',message:'Synthetic conflict'});if(window.__qaDeleteMode==='false')return result({deleted:false});if(!qaDraft||rpcArgs.p_id!==qaDraft.id||rpcArgs.p_revision!==qaDraft.revision)return result(null,{code:'42501'});qaDraft=null;return result({deleted:true});
case'ws_comments_list':return result({enabled:true,visible_count:1,items:rpcArgs.p_root_id?[]:[{...qaComment}],total:rpcArgs.p_root_id?0:1});
case'ws_owner_comment_states':return result((rpcArgs.p_ids||[]).map(post_id=>({post_id,enabled:true})));""")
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

# A1: targeted integration checks only. Baseline and candidate both use identical synthetic fixture.
timings=[]
def metrics(p,tag,elapsed):
    d=p.evaluate("""()=>{const n=performance.getEntriesByType('navigation')[0];return {domContentLoaded:n?.domContentLoadedEventEnd,load:n?.loadEventEnd,resources:performance.getEntriesByType('resource').length}}""")
    timings.append(dict(tag=tag,ready_ms=round(elapsed*1000,1),**d))
def open_comments(p):
    art=p.locator('.ws-public .ws-post').filter(has_text='QA_PUBLIC_FRAGMENT').first
    art.scroll_into_view_if_needed()
    toggle=art.locator('.ws-c-toggle')
    toggle.wait_for(state='visible')
    if toggle.get_attribute('aria-expanded')!='true':toggle.click()
    host=art.locator('.ws-comments')
    host.locator('.ws-c-item').first.wait_for()
    return host
def check_comments(p,tag,expected):
    host=open_comments(p)
    root=host.locator('.ws-c-content > .ws-c-form')
    root.locator('textarea').fill('QA root draft')
    reply=host.locator('.ws-c-reply-button').first
    reply.click()
    inline=host.locator('.ws-c-inline-form')
    inline.wait_for()
    check(tag+' number of visible composers',host.locator('.ws-c-form:visible').count()==expected)
    inline.locator('textarea').fill('QA reply draft')
    reply.click()
    check(tag+' cancel reply restores root text',root.is_visible() and root.locator('textarea').input_value()=='QA root draft')
    reply.click()
    check(tag+' reopen preserves reply text',inline.locator('textarea').input_value()=='QA reply draft')
    reply.click()
def check_footer(p,req,width):
    snow=p.locator('#footer .ws-site-snow')
    fb=p.locator('#footer .notes-entry')
    snow.scroll_into_view_if_needed()
    pos=snow.evaluate("""e=>{let r=e.getBoundingClientRect(),f=e.parentElement.getBoundingClientRect(),g=e.querySelector('.ws-site-snow-glyph')?.getBoundingClientRect();return {center:Math.abs(r.left+r.width/2-(f.left+f.width/2)),height:r.height,glyph:g?.height,one:e.parentElement.querySelectorAll('.ws-site-snow').length}}""")
    check(f'footer/{width} single centered real button',pos['one']==1 and pos['center']<=1.5 and pos['height']>=44 and pos['glyph']>=20)
    rect=lambda:fb.evaluate('(e)=>{const r=e.getBoundingClientRect();return [r.x+scrollX,r.y+scrollY,r.width,r.height]}')
    a=rect();snow.click();wait(p,"()=>document.querySelector('#footer .ws-site-snow')&&!document.querySelector('#footer .ws-site-snow').disabled")
    check(f'footer/{width} failed retry',snow.get_attribute('data-sent')!='true' and len(req['snow'])==1)
    snow.click();wait(p,"()=>document.querySelector('#footer .ws-site-snow').dataset.sent==='true'")
    b=rect();check(f'footer/{width} acknowledged and stable',len(req['snow'])==2 and all(abs(x-y)<=1 for x,y in zip(a,b)))
    snow.click();p.wait_for_timeout(100);check(f'footer/{width} dedup',len(req['snow'])==2)
    p.evaluate("WSEdition.set('classic')")
    wait(p,"()=>document.documentElement.dataset.wsEdition==='classic'")
    check(f'footer/{width} Classic label retained',p.locator('#footer .ws-site-snow').count()==1 and p.locator('#footer .ws-site-snow').is_visible())
def check_delete(p,role):
    p.locator('.ws-letters-nav').click()
    p.locator('.pv-page .pv-tab').filter(has_text='草稿').click()
    p.locator('.pv-page .pv-navrow').filter(has_text='QA draft').click()
    button=p.locator('.pv-draft-delete')
    button.wait_for()
    ta=p.locator('.pv-form textarea')
    ta.fill('QA unsaved edit')
    p.once('dialog',lambda d:d.dismiss());button.click()
    check(role+' delete cancel no RPC',p.evaluate('window.__qaDeleteCalls.length')==0 and ta.input_value()=='QA unsaved edit')
    for mode,expected in [('false','未确认删除'),('conflict','草稿已在别处更新')]:
        p.evaluate('(m)=>window.__qaDeleteMode=m',mode)
        p.once('dialog',lambda d:d.accept());button.click()
        wait(p,"s=>document.querySelector('.pv-status')?.textContent.includes(s)",expected)
        check(role+' delete '+mode+' preserves text',ta.input_value()=='QA unsaved edit' and button.is_enabled())
    p.evaluate("window.__qaDeleteMode='success'")
    p.once('dialog',lambda d:d.accept());button.click()
    p.locator('.pv-page[data-letter-view=letters]').wait_for()
    wait(p,"()=>document.querySelector('.pv-mail-list,.pv-envelopes')?.innerText.includes('暂时没有信件')")
    calls=p.evaluate('window.__qaDeleteCalls')
    check(role+' delete success uses exact revision',len(calls)==3 and all(c=={'id':'00000000-0000-4000-8000-000000000777','revision':7} for c in calls))
    check(role+' no automatic send',not p.evaluate("window.__qaRpcCalls.includes('ws_letters_send')"))
def check_studio(p):
    p.locator('.ws-identity').click()
    p.get_by_role('button',name='进入 Studio',exact=True).click()
    p.locator('.ws-side-nav').get_by_text('内容管理',exact=True).click()
    p.locator('.ws-row').filter(has_text='QA_PUBLIC_FRAGMENT').get_by_role('button',name='评论管理',exact=True).click()
    d=p.locator('dialog.ws-entry-detail[open]')
    d.locator('.ws-c-item').first.wait_for(state='visible')
    check('Studio directly opens comment manager',d.locator('.ws-comments').is_visible() and d.locator('.ws-c-toggle').get_attribute('aria-expanded')=='true')
    p.keyboard.press('Escape')
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    for tag in ['baseline','candidate']:
        ROOT=QA_ROOT/tag
        for role in ['visitor','friend','owner']:
            for width in ([390,1440] if role=='visitor' else [390]):
                c=None
                try:
                    t=time.perf_counter();c,p,req=setup(browser,role,width);metrics(p,f'{tag}/{role}/{width}',time.perf_counter()-t)
                    if role!='visitor':p.locator('.ws-letters-nav').wait_for()
                    if p.locator('html').get_attribute('lang')!='zh-CN':p.locator('#lang').click()
                    if role=='friend':
                        check_comments(p,tag+'/home',2 if tag=='baseline' else 1)
                        if tag=='candidate':
                            p.locator('#nav a[href="#journal"]').click()
                            check_comments(p,tag+'/journal',1)
                            check_delete(p,role)
                    if tag=='candidate' and role=='visitor':check_footer(p,req,width)
                    if tag=='candidate' and role=='owner':
                        check_studio(p)
                        p.locator('.ws-side-bottom').get_by_text('返回网站',exact=True).click()
                        check_delete(p,role)
                except Exception as e:errors.append(f'{tag}/{role}/{width}: {traceback.format_exc()}')
                finally:
                    if c:c.close()
    browser.close()
report={'scope':'Exact baseline/candidate in Chromium with intercepted requests and fictional SDK. Timings are isolated diagnostic samples, not production performance.','checks':len(checks),'passed':sum(r['pass'] for r in checks),'failures':[r['name'] for r in checks if not r['pass']],'errors':errors,'timings':timings,'details':checks}
(OUT/'v0104-a1-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2),flush=True)
if errors or report['failures']:raise SystemExit(1)

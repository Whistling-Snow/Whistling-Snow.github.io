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
SDK=SDK.replace("case'ws_letters_list':case'ws_letters_drafts':case'ws_corner_timeline':return result({items:[],total:0});","""case'ws_letters_list':return result({items:[],total:0});
case'ws_corner_timeline':return result({items:rpcArgs.p_filter==='letters'?[]:[{kind:'like',post_id:rows[1].id,title:'QA_PUBLIC_FRAGMENT',at:'2026-12-10T00:00:00Z'}],total:rpcArgs.p_filter==='letters'?0:1});
case'ws_comments_notifications':return result({items:[],unread_count:0,total:0});
case'ws_owner_message_feed':return result({items:[{id:'qa-inactive',kind:'like',event_type:'like',currently_liked:false,actor:'QA_CANCELLED',title:'QA',created_at:'2026-12-10T00:00:00Z',read_at:'2026-12-10T00:00:00Z'},{id:'qa-active',kind:'like',event_type:'like',currently_liked:true,actor:'QA_ACTIVE',title:'QA',created_at:'2026-12-10T00:00:00Z',read_at:'2026-12-10T00:00:00Z'}],total:2,counts:{total:0,like:0,comment:0,feedback:0}});
case'ws_letters_drafts':return result({items:qaDraft&&(!rpcArgs.p_id||rpcArgs.p_id===qaDraft.id)?[qaDraft]:[],total:qaDraft?1:0});
case'ws_letters_draft_delete':window.__qaDeleteCalls.push({id:rpcArgs.p_id,revision:rpcArgs.p_revision});if(window.__qaDeleteMode==='conflict')return result(null,{code:'40001',message:'Synthetic conflict'});if(window.__qaDeleteMode==='false')return result({deleted:false});if(!qaDraft||rpcArgs.p_id!==qaDraft.id||rpcArgs.p_revision!==qaDraft.revision)return result(null,{code:'42501'});qaDraft=null;return result({deleted:true});
case'ws_comments_list':return result({enabled:true,visible_count:1,items:rpcArgs.p_root_id?[]:[{...qaComment}],total:rpcArgs.p_root_id?0:1});
case'ws_owner_comment_states':return result((rpcArgs.p_ids||[]).map(post_id=>({post_id,enabled:true})));""")
OUT=QA_ROOT/'qa-output'; OUT.mkdir(exist_ok=True)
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

def check_appearance(p,width):
    p.evaluate("WSEdition.set('atelier')")
    p.set_viewport_size({'width':width,'height':740 if width<800 else 900})
    p.locator('#theme').click()
    dlg=p.locator('#at-settings-dialog[open]')
    dlg.locator('[data-ws-palette="auto"]').wait_for()
    check(f'appearance/{width} all four palette choices',dlg.locator('[data-ws-palette]').count()==4)
    dlg.locator('[data-choice="theme:light"]').click()
    dlg.locator('[data-choice="season:christmas"]').click()
    wait(p,"()=>document.documentElement.dataset.season==='christmas'")
    dlg.locator('[data-ws-palette="auto"]').click()
    color=lambda:p.evaluate("()=>getComputedStyle(document.querySelector('#main')).getPropertyValue('--bg').trim()")
    check(f'appearance/{width} auto Christmas palette',color()=='#f7f1e4')
    for palette,bg in [('a','#f3f6f7'),('b','#f8f3e9'),('c','#f2f4ea')]:
        dlg.locator(f'[data-ws-palette="{palette}"]').click()
        check(f'appearance/{width} manual {palette} retains season',color()==bg and p.locator('html').get_attribute('data-season')=='christmas')
    dlg.locator('[data-choice="theme:dark"]').click()
    check(f'appearance/{width} dark palette',color()=='#1a1e1b')
    dlg.locator('[data-choice="theme:light"]').click()
    fit=dlg.evaluate("""e=>({h:e.scrollHeight,client:e.clientHeight,w:e.scrollWidth,cw:e.clientWidth})""")
    check(f'appearance/{width} no horizontal overflow',fit['w']<=fit['cw']+1)
    check(f'appearance/{width} compact vertical fit',fit['h']<=fit['client']+2)
    snow=dlg.locator('input[role="switch"]')
    snow.click();wait(p,"()=>document.documentElement.dataset.wsChSnow==='off'")
    check(f'appearance/{width} switch off',not snow.is_checked())
    snow.click();wait(p,"()=>document.documentElement.dataset.wsChSnow==='on'")
    dlg.locator('[data-choice="season:classic"]').click()
    dlg.locator('[data-close]').click()
    check(f'appearance/{width} manual preference persisted',p.evaluate("localStorage.getItem('ws-atelier-palette-v1')")=='c')
    p.reload(wait_until='load')
    check(f'appearance/{width} reload palette',p.locator('html').get_attribute('data-ws-atelier-palette')=='c')
    for route in ['photography','collection','about']:
        p.locator(f'#nav a[href="#{route}"]').click()
        p.locator(f'#nav a[href="#{route}"][aria-current="page"]').wait_for()
        p.evaluate("()=>Promise.all(document.querySelector('#main').getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{})))")
        size=p.evaluate("()=>({h:document.documentElement.scrollHeight,v:innerHeight,w:document.documentElement.scrollWidth,vw:innerWidth,parts:[...document.body.children].filter(e=>e.getBoundingClientRect().height>0&&getComputedStyle(e).position!=='fixed').map(e=>({tag:e.tagName,id:e.id,cls:e.className,h:Math.round(e.getBoundingClientRect().height),bottom:Math.round(e.getBoundingClientRect().bottom+scrollY)}))})")
        print('SHORT_GEOMETRY',route,width,json.dumps(size),flush=True)
        check(f'short page/{route}/{width} no horizontal overflow',size['w']<=size['vw']+2)
        check(f'short page/{route}/{width} single screen',size['h']<=size['v']+2)
        check(f'short page/{route}/{width} content and footer actions retained',p.locator('#main .page-intro').is_visible() and p.locator('#footer .ws-site-snow').is_visible() and p.locator('#footer .notes-entry').is_visible())
    p.locator('#footer .notes-entry').click()
    d=p.locator('dialog.notes-dialog[open]')
    check('feedback choices consolidated',d.locator('input[name="notes-category"]').count()==3 and d.locator('input[value="suggestion"]').count()==1 and d.locator('input[value="design"]').count()==0)
    p.keyboard.press('Escape')
def friend_corner(p):
    p.locator('.ws-identity').click()
    # Current Friends button opens the corner directly when Letters is enabled.
    p.locator('.pv-dialog[open] .pv-corner-nav').wait_for(timeout=8000)
    return p.locator('.pv-dialog[open]')
def check_friend_b(p):
    d=friend_corner(p)
    check('exit visible button',d.locator('.pv-exit').is_visible())
    d.locator('.pv-profile-edit').click()
    d.locator('.pv-avatar-picker').wait_for()
    check('avatar grid collapsed',d.locator('.pv-avatars').is_hidden())
    d.locator('.pv-avatar-picker summary').click()
    check('avatar options remain',d.locator('.pv-avatar-choice:visible').count()>1)
    d.locator('.pv-avatar-picker summary').click()
    d.get_by_role('button',name='← 我的一隅').click()
    d.locator('.pv-corner-entry').filter(has_text='消息').click()
    d.locator('.pv-navrow').filter(has_text='评论通知').click()
    inbox=p.locator('dialog.ws-c-inbox[open]')
    inbox.wait_for()
    inbox.locator('.ws-c-inbox-body').get_by_text('暂时没有评论通知。',exact=True).wait_for()
    check('messages retained beneath child inbox',d.is_visible())
    inbox.locator('.ws-head button').click()
    check('close inbox returns messages',d.locator('.pv-title').inner_text()=='消息')
    d.get_by_role('button',name='← 我的一隅').click()
    d.locator('.pv-corner-entry').filter(has_text='足迹').click()
    d.locator('.pv-tab').filter(has_text='喜欢').click()
    d.locator('.pv-navrow').filter(has_text='QA_PUBLIC_FRAGMENT').click()
    p.locator('dialog.ws-entry-detail[open]').wait_for()
    p.locator('dialog.ws-entry-detail[open] .ws-head .ws-btn').last.click()
    check('timeline filter restored on reader close',d.locator('.pv-tab[aria-selected="true"]').inner_text()=='喜欢')
    d.locator('.pv-close').last.click()
def check_owner_b(p):
    p.locator('.ws-identity').click()
    p.get_by_role('button',name='进入 Studio',exact=True).click()
    p.locator('.ws-side-nav').get_by_text('内容管理',exact=True).click()
    row=p.locator('.ws-row').filter(has_text='QA_PUBLIC_FRAGMENT')
    row.get_by_role('button',name='喜欢名单',exact=True).click()
    d=p.locator('dialog.ws-owner-likes[open]')
    d.wait_for()
    check('owner likes uses shared light surface',d.evaluate("e=>{const p=document.querySelector('dialog.ws-full .ws-side');return !!p&&getComputedStyle(e).backgroundColor===getComputedStyle(p).backgroundColor&&getComputedStyle(e).color===getComputedStyle(p).color}"))
    d.locator('.ws-head button').click()
    row.get_by_role('button',name='评论管理',exact=True).click()
    detail=p.locator('dialog.ws-entry-detail[open]')
    summary=detail.locator('.ws-c-manage summary').first
    summary.wait_for()
    summary.scroll_into_view_if_needed()
    xy=lambda:summary.evaluate("e=>[e.offsetLeft,e.offsetTop,e.parentElement.getBoundingClientRect().width,e.parentElement.getBoundingClientRect().height]")
    before=xy();summary.click()
    check('comment management trigger stays stable',all(abs(a-b)<=1 for a,b in zip(before,xy())))
    check('comment management actions retained',detail.locator('.ws-c-manage[open] .ws-c-manage-options button:visible').count()==4)
    detail.locator('.ws-head .ws-btn').last.click()
    p.locator('.ws-side-nav').get_by_text('回声',exact=False).click()
    p.locator('[data-obs-tab="messages"]').click()
    p.locator('.obs-message-row').filter(has_text='QA_ACTIVE').wait_for()
    check('cancelled like hidden but active displayed',p.locator('.obs-message-row').filter(has_text='QA_CANCELLED').count()==0)
    p.locator('.ws-side-bottom').get_by_text('返回网站',exact=True).click()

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
                            p.locator('#nav a[href="#home"]').click()
                            check_friend_b(p)
                    if tag=='candidate' and role=='visitor':
                        check_footer(p,req,width)
                        check_appearance(p,width)
                    if tag=='candidate' and role=='owner':
                        check_studio(p)
                        p.locator('.ws-side-bottom').get_by_text('返回网站',exact=True).click()
                        check_delete(p,role)
                        p.locator('#nav a[href="#home"]').click()
                        check_owner_b(p)
                except Exception as e:errors.append(f'{tag}/{role}/{width}: {traceback.format_exc()}')
                finally:
                    if c:c.close()
    browser.close()
report={'scope':'Exact baseline/candidate in Chromium with intercepted requests and fictional SDK. Timings are isolated diagnostic samples, not production performance.','checks':len(checks),'passed':sum(r['pass'] for r in checks),'failures':[r['name'] for r in checks if not r['pass']],'errors':errors,'timings':timings,'details':checks}
(OUT/'v0104-a1-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2),flush=True)
if errors or report['failures']:raise SystemExit(1)

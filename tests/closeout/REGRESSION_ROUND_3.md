# V0.9.1 closeout — regression round 3

Source HEAD: 1031f44a232be5bb4525c0979cb80c98385de6fa. Main: 7034e1bc5a47b67d14570e105db9c9e7bad70956 (observed before test). Date: 2026-12-09. This evidence is not a release artifact.

## Actual executed results

| Area | Result | Boundaries |
|---|---|---|
| F22 media deletion | 13/13 | Isolated test database, synthetic metadata and draft; no actual Storage object transfer |
| F26 release notice | 6/6 | Isolated test database, synthetic friend and temporary release notice; expiry simulated by adjusting only the synthetic friend row |
| F27/F28 feedback and owner messages | 12/12 | Isolated test database, synthetic feedback and notes; single-category mark read, deletion and rate-limit retention |
| F24 correspondence status | 16/16 | Chromium 144.0.7559.96, exact extracted display expression, eight synthetic cases in both languages |
| F25 sound controls | 18/18 | Chromium 144.0.7559.96, exact extracted syncSound function with two synthetic buttons and mock sound/preferences |

All DB tests used BEGIN/ROLLBACK in Whistling-Snow-Test only. No production SQL. No data from real posts, letters, feedback or credentials was exported. Fixtures generated random tokens internally. F27/F28 first attempt rejected duplicate synthetic credential hashes (unique constraint); transaction failed, corrected independent credential hash and reran successfully. This was a fixture defect, not a change to the app.

### F22 assertion groups

1–2 anon reserve/finish denied; 3 authenticated test owner verified; 4 fresh upload protected; 5 linked draft protected; 6 finish before reservation denied; 7 reserve returns matching path; 8 reservation retry; 9 pending asset attachment rejected; 10 finish after reservation and absent object; 11 repeat finish returns missing; 12 protected metadata preserved; 13 deleted row absent.

### F26 assertion groups

1 active version offered; 2 deferred notice hidden; 3 persistent snooze of approximately 24h without acknowledging release; 4 expired snooze permits notice; 5 acknowledging hides notice; 6 persistent acknowledgement clears snooze. Singleton release notice was temporarily changed only inside the rolled-back test transaction.

### F27/F28 assertion groups

1 synthetic feedback created; 2 visitor message fixture exists; 3 test owner verified; 4 single feedback marked read; 5 only feedback count decrements, likes/comments unchanged; 6 repeated read changes zero; 7 ambiguous non-bulk all-category request denied; 8 active and archived feedback deleted together; 9 retry deletes zero; 10 cascade removes synthetic threads/messages/private notes; 11 rate event retained; 12 recreating the deleted ID rejected as rate_limited. No broad update of existing feedback or notification rows.

## Reproducible browser fragment test

Install/use existing Python Playwright and Chromium locally. No network is necessary. The two fragments below were compared verbatim against the pinned source via GitHub file retrieval: private-letters.js blob 83f62a6dabcdb7791488b2d70a59c446716395f5; tree.js blob 324c026d3aa9f382461b331001470e13ea099e02. Both exact substring comparisons returned true.

```python
from playwright.sync_api import sync_playwright

SYNC = """function syncSound(){const on=P.resolve().sound;if(!on)S?.silence();const hint=main.querySelector('.dec-silent-hint');if(hint)hint.hidden=!on;for(const b of main.querySelectorAll('[data-action=sound]')){b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=S?.available()?(on?t('开','On'):t('关','Off')):t('不可用','Unavailable')}}"""
STATUS = """row.pending?tr('寄送中','Sending'):unread?tr('待拆阅','Unopened'):row.sender===role()?tr('已寄出','Sent'):row.sender&&['owner','friend'].includes(row.sender)?tr('已拆阅','Opened'):tr('往来信件','Correspondence')"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    page=b.new_page()
    page.route('**/*',lambda route:route.abort())
    page.set_content('<main><button data-action="sound"><span></span></button><button data-action="sound"><span></span></button><p class="dec-silent-hint" hidden></p></main>')
    sound=page.evaluate("""(src)=>{const main=document.querySelector('main');let sound=false,available=true,zh=true,silence=0;const P={resolve:()=>({sound})},S={available:()=>available,silence:()=>silence++},t=(a,b)=>zh?a:b;const sync=eval('('+src+')');const checks=[];for(const [on,av,lang] of [[false,true,true],[true,true,true],[true,true,false],[false,true,false],[false,false,true],[false,false,false]]){sound=on;available=av;zh=lang;const before=silence;sync();const expected=!av?t('不可用','Unavailable'):on?t('开','On'):t('关','Off');checks.push([...main.querySelectorAll('[data-action=sound]')].every(b=>b.getAttribute('aria-pressed')===String(on)&&b.querySelector('span').textContent===expected),main.querySelector('.dec-silent-hint').hidden===!on,silence-before===(on?0:1));}return checks}""",SYNC)
    status=page.evaluate("""(src)=>{const cases=[['owner',true,true,'friend','寄送中','Sending'],['friend',false,true,'owner','待拆阅','Unopened'],['owner',false,false,'owner','已寄出','Sent'],['friend',false,false,'friend','已寄出','Sent'],['owner',false,false,'friend','已拆阅','Opened'],['friend',false,false,'owner','已拆阅','Opened'],['owner',false,false,null,'往来信件','Correspondence'],['friend',false,false,'unknown','往来信件','Correspondence']];return cases.flatMap(([actor,pending,unread,sender,zh,en])=>[true,false].map(lang=>{const row={pending,sender},role=()=>actor,tr=(a,b)=>lang?a:b;return eval(src)===(lang?zh:en)}))}""",STATUS)
    assert len(sound)==18 and all(sound)
    assert len(status)==16 and all(status)
    print(b.version,'F25 18/18; F24 16/16')
    b.close()
```

## RC gates still open

Git ls-remote was retried with GIT_TERMINAL_PROMPT=0 and a 12-second command timeout. It failed immediately: Could not resolve host github.com. Node, Chromium and Python Playwright are installed locally. GitHub connector read access still works. Full checkout and full-site browser execution remain blocked in this runtime, not replaced by the extracted-fragment tests. No Web Audio playback, real storage upload/deletion, complete letter workflow, integrated browser sign-in, full CSS/theme/mobile or legacy regression is claimed. Test/production separation must be confirmed before networking. No application runtime change is justified by these passing tests. No RC freeze, no production deployment, no merge or new feature. Prior test report remains historical evidence; this round does not rerun every prior assertion. Keep tests/closeout outside the website distribution package.

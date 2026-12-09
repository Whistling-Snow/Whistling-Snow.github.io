/* Winter Observatory — authenticated, range-scoped statistics. */
(()=>{'use strict';
window.WhistlingSnowModules.observatory=function(ctx){
 const tr=ctx.tr, el=ctx.el, btn=ctx.btn;
 const number=v=>Number(v||0).toLocaleString(document.documentElement.lang);
 const time=v=>v==null?'—':number(Math.round(v))+' '+tr('秒','s');
 const date=d=>String(d).slice(5).replace('-','/');
 const svg=(tag,attrs={})=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n};
 function heading(box,title,sub){box.append(el('h3',title));if(sub)box.append(el('p',sub,'obs-note'));return box}
 function block(title,sub){return heading(el('section',null,'obs-block'),title,sub)}
 function empty(box,msg){box.append(el('p',msg||tr('暂无记录。','No records yet.'),'obs-empty'))}
 function metric(label,value,note){const b=el('div',null,'obs-metric');b.append(el('span',label),el('strong',value),el('small',note||''));return b}
 function metrics(items){const b=el('div',null,'obs-metrics');for(const item of items)b.append(metric(...item));return b}
 function tableRow(label,value,extra){const r=el('div',null,'obs-row'),l=el('div',null,'obs-row-label');l.append(el('strong',label));if(extra)l.append(el('small',extra));r.append(l,el('span',value,'obs-value'));return r}
 function series(data,key,title,unit){
  const box=el('div',null,'obs-chart'), detail=el('p',tr('选择日期查看数值。','Select a date to inspect.'),'obs-chart-detail');
  const rows=(data||[]).map(d=>({date:d.date,value:d[key]==null?null:Number(d[key])}));
  const known=rows.filter(d=>d.value!=null&&Number.isFinite(d.value));
  if(!known.length){empty(box,tr('暂无可绘制的数据。','No chart data yet.'));return box}
  const w=680,h=214,L=36,R=16,T=14,B=36,plotH=h-T-B,plotW=w-L-R;
  const max=Math.max(1,...known.map(d=>d.value));const step=Math.max(1,Math.ceil(max/4));const top=step*4;
  const x=i=>L+(rows.length===1?plotW/2:i*plotW/(rows.length-1)), y=v=>T+plotH-v/top*plotH;
  const chart=svg('svg',{viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':title});
  const defs=svg('defs'),gid='obs-'+Math.random().toString(36).slice(2),grad=svg('linearGradient',{id:gid,x1:0,y1:0,x2:0,y2:1});
  grad.append(svg('stop',{offset:'0%','stop-color':'#bdd9eb','stop-opacity':'.78'}),svg('stop',{offset:'100%','stop-color':'#7599b5','stop-opacity':'.05'}));defs.append(grad);chart.append(defs);
  for(let j=0;j<=4;j++){const v=j*step,yy=y(v),label=svg('text',{x:L-7,y:yy+4,'text-anchor':'end',class:'obs-axis'});label.textContent=number(v);chart.append(svg('line',{x1:L,y1:yy,x2:w-R,y2:yy,class:'obs-gridline'}),label)}
  let group=[];function drawGroup(){if(!group.length)return;let path=`M${group[0].x} ${group[0].y}`;for(let i=1;i<group.length;i++){const a=group[i-1],b=group[i],mid=(a.x+b.x)/2;path+=` C${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}`;}if(group.length>1){chart.append(svg('path',{d:path+` L${group.at(-1).x} ${y(0)} L${group[0].x} ${y(0)} Z`,fill:`url(#${gid})`}),svg('path',{d:path,class:'obs-curve',fill:'none'}))}for(const p of group){if(group.length<=14||p.i===rows.length-1)chart.append(svg('circle',{cx:p.x,cy:p.y,r:3,class:'obs-dot'}))}group=[]}
  rows.forEach((d,i)=>{if(d.value==null){drawGroup();return}group.push({x:x(i),y:y(d.value),i})});drawGroup();
  const ticks=new Set([0,rows.length-1]);for(let i=1;i<6;i++)ticks.add(Math.round(i*(rows.length-1)/6));for(const i of ticks){const t=svg('text',{x:x(i),y:h-12,class:'obs-axis','text-anchor':i===0?'start':i===rows.length-1?'end':'middle'});t.textContent=date(rows[i].date);chart.append(t)}
  const cursor=svg('line',{x1:0,y1:T,x2:0,y2:y(0),class:'obs-cursor',visibility:'hidden'});chart.append(cursor);function select(i){const d=rows[i];cursor.setAttribute('x1',x(i));cursor.setAttribute('x2',x(i));cursor.setAttribute('visibility','visible');detail.textContent=d.date+' · '+(d.value==null?tr('未采集 / 未知','Not collected / unknown'):number(d.value)+' '+unit)}
  function indexAt(e){const point=chart.createSVGPoint();point.x=e.clientX;point.y=e.clientY;const matrix=chart.getScreenCTM();const xx=matrix?point.matrixTransform(matrix.inverse()).x:L;return Math.max(0,Math.min(rows.length-1,Math.round((xx-L)/plotW*(rows.length-1))))}chart.addEventListener('pointermove',e=>{select(indexAt(e))});
  const choose=el('input');choose.type='range';choose.min='0';choose.max=String(rows.length-1);choose.value=choose.max;choose.setAttribute('aria-label',tr('选择统计日期','Select statistics date'));choose.addEventListener('input',()=>select(Number(choose.value)));chart.addEventListener('click',e=>{choose.value=String(indexAt(e));select(Number(choose.value))});box.append(chart,choose,detail);select(rows.length-1);return box;
 }
 function frost(rows,key){
  const box=el('div',null,'obs-frost'),start=window.WhistlingSnowModules.config.analyticsStartDate;
  const value=r=>r[key]==null||(start&&r.date<start&&Number(r[key])===0)?null:r[key];
  const max=Math.max(1,...rows.map(r=>Number(value(r)||0))),short=rows.length<=7;
  const level=v=>v==null?'unknown':String(v===0?0:Math.min(4,Math.ceil(v/max*4)));
  const grid=el('div',null,'obs-frost-grid '+(short?'obs-frost-week':'obs-frost-calendar'));
  const lead=short?0:rows.length?((new Date(rows[0].date+'T00:00:00Z').getUTCDay()+6)%7):0;
  const cols=short?Math.max(1,rows.length):Math.max(1,Math.ceil((rows.length+lead)/7));
  grid.style.gridTemplateColumns=`repeat(${cols},var(--obs-tile))`;
  const range=el('p',rows.length?rows[0].date+' — '+rows.at(-1).date:'','obs-frost-range');
  const detail=el('p',tr('选择霜纹查看日期。','Select a tile for its date.'),'obs-note obs-frost-detail');detail.setAttribute('role','status');
  for(let i=0;i<lead;i++)grid.append(el('span'));
  const label=v=>v==null?tr('未采集 / 未知','Not collected / unknown'):number(v);
  for(const [i,r] of rows.entries()){const v=value(r),b=btn('',()=>{detail.textContent=r.date+' · '+label(v);grid.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});b.className='obs-frost-cell';b.dataset.level=level(v);b.title=r.date+' · '+label(v);b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed','false');grid.append(b)}
  const canvas=el('div',null,'obs-frost-scroll'),frame=el('div',null,'obs-frost-frame');
  if(!short){const weekdays=el('div',null,'obs-frost-weekdays');for(const day of (tr('一,二,三,四,五,六,日','M,T,W,T,F,S,S').split(',')))weekdays.append(el('span',day));frame.append(weekdays)}
  const content=el('div',null,'obs-frost-content');content.append(grid);
  if(short){const labels=el('div',null,'obs-frost-dates');labels.style.gridTemplateColumns=grid.style.gridTemplateColumns;for(const r of rows)labels.append(el('span',date(r.date)));content.append(labels)}
  frame.append(content);canvas.append(frame);
  const legend=el('div',null,'obs-frost-legend');for(const [lv,txt] of [['unknown',tr('未采集','Unknown')],['0',tr('零','Zero')],['1',tr('较少','Less')],['2',''],['3',''],['4',tr('较多','More')]]){const item=el('span',null,'obs-frost-key'),tile=el('i',null,'obs-frost-cell');tile.dataset.level=lv;item.append(tile);if(txt)item.append(el('span',txt));legend.append(item)}
  box.append(range,canvas,legend,detail);return box;
 }
 function ranked(rows,name,key,unit){const wrap=el('div',null,'obs-rank'),max=Math.max(1,...rows.map(r=>Number(r[key]||0)));if(!rows.length){empty(wrap);return wrap}for(const r of rows){const line=el('div',null,'obs-rank-item'),track=el('div',null,'obs-rank-track'),fill=el('i');fill.style.width=(100*Number(r[key]||0)/max)+'%';track.append(fill);line.append(tableRow(name(r),number(r[key])+' '+unit),track);wrap.append(line)}return wrap}
 async function inbox(panel,token){
  const root=panel();root.className='obs-root';root.closest('.ws-work').classList.add('obs-work');
  const active=()=>ctx.owner&&ctx.dialog.open&&ctx.studioRun===token&&root.isConnected;
  let tab='overview',days=7,offset=0,seq=0;
  const nav=el('div',null,'obs-tabs'),range=el('div',null,'obs-range'),viewport=el('div',null,'obs-body'),toolbar=el('div',null,'obs-toolbar');
  const tabs=[['overview',tr('总览','Overview')],['messages',tr('消息','Messages')],['footprints',tr('足迹','Footprints')],['feedback',tr('反馈','Feedback')]];
  for(const [id,label] of tabs){const b=btn(label,()=>{tab=id;offset=0;draw()});b.dataset.obsTab=id;nav.append(b)}
  for(const d of [7,30,90]){const b=btn(d+' '+tr('天','days'),()=>{days=d;draw()});b.dataset.obsDays=String(d);range.append(b)}
  const refresh=btn(tr('刷新','Refresh'),()=>draw());const progress=el('p','','obs-progress');progress.setAttribute('role','status');toolbar.append(nav,range,refresh);const privateLinks=el('div',null,'obs-actions');if(ctx.openCommentNotices)privateLinks.append(btn(tr('评论通知','Comment notifications'),ctx.openCommentNotices));if(ctx.openLetters)privateLinks.append(btn(tr('查看未拆书信 ↗','Unopened letters ↗'),ctx.openLetters));root.append(toolbar,privateLinks,progress,viewport);const cache=new Map(),last=new Map();let shown=null;
  const readIds=new Set(),pendingIds=new Set();let watch=null,visibleAgain=null,countSeq=0;
  function stopWatch(){watch?.disconnect();watch=null;if(visibleAgain){document.removeEventListener('visibilitychange',visibleAgain);visibleAgain=null}}
  ctx.dialog.addEventListener('close',stopWatch,{once:true});
  function notifications(box,d,compact=false){if(!d.items.length)empty(box,tr('暂无消息。','No messages yet.'));for(const n of d.items){const read=n.read_at||readIds.has(n.id);const r=tableRow((n.friend_name||'')+(n.event_type==='like'?tr(' 喜欢了你的动态',' liked your entry'):' · '+n.event_type),read?tr('已读','Read'):tr('未读','Unread'),(n.post_title||tr('无标题','Untitled'))+' · '+new Date(n.created_at).toLocaleString()+(n.currently_liked===false?tr(' · 已取消喜欢',' · Unliked'):''));r.dataset.notificationId=n.id;r.dataset.notificationUnread=read?'0':'1';r.dataset.notificationAutoRead=n.event_type==='like'?'1':'0';box.append(r)}}
  async function refreshCounts(){const run=++countSeq;try{const d=await ctx.call('ws_owner_notifications',{p_limit:1,p_offset:0});if(!active()||run!==countSeq)return;for(const view of new Set([...cache.values(),...last.values()]))for(const n of view.querySelectorAll('[data-notification-count]'))n.textContent=(n.dataset.notificationCount==='label'?tr('未读 ','Unread '):'')+number(d.unread_count)}catch{}}
  async function markVisible(ids){ids=ids.filter(id=>!readIds.has(id)&&!pendingIds.has(id));if(!ids.length||!active()||document.hidden)return;ids.forEach(id=>pendingIds.add(id));try{await ctx.call('ws_owner_notifications_read',{p_ids:ids,p_all:false});if(!active())return;ids.forEach(id=>readIds.add(id));for(const view of new Set([...cache.values(),...last.values()]))for(const row of view.querySelectorAll('[data-notification-id]'))if(readIds.has(row.dataset.notificationId)){row.dataset.notificationUnread='0';row.lastChild.textContent=tr('已读','Read')}ctx.refreshUnread();refreshCounts()}catch{/* leave unread; retry on a later visible view or refresh */}finally{ids.forEach(id=>pendingIds.delete(id))}}
  function observeVisible(view){stopWatch();if(!view||!active()||!view.isConnected||view.inert||!['overview','messages'].includes(tab))return;const rows=[...view.querySelectorAll('[data-notification-unread="1"][data-notification-auto-read="1"]')];if(!rows.length)return;const valid=()=>active()&&view.isConnected&&shown===view&&!view.inert&&!document.hidden&&['overview','messages'].includes(tab);if(typeof IntersectionObserver!=='function')return;watch=new IntersectionObserver(entries=>{if(!active()){stopWatch();return}if(!valid())return;const ids=entries.filter(e=>e.isIntersecting&&e.intersectionRatio>=.6).map(e=>e.target.dataset.notificationId);markVisible(ids)},{root:ctx.dialog,threshold:.6});rows.forEach(r=>watch.observe(r));visibleAgain=()=>{if(!active()){stopWatch();return}if(valid()){rows.forEach(r=>{watch?.unobserve(r);if(r.dataset.notificationUnread==='1')watch?.observe(r)})}};document.addEventListener('visibilitychange',visibleAgain)}
  const get=(name,args)=>ctx.call(name,args).then(data=>({ok:true,data}),()=>({ok:false}));
  function showError(box){empty(box,tr('读取失败，请刷新重试。','Unable to load. Refresh to retry.'))}
  function analyticsRows(d){const start=window.WhistlingSnowModules.config.analyticsStartDate;return d.daily.map(r=>({...r,pv:start&&r.date>=start?r.pv:(r.pv||r.uv||r.post_views||r.tool_views)?r.pv:null}))}
  async function draw(){stopWatch();const run=++seq,t=tab,key=t==='messages'?t+':'+offset:t==='feedback'?t:t+':'+days;for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.obsTab===tab));for(const b of range.children)b.setAttribute('aria-pressed',String(Number(b.dataset.obsDays)===days));range.hidden=!['overview','footprints'].includes(tab);const valid=()=>active()&&run===seq;const scroller=ctx.dialog;const scroll=scroller.scrollTop;const prior=cache.get(key)||last.get(t);if(prior){if(shown!==prior){viewport.replaceChildren(prior);shown=prior}prior.inert=cache.get(key)!==prior;progress.textContent=prior.inert?tr('正在切换统计范围 · 暂显示上一范围','Switching range · showing previous range'):tr('正在更新…','Updating…')}else{const skeleton=el('div',null,'obs-skeleton');skeleton.setAttribute('aria-hidden','true');for(let i=0;i<4;i++)skeleton.append(el('span'));viewport.replaceChildren(skeleton);shown=null;progress.textContent=tr('正在读取观测记录…','Reading observations…')}const body=el('div',null,'obs-view');let failed=false;const commit=()=>{if(!valid())return;if(failed&&prior){prior.inert=cache.get(key)!==prior;progress.textContent=tr('读取失败 · 保留上次数据，请重试','Update failed · previous data retained; retry');observeVisible(prior);return;}body.inert=false;const oldHistory=prior?.querySelector('.obs-history');if(oldHistory?.open&&body.querySelector('.obs-history'))body.querySelector('.obs-history').open=true;cache.set(key,body);last.set(t,body);viewport.replaceChildren(body);shown=body;progress.textContent='';scroller.scrollTop=scroll;observeVisible(body)};
   try {
   if(t==='messages'){
    const result=await get('ws_owner_notifications',{p_limit:30,p_offset:offset});if(!valid())return;body.replaceChildren();const b=block(tr('互动消息','Interaction messages'));body.append(b);const feedback=await get('ws_owner_feedback_list',{p_limit:1});if(!valid())return;if(feedback.ok&&feedback.data?.unread_count!=null)b.append(btn(tr('未读来信 ','Unread notes ')+number(feedback.data.unread_count),()=>{tab='feedback';draw()}));if(!result.ok){failed=true;return showError(b)};const d=result.data;const unread=el('p',tr('未读 ','Unread ')+number(d.unread_count),'obs-note');unread.dataset.notificationCount='label';b.append(unread,el('p',tr('显示到屏幕上的消息自动标为已读。','Messages are marked read when visible.'),'obs-note'));notifications(b,d);const pager=el('div',null,'obs-actions');if(offset)pager.append(btn(tr('上一页','Previous'),()=>{offset=Math.max(0,offset-30);draw()}));if(offset+d.items.length<d.total_count)pager.append(btn(tr('下一页','Next'),()=>{offset+=30;draw()}));b.append(pager);return;
   }
   if(t==='feedback'){if(prior){prior.inert=false;progress.textContent='';prior.wsRefresh?.();return;}const b=el('section',null,'obs-block notes-admin');body.append(b);commit();body.wsRefresh=window.WhistlingSnowModules.ownerNotes(ctx,b,()=>active()&&tab==='feedback'&&b.isConnected);return;}
   const [snow,analytics,notes,lifetime]=await Promise.all([t==='overview'?get('ws_owner_snowflake_stats',{p_days:days}):Promise.resolve(null),get('ws_owner_analytics',{p_days:days}),t==='overview'?get('ws_owner_notifications',{p_limit:5,p_offset:0}):Promise.resolve(null),t==='overview'?get('ws_owner_interaction_totals',{}):Promise.resolve(null)]);if(!valid())return;body.replaceChildren();
   const a=analytics.ok&&analytics.data?.today&&Array.isArray(analytics.data.daily)?analytics.data:null;
   const s=snow?.ok&&snow.data?.totals?snow.data:null;if(t==='overview'&&!s&&!a&&!notes?.ok&&!lifetime?.ok)failed=true;
   const launch=window.WhistlingSnowModules.config.analyticsStartDate;const todayKnown=a&&(launch&&a.end_date>=launch||a.today.pv||a.today.uv||a.today.post_views||a.today.tool_views);
   if(t==='overview'){
    const rows=(s?.daily||[]).slice().sort((a,b)=>a.date.localeCompare(b.date));const today=rows.find(r=>r.date===a?.end_date)||rows.at(-1);
    body.append(metrics([[tr('今日落雪','Snow today'),s&&today?number(today.total):'—',tr('片雪花','snowflakes')],[tr('周期落雪','Period snow'),s?number(s.totals.total):'—',days+' '+tr('天内雪花 · 非历史累计','day snowflakes · selected period')],[tr('未读互动','Unread interactions'),notes?.ok?number(notes.data.unread_count):'—'],[tr('今日访问','Page views today'),todayKnown?number(a.today.pv):'—',tr('页面打开、刷新与栏目切换','Opens, reloads and section changes')]]));
    body.querySelectorAll('.obs-metric')[2].querySelector('strong').dataset.notificationCount='number';const life=lifetime?.ok&&lifetime.data?.snow_total!=null?lifetime.data:null;body.append(metrics([[tr('累计落雪','All-time snow'),life?number(life.snow_total):'—',tr('现存雪花记录','Retained snow records')],[tr('当前喜欢','Current likes'),life?number(life.current_likes):'—',tr('现存点赞，非历史累计','Active likes, not historical total')],[tr('互动朋友','Friends with likes'),life?number(life.friends_with_likes):'—',tr('有现存点赞的朋友','Friends with active likes')]]));
    const graph=block(tr('积雪曲线','Snowfall curve'),days+' '+tr('天内收到的雪花 · 每日数量','days of snowflakes · daily counts'));body.append(graph);if(s)graph.append(series(rows,'total',tr('每日雪花','Daily snowflakes'),tr('片','flakes')));else showError(graph);
    const cols=el('div',null,'obs-columns'),recent=block(tr('最近的回声','Recent echoes')),rank=block(tr('按动态统计','Snow by entry'),tr('仅统计雪花，按所选周期排序。','Snowflakes only, within selected period.'));cols.append(recent,rank);body.append(cols);if(notes?.ok){notifications(recent,notes.data,true);recent.append(btn(tr('查看全部消息','View all messages'),()=>{tab='messages';offset=0;draw()}))}else showError(recent);if(s)rank.append(ranked((s.posts||[]).slice(0,10),r=>r.title||tr('无标题','Untitled'),'count',tr('片','flakes')));else showError(rank);
    const history=el('details',null,'obs-block obs-history');history.append(el('summary',tr('霜纹 · 历史明细','Frost · history')));if(s){history.append(el('p',tr('每格代表一天，深浅为本周期相对雪花量。','One tile per day; shade is relative to this period.'),'obs-note'),frost(rows,'total'));for(const r of rows)if(r.total)history.append(tableRow(r.date,number(r.total),tr('全站 ','Site ')+number(r.site)+' / '+tr('动态 ','Entries ')+number(r.posts)))}else showError(history);body.append(history);return;
   }
   if(!a){failed=true;const b=block(tr('足迹统计','Footprints'));body.append(b);showError(b);return}
   const start=window.WhistlingSnowModules.config.analyticsStartDate;
   body.append(metrics([[tr('今日页面访问','Page views today'),todayKnown?number(a.today.pv):'—'],[tr('今日访客数','Visitors today'),todayKnown?number(a.today.uv):'—',tr('按不同浏览器估算，非真实人数','Estimated distinct browsers, not people')],[tr('周期页面访问','Page views in period'),number(a.totals.pv)],[tr('周期访客人次','Visitor-days in period'),number(a.totals.visitor_days),tr('每天访客数相加，不跨日去重','Sum of daily visitors, not deduplicated across days')],[tr('平均停留时间','Avg. visible time'),time(a.totals.avg_seconds),number(a.totals.duration_samples)+' '+tr('份样本','samples')],[tr('动态阅读 / 工具打开','Reads / tool opens'),number(a.totals.post_views)+' / '+number(a.totals.tool_views)]]));
   const rows=analyticsRows(a),trend=block(tr('访问趋势','Visit trend'),tr('主站页面访问次数 · 不含工具和动态阅读','Website page views only · excludes tools and reads'));trend.append(series(rows,'pv',tr('主站每日访问次数','Daily website views'),tr('次','views')),el('p',start?tr('启用日期：','Enabled: ')+start:tr('正式采集起始日期尚未配置；无记录日期显示为未知。','Launch date not configured; days without records are unknown.'),'obs-note'));body.append(trend);
   const heat=block(tr('访问霜纹','Visit frost'),tr('按每日页面访问次数着色，未采集日期留空。','Daily page views; unknown dates left blank.'));heat.append(frost(rows,'pv'));body.append(heat);
   const cols=el('div',null,'obs-columns'),pages=block(tr('栏目访问','Sections')),posts=block(tr('动态阅读','Entry reads')),tools=block(tr('工具使用','Tools'));const names={home:tr('首页','Home'),journal:tr('文字','Journal'),photography:tr('影像','Photography'),collection:tr('收藏','Collection'),works:tr('作品','Works'),now:tr('此刻','Now'),about:tr('关于','About')};pages.append(ranked(a.pages||[],r=>names[r.target]||r.target,'pv',tr('次','views')));posts.append(ranked((a.posts||[]).slice(0,100),r=>r.title||tr('无标题','Untitled'),'views',tr('次','reads')));cols.append(pages,posts);body.append(cols,tools);if(!a.tools?.length)empty(tools);for(const r of a.tools||[])tools.append(tableRow(r.target==='course-planner'?tr('时序 Chronos.','Chronos.'):r.target,number(r.opens)+' '+tr('次打开','opens'),tr('访客人次 ','Visitor-days ')+number(r.visitor_days)+' · '+tr('平均停留 ','Avg. time ')+time(r.avg_seconds)));
   }catch(e){failed=true;if(!prior){body.replaceChildren();showError(body)}}finally{if(t!=='feedback')commit();}
  }
  await draw();
 }
 return Object.freeze({inbox});
};})();

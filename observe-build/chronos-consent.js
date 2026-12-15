/* Chronos Observe product adapter. No real DSN in this module. */
(function(root){
  'use strict';
  function mount(config){
    if(!config||config.enabled!==true||!config.dsn||!root.SnowObserveConsent||!root.SnowObserve||!root.SnowObserveSDK)return null;
    if(root.location.origin+root.location.pathname!==config.files?.[0])return null;
    const key='snow-observe:chronos:v1';
    const consent=root.SnowObserveConsent.create({
      key,storage:()=>root.localStorage,
      start:canSend=>root.SnowObserve.start({...config,canSend},root.SnowObserveSDK)
    });
    consent.sync();
    function attach(){
      const host=document.querySelector('.foot');
      if(!host||document.getElementById('chronos-observe-settings'))return;
      const detail=document.createElement('details');detail.id='chronos-observe-settings';
      const title=document.createElement('summary');title.textContent='错误监控与隐私';
      const text=document.createElement('p');text.textContent='默认关闭。自愿开启后，仅向 Sentry 欧洲节点发送错误类型、公开源码位置、版本及事件编号，用于排查故障。不发送课表、账号、备份、原始报错文本或操作记录；离线错误不补传。网络连接可能暴露 IP 等连接信息；Sentry 配置要求不存储 IP。关闭不会影响时序使用。此选择仅在当前浏览器保存。';
      const label=document.createElement('label'),toggle=document.createElement('input');
      toggle.type='checkbox';toggle.id='chronos-observe-opt-in';
      label.append(toggle,document.createTextNode(' 自愿开启错误监控'));
      const status=document.createElement('p');status.setAttribute('role','status');
      function refresh(result){
        toggle.checked=result.allowed;
        status.textContent=result.saved===false?'无法保存设置，本页已停止发送。请在其他已打开的时序页面检查设置。':result.allowed?(result.started?'已开启，可随时关闭。':'已选择开启，但监控初始化未成功。'):'已关闭，不发送错误。';
      }
      toggle.addEventListener('change',()=>refresh(consent.set(toggle.checked)));
      root.addEventListener('storage',e=>{if(e.key===key||e.key===null)refresh(consent.sync());});
      detail.append(title,text,label,status);host.append(detail);
      refresh(consent.sync());
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});else attach();
    return consent;
  }
  root.ChronosObserve=Object.freeze({mount});
})(globalThis);

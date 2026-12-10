/* Existing public client configuration; never place service-role credentials here. */
(()=>{'use strict';
 const modules=Object.create(null);
 Object.defineProperty(window,'WhistlingSnowModules',{value:modules,configurable:false,writable:false});
 const productionConfig={version:'0.10.0-journal-rc1',commentsEnabled:true,privateLettersEnabled:true,analyticsStartDate:'2026-12-08',url:'https://fiqovmuvvshygsvgjfjq.supabase.co',publishableKey:'sb_publishable_W2VHsuZ0JkrtfgGppu7EwQ_0jJF6VGH'};
 modules.config=Object.freeze(location.origin==='https://whistling-snow.github.io'?productionConfig:{...productionConfig,commentsEnabled:false,privateLettersEnabled:false,url:'https://example.invalid',publishableKey:'NOT_CONFIGURED'});
})();

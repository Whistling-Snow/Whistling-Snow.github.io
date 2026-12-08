/* Stage 2: api. Explicit dependency accessors keep runtime state private. */
(()=>{'use strict';
window.WhistlingSnowModules.api=function(ctx){
async function call(name,args={}){const {data,error}=await ctx.db.rpc(name,args);if(error)throw error;return data}
return Object.freeze({call});
};
})();

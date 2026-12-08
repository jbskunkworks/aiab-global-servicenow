(function process(request, response) {
    // Native operation requires_authentication=true; separate default-off gate.
    // Existing callback route/account unchanged.
    function fail(status,message){response.setStatus(status);return {error:message};}
    if(gs.getProperty('ai_in_a_box.feature.execution.service_read.enabled','false')!=='true')return fail(503,'Execution pilot is disabled');
    // Single preconfigured PDI pilot. Operator must explicitly configure this
    // same account in the backend adapter; no credential fallback happens here.
    if(gs.getUserName()!=='aiab_service'||!gs.hasRole('admin'))return fail(403,'Configured service account required');
    var account=new GlideRecordSecure('sys_user');
    if(!account.get(gs.getUserID())||account.getValue('identity_type')!=='machine'||['1','true'].indexOf(account.getValue('web_service_access_only'))<0)return fail(403,'Configured service account is not ready');
    var b=request.body&&request.body.data;
    if(!b||Object.prototype.toString.call(b)!=='[object Object]')return fail(400,'Invalid request');
    var allowed=['protocol','request_id','chat_id','tool_name','arguments','mode'];
    for(var key in b)if(!Object.prototype.hasOwnProperty.call(b,key)||allowed.indexOf(key)<0)return fail(400,'Unknown request field');
    if(b.protocol!==1||b.mode!=='service_account'||b.tool_name!=='read_incident'||typeof b.request_id!=='string'||typeof b.chat_id!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(b.request_id)||!/^[0-9a-f]{32}$/.test(b.chat_id))return fail(400,'Invalid service read binding');
    var args=b.arguments;
    if(!args||Object.prototype.toString.call(args)!=='[object Object]'||JSON.stringify(args).length>1024)return fail(400,'Invalid arguments');
    for(key in args)if(key!=='sys_id'||!Object.prototype.hasOwnProperty.call(args,key))return fail(400,'Only incident sys_id is supported');
    if(typeof args.sys_id!=='string'||!/^[0-9a-f]{32}$/.test(args.sys_id))return fail(400,'Invalid incident sys_id');
    var registry=new GlideRecord('u_ai_tool');registry.addQuery('u_name','read_incident');registry.setLimit(2);registry.query();if(!registry.next())return fail(403,'Read is not available');var registryId=registry.getUniqueValue(),registryRev=registry.getValue('sys_mod_count');if(registry.next())return fail(403,'Read is not available');var record;try{record=new CatalogPolicyAIAB().execute(registryId,registryRev,args);}catch(e){return fail(403,'Read is not available');}
    return {request_id:b.request_id,mode:'service_account',record:record};
})(request,response);
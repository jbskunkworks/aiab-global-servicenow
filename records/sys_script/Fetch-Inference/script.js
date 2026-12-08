(function executeRule(current, previous /*null when async*/ ) {
    var setPromptToJSON = function(prompt) {
        var messages = [{
            role: "system",
            content: "You are a helpful assistant."
        }, {
            role: "user",
            content: prompt
        }];
        try {
            var parsedPrompt = JSON.parse(prompt);
            if (Array.isArray(parsedPrompt)) {
                messages = parsedPrompt;
            }
            return messages;
        } catch (e) {
            return messages;
        }
    };
    
    var getActiveTools = function() {
        var included=String(current.getValue('u_tools_included')||'').split(',').filter(function(x){return /^[a-f0-9]{32}$/.test(x);});
        if(!included.length)return [];
        var original=String(gs.getUserID()),imp=new GlideImpersonate(),switched=false,index;
        if(imp.isImpersonating())throw 'Unsafe metadata identity';
        try{
            if(original!==requestingUserId){if(!imp.canImpersonate(requestingUserId))throw 'Requester unavailable';gs.getSession().onlineImpersonate(requestingUserId);switched=true;if(String(gs.getUserID())!==requestingUserId)throw 'Identity mismatch';}
            index=new CatalogPolicyAIAB().index(included);
        }finally{if(switched&&imp.isImpersonating())gs.getSession().onlineUnimpersonate();if(String(gs.getUserID())!==original||imp.isImpersonating())throw 'Metadata identity restoration failed';}
        current.setValue('u_tools_included',index.tools.map(function(t){return t.id;}).join(','));
        return index.tools.map(function(t){return t.definition;});
    };
    
    function terminalFailure(states,message,state) {
        var row=new GlideRecord('u_ai_inference');if(!row.get(current.getUniqueValue())||states.indexOf(row.getValue('u_state'))<0)return;
        var update=new GlideRecord('u_ai_inference');update.addQuery('sys_id',row.getUniqueValue());update.addQuery('u_state','IN',states.join(','));update.addQuery('sys_mod_count',row.getValue('sys_mod_count'));
        update.setValue('u_state',state||'error');update.setValue('u_response',message);update.updateMultiple();
    }
    try {
        // Refresh the async snapshot. A cancelled/terminal row never transitions.
        var live=new GlideRecord('u_ai_inference');
        if(!live.get(current.getUniqueValue())||live.getValue('u_state')!=='new')return;
        current=live;
        var version=current.getValue('sys_mod_count');
        var type=current.getValue('u_type');
        if(type!=='generic'&&type!=='chat'){terminalFailure(['new'],'Unsupported inference type; legacy summarizer is disabled.','finished');return;}
        var creator=new GlideRecord('sys_user');creator.addQuery('user_name',current.getValue('sys_created_by'));creator.addQuery('active',true);creator.setLimit(1);creator.query();
        if(!creator.next()||(current.getValue('u_requested_by')&&current.getValue('u_requested_by')!==creator.getUniqueValue())){terminalFailure(['new'],'Invalid inference identity.','finished');return;}
        if(!current.getValue('u_requested_by')){terminalFailure(['new'],'Explicit requester required.','error');return;}
        var requestingUserId=current.getValue('u_requested_by');
        var model=current.getValue('u_model')||gs.getProperty('ai_in_a_box.config.server.llm.model');
        var messages=setPromptToJSON(current.getValue('u_prompt'));
        var tools=getActiveTools();
        var claim=JSON.stringify({count:0,dispatch:String(gs.generateGUID())});
        var transition=new GlideRecord('u_ai_inference');transition.addQuery('sys_id',current.getUniqueValue());transition.addQuery('u_state','new');transition.addQuery('sys_mod_count',version);
        transition.setValue('u_state','requested');transition.setValue('u_requested_by',requestingUserId);transition.setValue('u_tools_included',String(current.u_tools_included||''));transition.setValue('u_tool_budget_receipt',claim);transition.updateMultiple();
        var won=new GlideRecord('u_ai_inference');
        if(!won.get(current.getUniqueValue())||won.getValue('u_state')!=='requested'||won.getValue('u_tool_budget_receipt')!==claim)return;
        // A unique persisted dispatch nonce proves this transition won. No replay.
        var body={messages:messages,model:model,tools:tools.length?tools:undefined};
        var headers={'ai_in_a_box.inference.id':current.getUniqueValue(),'ai_in_a_box.user.id':requestingUserId};
        var result=new global.RestAIAB().send({body:body,path:'/openai/v1/chat/completions',method:'post',headers:headers});
        if(result){
            var parsed=null;try{parsed=JSON.parse(result.body);}catch(e){}
            if((result.status&&result.status>=400)||(parsed&&parsed.error))terminalFailure(['requested'],'Inference request failed.','error');
        }
    } catch(error){terminalFailure(['new','requested'],'Inference request failed.','error');}
})(current, previous);
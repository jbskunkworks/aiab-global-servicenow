var AjaxBaseAIAB = Class.create();
AjaxBaseAIAB.prototype = Object.extendsObject(AbstractAjaxProcessor, {
    cancelAIInference: function (sys_id, table, inferenceId) {
        try {
            if (!sys_id) sys_id = this.getParameter('sysparm_sys_id') || false;
            if (!table) table = this.getParameter('sysparm_table') || false;
            if (!inferenceId) inferenceId = this.getParameter('sysparm_inference_id') || false;
            var inference = new GlideRecordSecure('u_ai_inference');
            if (inferenceId) {
                inference.addQuery('sys_id', inferenceId);
            }
            if (table && sys_id) {
                inference.addQuery('u_table', table);
                inference.addQuery('u_target', sys_id);
            }
            if (!inferenceId && !(table && sys_id)) return 'Missing inference binding.';
            inference.addQuery('sys_created_by',gs.getUserName());
            inference.addQuery('u_state','IN','new,requested');
            inference.orderByDesc('sys_created_on');
            inference.query();
            if (inference.hasNext() === false) {
                return "Nothing to cancel.";
            }
            while (inference.next()) {
                var id=inference.getUniqueValue();
                var confirmed=this._cancelOnServer(id);
                var fresh=new GlideRecordSecure('u_ai_inference');
                fresh.addQuery('sys_id',id);fresh.addQuery('sys_created_by',gs.getUserName());fresh.query();
                if(!fresh.next())return 'Inference no longer readable.';
                if(['new','requested'].indexOf(fresh.getValue('u_state'))>=0){
                    var update=new GlideRecord('u_ai_inference');update.addQuery('sys_id',id);update.addQuery('sys_created_by',gs.getUserName());update.addQuery('u_state','IN','new,requested');update.addQuery('sys_mod_count',fresh.getValue('sys_mod_count'));update.setValue('u_state','cancelled');update.updateMultiple();
                }
                var after=new GlideRecordSecure('u_ai_inference');
                if(!after.get(id)||after.getValue('sys_created_by')!==gs.getUserName())return 'Inference no longer readable.';
                if(after.getValue('u_state')!=='cancelled')return 'Inference already terminal.';
                return confirmed?'Cancelled Inference.':'Cancelled locally; server cancellation unconfirmed.';
            }
        } catch (error) {

        }
    },
    createAIInference: function (sys_id, table, type) {
        try {
            if (!sys_id) sys_id = this.getParameter('sysparm_sys_id') || "";
            if (!table) table = this.getParameter('sysparm_table') || "";
            if (!type) type = this.getParameter('sysparm_type') || "generic";
            if (type !== 'generic' && type !== 'chat') return '';
            var data = this.getParameter('sysparm_data') || '{}';
            var prompt = this.getParameter('sysparm_prompt') || '';
            var toolsIncluded = this.getParameter('sysparm_tools_included') || '';
            
            var inference = new GlideRecordSecure('u_ai_inference');
            inference.newRecord();
            inference.setValue('u_requested_by',gs.getUserID());
            inference.setValue('u_target', sys_id);
            inference.setValue('u_table', table);
            inference.setValue('u_metadata', data);
            inference.setValue('u_type', type);
            
            // If prompt provided, set it directly
            if (prompt) {
                inference.setValue('u_prompt', prompt);
            }
            
            // If specific tools included, set them
            if (toolsIncluded) {
                var requested=String(toolsIncluded).split(',');var available=new CatalogPolicyAIAB().index(requested);inference.setValue('u_tools_included',available.tools.map(function(t){return t.id;}).join(','));
            }
            
            return inference.insert();
        } catch (error) {
            return error;
        }
    },
    createAIChat: function (messages) {
        try {
            if (!messages) messages = this.getParameter('sysparm_messages') || this.getParameter('sysparm_conversation') || false;
            if (messages == false) {
                return JSON.stringify({ error: "missing messages" });
            }
            
            var recordTable = this.getParameter('sysparm_table') || '';
            var recordSysId = this.getParameter('sysparm_record') || '';
            var toolsIncluded = this.getParameter('sysparm_tools_included') || '';
            
            var inference = new GlideRecordSecure('u_ai_inference');
            inference.newRecord();
            inference.setValue('u_requested_by',gs.getUserID());
            inference.setValue('u_type','chat');
            
            if (recordTable && recordSysId) {
                inference.setValue('u_table', recordTable);
                inference.setValue('u_target', recordSysId);
            }
            
            // Set specific tools if provided
            if (toolsIncluded) {
                var requested=String(toolsIncluded).split(',');var available=new CatalogPolicyAIAB().index(requested);inference.setValue('u_tools_included',available.tools.map(function(t){return t.id;}).join(','));
            }
            
            var systemPrompt = gs.getProperty('ai_in_a_box.feature.chat.system_prompt') || 
                "You are a helpful AI assistant. Answer questions clearly and concisely. If you don't know the answer, say so.";
            
            var context = [{
                role: "system",
                content: systemPrompt
            }];
            
            var userContext = this._buildUserContext();
            if (userContext) {
                context[0].content += '\n\n--- Current User Context ---\n' + userContext;
            }
            
            if (recordTable && recordSysId) {
                var recContext = this._buildRecordContext(recordTable, recordSysId);
                if (recContext) {
                    context[0].content += '\n\n--- Current Record Context ---\n' + recContext;
                }
            }
            
            var parsedMessages = JSON.parse(messages);
            parsedMessages = context.concat(parsedMessages);
            inference.setValue('u_prompt', JSON.stringify(parsedMessages, null, 4));
            return inference.insert();
            
        } catch (error) {
            return '';
        }
    },
    
    getAIInference: function(inferenceId) {
        try {
            if (!inferenceId) inferenceId = this.getParameter('sysparm_sys_id') || '';
            if (!inferenceId) {
                return JSON.stringify({ error: 'missing sys_id' });
            }
            
            var gr = new GlideRecordSecure('u_ai_inference');
            if (gr.get(inferenceId) && gr.getValue('sys_created_by') === gs.getUserName()) {
                return JSON.stringify({
                    response: gr.getValue('u_response') || '',
                    state: gr.getValue('u_state') || ''
                });
            } else {
                return JSON.stringify({ error: 'not found' });
            }
        } catch (error) {
            return JSON.stringify({ error: error.message || 'unknown error' });
        }
    },
    
    getChatHistory: function() {
        try {
            var table = this.getParameter('sysparm_table') || '';
            var record = this.getParameter('sysparm_record') || '';
            
            if (!table || !record) {
                return JSON.stringify({ chats: [] });
            }
            
            var chats = [];
            var gr = new GlideRecordSecure('u_ai_inference');
            gr.addQuery('u_type', 'chat');
            gr.addQuery('u_table', table);
            gr.addQuery('u_target', record);
            gr.addQuery('sys_created_by', gs.getUserName());
            gr.addQuery('u_state', 'finished');
            gr.orderByDesc('sys_created_on');
            gr.setLimit(10);
            gr.query();
            
            while (gr.next()) {
                var preview = 'Chat conversation';
                try {
                    var prompt = JSON.parse(gr.getValue('u_prompt') || '[]');
                    for (var i = 0; i < prompt.length; i++) {
                        if (prompt[i].role === 'user') {
                            preview = prompt[i].content || '';
                            if (preview.length > 50) {
                                preview = preview.substring(0, 50) + '...';
                            }
                            break;
                        }
                    }
                } catch(e) {
                }
                
                chats.push({
                    sys_id: gr.getValue('sys_id'),
                    created: gr.getDisplayValue('sys_created_on'),
                    preview: preview
                });
            }
            
            return JSON.stringify({ chats: chats });
        } catch (error) {
            return JSON.stringify({ chats: [], error: error.message || 'unknown error' });
        }
    },
    
    loadChatConversation: function() {
        try {
            var sysId = this.getParameter('sysparm_sys_id') || '';
            
            if (!sysId) {
                return JSON.stringify({ error: 'missing sys_id' });
            }
            
            var gr = new GlideRecordSecure('u_ai_inference');
            if (!gr.get(sysId)) {
                return JSON.stringify({ error: 'not found' });
            }
            
            if (gr.getValue('sys_created_by') !== gs.getUserName()) {
                return JSON.stringify({ error: 'access denied' });
            }
            
            var messages = [];
            try {
                var prompt = JSON.parse(gr.getValue('u_prompt') || '[]');
                for (var i = 0; i < prompt.length; i++) {
                    if (prompt[i].role === 'user' || prompt[i].role === 'assistant') {
                        messages.push({
                            role: prompt[i].role,
                            content: prompt[i].content || ''
                        });
                    }
                }
            } catch(e) {
            }
            
            var response = gr.getValue('u_response') || '';
            if (response && messages.length > 0 && messages[messages.length - 1].role !== 'assistant') {
                messages.push({ role: 'assistant', content: response });
            }
            
            return JSON.stringify({ messages: messages });
        } catch (error) {
            return JSON.stringify({ error: error.message || 'unknown error' });
        }
    },
    
    _readableField: function(gr, field) { return gr.isValidField(field) && gr.getElement(field).canRead(); },
    _cancelOnServer: function(id) {
        try {
            var relay = new ExecutionRelayAIAB();
            var row = relay._owned(id);
            var rt = relay._runtime(row);
            if (!rt || !rt.execution) return false;
            var s = {
                chat: String(row.getValue('u_chat') || row.getUniqueValue()),
                nonce: String(row.getValue('u_nonce') || '')
            };
            if (!s.nonce) return false;
            var base = '/execution/v1/' + rt.execution;
            var grant = relay._http('POST', base + '/grant', { purpose: 'cancel' }, s);
            if (!grant || typeof grant.authorization !== 'string') return false;
            relay._http('POST', base + '/cancel', { authorization: grant.authorization }, s);
            return true;
        } catch (e) { return false; }
    },
    _buildUserContext: function() {
        var user = new GlideRecordSecure('sys_user');
        if (!user.get(gs.getUserID())) return '';
        
        var lines = [
            'Logged in user: ' + user.getDisplayValue('name'),
            '- Email: ' + (user.getValue('email') || 'Not set'),
            '- Title: ' + (user.getValue('title') || 'Not set'),
            '- Department: ' + (user.getDisplayValue('department') || 'Not set'),
            '- Location: ' + (user.getDisplayValue('location') || 'Not set'),
            '- Manager: ' + (user.getDisplayValue('manager') || 'Not set')
        ];
        
        return lines.join('\n');
    },
    
    _buildRecordContext: function(table, sysId) {
        var gr = new GlideRecordSecure(table);
        if (!gr.get(sysId)) return '';
        
        var userId = gs.getUserID();
        var lines = [
            'Table: ' + table,
            'Record: ' + gr.getDisplayValue()
        ];
        
        if (this._readableField(gr,'number')) {
            lines.push('Number: ' + gr.getValue('number'));
        }
        
        if (this._readableField(gr,'short_description')) {
            lines.push('Short description: ' + gr.getValue('short_description'));
        }
        
        if (this._readableField(gr,'description') && gr.getValue('description')) {
            var desc = gr.getValue('description');
            if (desc.length > 500) {
                desc = desc.substring(0, 500) + '...';
            }
            lines.push('Description: ' + desc);
        }
        
        if (this._readableField(gr,'state')) {
            lines.push('State: ' + gr.getDisplayValue('state'));
        }
        
        if (this._readableField(gr,'priority')) {
            lines.push('Priority: ' + gr.getDisplayValue('priority'));
        }
        
        var callerFields = ['caller_id', 'requested_by', 'u_requested_by', 'contact', 'opened_by'];
        for (var c = 0; c < callerFields.length; c++) {
            var callerField = callerFields[c];
            if (this._readableField(gr,callerField) && gr.getValue(callerField)) {
                var callerLabel = gr.getElement(callerField).getLabel();
                lines.push(callerLabel + ': ' + gr.getDisplayValue(callerField));
            }
        }
        
        if (this._readableField(gr,'assigned_to') && gr.getValue('assigned_to')) {
            lines.push('Assigned to: ' + gr.getDisplayValue('assigned_to'));
        }
        
        if (this._readableField(gr,'assignment_group') && gr.getValue('assignment_group')) {
            lines.push('Assignment group: ' + gr.getDisplayValue('assignment_group'));
        }
        
        if (this._readableField(gr,'category') && gr.getValue('category')) {
            lines.push('Category: ' + gr.getDisplayValue('category'));
        }
        if (this._readableField(gr,'subcategory') && gr.getValue('subcategory')) {
            lines.push('Subcategory: ' + gr.getDisplayValue('subcategory'));
        }
        
        if (this._readableField(gr,'sys_created_on')) {
            lines.push('Created: ' + gr.getDisplayValue('sys_created_on'));
        }
        if (this._readableField(gr,'sys_updated_on')) {
            lines.push('Last updated: ' + gr.getDisplayValue('sys_updated_on'));
        }
        
        var relationships = this._determineUserRelationship(gr, userId);
        if (relationships.length > 0) {
            lines.push('');
            lines.push('Your relationship to this record:');
            for (var r = 0; r < relationships.length; r++) {
                lines.push('- ' + relationships[r]);
            }
        }
        
        return lines.join('\n');
    },
    
    _determineUserRelationship: function(gr, userId) {
        var relationships = [];
        
        var callerFields = ['caller_id', 'opened_by', 'requested_by', 'u_requested_by', 'contact'];
        for (var i = 0; i < callerFields.length; i++) {
            var field = callerFields[i];
            if (this._readableField(gr,field) && gr.getValue(field) === userId) {
                relationships.push('You are the ' + gr.getElement(field).getLabel());
                break;
            }
        }
        
        if (this._readableField(gr,'assigned_to') && gr.getValue('assigned_to') === userId) {
            relationships.push('You are assigned to this record');
        }
        
        if (this._readableField(gr,'assignment_group') && gr.getValue('assignment_group')) {
            var groupId = gr.getValue('assignment_group');
            var groupMember = new GlideRecordSecure('sys_user_grmember');
            groupMember.addQuery('group', groupId);
            groupMember.addQuery('user', userId);
            groupMember.setLimit(1);
            groupMember.query();
            if (groupMember.hasNext()) {
                relationships.push('You are a member of the assignment group');
            }
        }
        
        if (this._readableField(gr,'assigned_to') && gr.getValue('assigned_to')) {
            var assignee = new GlideRecordSecure('sys_user');
            if (assignee.get(gr.getValue('assigned_to'))) {
                if (assignee.getValue('manager') === userId) {
                    relationships.push('You are the manager of the assignee');
                }
            }
        }
        
        if (relationships.length === 0) {
            relationships.push('You are viewing this record (no direct relationship)');
        }
        
        return relationships;
    },

    askClientScript: function (sys_id, table, prompt, script) {
        try {
            if (!sys_id) sys_id = this.getParameter('sysparm_sys_id') || "";
            if (!table) table = this.getParameter('sysparm_table') || "";
            if (!script) script = this.getParameter('sysparm_script') || "";
            if (!prompt) prompt = this.getParameter('sysparm_prompt');
            var inference = new GlideRecordSecure('u_ai_inference');
            inference.newRecord();
            inference.setValue('u_requested_by',gs.getUserID());
            inference.setValue('u_target', sys_id);
            inference.setValue('u_table', table);
            var jsonPrompt = [
                {
                    role: "system",
                    content: "You are a helpful assistant."
                },
                {
                    role: "user",
                    content: 'I have a question about this code.\n\n"""' + script + '\n""""'
                }
            ];
            inference.setValue('u_prompt', JSON.stringify(jsonPrompt));
            inference.setValue('u_type', 'generic');
            return inference.insert();
        } catch (error) {
            return error;
        }
    },
    createAIInferenceAskRecord: function (sys_id, table, prompt) {
        try {
            if (!sys_id) sys_id = this.getParameter('sysparm_sys_id') || "";
            if (!table) table = this.getParameter('sysparm_table') || "";
            if (!prompt) prompt = this.getParameter('sysparm_prompt');
            var inference = new GlideRecordSecure('u_ai_inference');
            inference.newRecord();
            inference.setValue('u_requested_by',gs.getUserID());
            inference.setValue('u_target', sys_id);
            inference.setValue('u_table', table);
            inference.setValue('u_prompt', prompt);
            inference.setValue('u_type', 'ask-record');
            return inference.insert();
        } catch (error) {
            return error;
        }
    },
    isChatEnabled: function () {
        var enabled = gs.getProperty('ai_in_a_box.feature.chat.enabled') == 'true';
        if (!enabled) return 'false';
        
        var rolesStr = gs.getProperty('ai_in_a_box.feature.chat.roles') || '';
        if (!rolesStr) return 'true';
        
        var roles = rolesStr.split(',');
        for (var i = 0; i < roles.length; i++) {
            if (gs.hasRole(roles[i].trim())) {
                return 'true';
            }
        }
        return 'false';
    },
    getInferenceRecord: function (sys_id) {
        try {
            if (!sys_id) sys_id = this.getParameter('sysparm_sys_id') || "";
            var inferenceGR = new GlideRecordSecure('u_ai_inference');
            inferenceGR.addQuery('u_target', sys_id);
            inferenceGR.addQuery('sys_created_by',gs.getUserName());
            inferenceGR.orderByDesc('sys_created_on');
            inferenceGR.setLimit(1);
            inferenceGR.query();
            if (inferenceGR.next()) {
                return inferenceGR.getValue('u_response') || "";
            } else {
                return "No summary found";
            }
        } catch (error) {
            return error;
        }
    },
    getSummarizeTemplate: function() { return 'Legacy summarizer disabled'; },

    commentToCode: function (instruction, script) {
        try {
            if (!instruction) instruction = this.getParameter('sysparm_instruction') || "";
            if (!script) script = this.getParameter('sysparm_script') || "";

            var baseUrl = gs.getProperty('scribe.url');
            var midserver = gs.getProperty('scribe.midserver');
            var tokenRestCall = new sn_ws.RESTMessageV2();
            tokenRestCall.setHttpMethod('post');
            tokenRestCall.setEndpoint(baseUrl + '/api/v1/auths/signin');
            tokenRestCall.setRequestHeader('Content-Type', 'application/json');
            var tokenBody = {
                "email": gs.getProperty('scribe.email'),
                "password": gs.getProperty('scribe.password')
            };
            tokenRestCall.setRequestBody(JSON.stringify(tokenBody));
            tokenRestCall.setMIDServer(midserver);
            var tokenResponse = tokenRestCall.execute();
            var tokenResponseBody = tokenResponse.getBody();
            var token = JSON.parse(tokenResponseBody).token || false;
            if (!token) return "Cannot Summarize, token not valid";
            var generateRestCall = new sn_ws.RESTMessageV2();
            generateRestCall.setHttpMethod('post');
            generateRestCall.setEndpoint(baseUrl + '/summarizeTask');
            generateRestCall.setRequestHeader('Content-Type', 'application/json');
            generateRestCall.setRequestHeader('Authorization', 'Bearer ' + token);
            var generateBody = {
                "model": "starcoder:1b",
                "prompt": script,
                "stream": false,
                "options": {
                    "temperature": 0.2
                }
            };
            generateRestCall.setRequestBody(JSON.stringify(generateBody));
            generateRestCall.setMIDServer(midserver);
            var generateResponse = generateRestCall.execute();
            var generateResponseBody = generateResponse.getBody();
            gs.info(generateResponseBody);
            var llmResponse = JSON.parse(generateResponseBody);
            var answer = llmResponse.response;
            return answer;
        } catch (error) {
            return error;
        }
    },
    
    testToolDirect: function() {
        if(!gs.hasRole('u_ai_in_a_box_admin'))return JSON.stringify({error:'AIAB admin required'});
        try{var id=this.getParameter('sysparm_tool_id'),policy=new CatalogPolicyAIAB(),t=policy.tool(id),args=JSON.parse(this.getParameter('sysparm_args')||'{}');return JSON.stringify({result:policy.execute(id,t.getValue('sys_mod_count'),args),tool_name:t.getValue('u_name')});}catch(e){return JSON.stringify({error:'Tool denied or invalid arguments'});}
    },
    catalogIndex:function(){return JSON.stringify(new CatalogPolicyAIAB().index());},
    catalogTool:function(){try{return JSON.stringify({result:new CatalogPolicyAIAB().execute(this.getParameter('sysparm_id'),this.getParameter('sysparm_revision'),JSON.parse(this.getParameter('sysparm_args')||'{}'))});}catch(e){return JSON.stringify({error:'Catalog access denied'});}},
    catalogSkillBody:function(){try{return JSON.stringify(new CatalogPolicyAIAB().body(this.getParameter('sysparm_id'),this.getParameter('sysparm_version')));}catch(e){return JSON.stringify({error:'Catalog access denied'});}},
    catalogSkillResource:function(){try{return JSON.stringify(new CatalogPolicyAIAB().resource(this.getParameter('sysparm_id'),this.getParameter('sysparm_version'),this.getParameter('sysparm_path')));}catch(e){return JSON.stringify({error:'Catalog access denied'});}},

    executionRelay: function() {
        try {var raw=this.getParameter('sysparm_payload')||'';if(raw.length>16384)return JSON.stringify({success:false,status:400,error:'Invalid payload'});return JSON.stringify(new ExecutionRelayAIAB().run(JSON.parse(raw),true));}
        catch(e){return JSON.stringify({success:false,status:400,error:'Invalid native relay request'});}
    },
    type: 'AjaxBaseAIAB'
});
export default {
  "sys_id": "e7cdb7ed838f36504d4fccb6feaad39d",
  "table": "sys_script_include",
  "fields": {
    "access": "public",
    "client_callable": "true",
    "name": "AjaxBaseAIAB",
  },
  "script": AjaxBaseAIAB,
};

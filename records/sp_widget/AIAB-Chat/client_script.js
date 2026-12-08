api.controller = function($scope, $sce, $timeout, $location, $sanitize, $element) {
  var c = this;
  
  // State
  c.isOpen = false;
  c.isWide = false;
  c.isSnoozed = false;
  c.isLoading = false;
  c.userInput = '';
  c.messages = [];
  c.currentInferenceId = null;
  c.watcherChannel = null;
  c.showHistoryMenu = false;
  c.isViewingHistory = false;
  c.previousChats = c.data.previousChats || [];
  c.catalog=c.data.catalog||{tools:[],skills:[]};c.selectedTools={};c.selectedSkills={};
  c.catalogFriendlyName=function(name){var label=String(name||'').replace(/[_-]/g,' ');return label.charAt(0).toUpperCase()+label.slice(1);};
  c.catalogSelectionSummary=function(){var tools=Object.keys(c.selectedTools).filter(function(id){return c.selectedTools[id]===true;}).length,skills=Object.keys(c.selectedSkills).filter(function(id){return c.selectedSkills[id]===true;}).length;return tools+' tool'+(tools===1?'':'s')+' · '+skills+' skill'+(skills===1?'':'s');};
  // Chooser dismissal is presentation only; never alters selected IDs or loading.
  function catalogPicker(){return $element[0].querySelector('.aiab-catalog-picker');}
  function catalogAria(){var p=catalogPicker();if(p)p.querySelector('.aiab-catalog-toggle').setAttribute('aria-expanded',p.open?'true':'false');}
  c.closeCatalogChooser=function(focus){var p=catalogPicker();if(!p)return;p.open=false;catalogAria();if(focus)p.querySelector('.aiab-catalog-toggle').focus();};
  function catalogOutside(event){var p=catalogPicker();if(p&&p.open&&!p.contains(event.target))c.closeCatalogChooser(false);}
  function catalogEscape(event){var p=catalogPicker();if(p&&p.open&&event.key==='Escape'){c.closeCatalogChooser(true);event.preventDefault();event.stopPropagation();}}
  function catalogToggled(event){if(event.target===catalogPicker())catalogAria();}
  document.addEventListener('click',catalogOutside,false);
  document.addEventListener('keydown',catalogEscape,true);
  $element[0].addEventListener('toggle',catalogToggled,true);
  $scope.$on('$destroy',function(){document.removeEventListener('click',catalogOutside,false);document.removeEventListener('keydown',catalogEscape,true);$element[0].removeEventListener('toggle',catalogToggled,true);});
  c.lifecycle = 0;
  c.pollTimer = null;
  
  // Get URL params
  var urlParams = $location.search();
  
  // Get record context
  c.recordTable = c.data.recordTable || urlParams.record_table || '';
  c.recordSysId = c.data.recordSysId || urlParams.record_sys_id || '';
  c.recordDisplay = c.data.recordDisplay || urlParams.record_display || '';
  
  c.currentRecordContext=c.data.currentRecordContext||null;
  c.contextTooltipId='aiab-record-preview-'+$scope.$id;c.contextScopeId='aiab-record-scope-'+$scope.$id;
  c.contextAttached=false;c.contextError='';
  c.contextNotice=function(context,error){c.contextError=error||'';if(!context)c.contextAttached=false;};
  c.contextPreview=function(){var r=c.currentRecordContext;return r?Object.keys(r.fields).map(function(k){return k+': '+r.fields[k];}).join('\n'):'';};
  c.toggleRecordAttachment=function(){if(c.currentRecordContext&&!c.isLoading)c.contextAttached=!c.contextAttached;};
  c.attachedRecordPointer=function(){return c.contextAttached&&c.currentRecordContext?c.recordPointer():null;};
  c.recordPointer=function(){return c.recordTable&&c.recordSysId?{table:c.recordTable,sys_id:c.recordSysId,display:c.recordDisplay}:null;};
  c.refreshRecordContext=function(){
    var pointer=c.recordPointer(),epoch=(c.contextEpoch||0)+1;c.contextEpoch=epoch;
    c.server.get({action:'currentRecordContext',recordContext:pointer}).then(function(reply){if(epoch!==c.contextEpoch)return;c.currentRecordContext=reply.data&&reply.data.success?reply.data.currentRecordContext:null;c.contextNotice(c.currentRecordContext,reply.data&&reply.data.error||'');},function(){if(epoch!==c.contextEpoch)return;c.currentRecordContext=null;c.contextNotice(null,'Current incident context could not be loaded.');});
  };
  $scope.$on('$locationChangeSuccess',function(){var p=$location.search();c.recordTable=p.record_table||'';c.recordSysId=p.record_sys_id||'';c.recordDisplay='';c.contextAttached=false;c.currentRecordContext=null;c.refreshRecordContext();});
  // Initial welcome message
  c.messages.push({
    role: 'assistant',
    displayOnly: true,
    content: c.options.welcomeMessage || 'Hi! How can I help you today?'
  });
  
  c.contextNotice(c.currentRecordContext,c.data.contextError||'');
  // Toggle chat open/closed
  c.toggleChat = function() {
    c.isOpen = !c.isOpen;if(c.isOpen)c.refreshRecordContext();
    c.showHistoryMenu = false;
    c.notifyParent();
  };
  
  // Toggle wide mode
  c.toggleWide = function() {
    c.isWide = !c.isWide;
    c.notifyParent();
  };
  
  // Snooze - hide the chat button
  c.snooze = function() {
    c.isOpen = false;
    c.isSnoozed = true;
    c.notifyParent();
  };
  
  // Unsnooze - show the chat button again
  c.unsnooze = function() {
    c.isSnoozed = false;
    c.notifyParent();
  };
  
  // Notify parent frame about state changes (for iframe resizing)
  c.notifyParent = function() {
    try {
      window.parent.postMessage({
        type: 'aiab-chat-state',
        isOpen: c.isOpen,
        isWide: c.isWide,
        isSnoozed: c.isSnoozed
      }, '*');
    } catch (e) {
      // Ignore cross-origin errors
    }
  };
  
  c.historyLoading=false;c.historyError='';c.historyHasMore=false;c.historyOffset=0;c.historyEpoch=0;
  c.fetchHistory=function(more){
    if(c.historyLoading)return;
    var epoch=++c.historyEpoch;c.historyLoading=true;c.historyError='';
    if(!more){c.previousChats=[];c.historyOffset=0;}
    function failed(message){if(epoch!==c.historyEpoch)return;c.historyLoading=false;c.historyError=message;}
    var timer=$timeout(function(){failed('History timed out. Try again.');},30000);
    c.server.get({action:'listConversations',offset:more?c.historyOffset:0}).then(function(response){
      if(epoch!==c.historyEpoch)return;$timeout.cancel(timer);c.historyLoading=false;
      if(!response.data||!response.data.success){c.historyError=response.data&&response.data.error||'Could not load history.';return;}
      c.previousChats=c.previousChats.concat(response.data.conversations||[]);c.historyOffset=response.data.nextOffset;c.historyHasMore=!!response.data.hasMore;
    },function(){$timeout.cancel(timer);failed('Could not load history. Try again.');});
  };
  c.toggleHistory=function(){c.showHistoryMenu=!c.showHistoryMenu;if(c.showHistoryMenu)c.fetchHistory(false);};
  c.clearChatBinding=function(){
    c.lifecycle++;c.abandonExecution();c.unsubscribe();c.currentInferenceId=null;c.conversationHead=null;c.executionMessage=null;c.executionTrace=[];c.executionIdentity=null;c.isLoading=false;c.userInput='';
  };
  // History is a read, never a relay/poll/resume of a previous execution.
  c.loadConversation=function(conversationId){
    c.contextAttached=false;c.clearChatBinding();c.isLoading=true;c.historyError='';
    c.request({action:'loadConversation',conversationId:conversationId},function(response){
      c.isLoading=false;
      if(response.data&&response.data.success){c.messages=response.data.messages||[];c.conversationHead=response.data.conversationId;c.isViewingHistory=true;c.loadedConversationStatus=response.data.conversationStatus;c.showHistoryMenu=false;c.scrollToBottom();}
      else c.historyError=response.data&&response.data.error||'Could not load conversation.';
    },function(message){c.isLoading=false;c.historyError=message;});
  };
  c.startNewChat=function(){
    c.clearChatBinding();c.showHistoryMenu=false;c.isViewingHistory=false;c.loadedConversationStatus='';
    c.selectedTools={};c.selectedSkills={};c.closeCatalogChooser(false);c.messages=[{role:'assistant',displayOnly:true,content:c.options.welcomeMessage||'Hi! How can I help you today?'}];
    c.contextAttached=false;c.contextNotice(c.currentRecordContext,'');c.refreshRecordContext();
  };

  // Simple markdown to HTML converter
  c.markdownToHtml = function(text) {
    if (!text) return '';
    
    var html = text;
    
    // Escape HTML entities
    html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    
    // Code blocks
    html = html.replace(/```([\s\S]*?)```/g, function(match, code) {
      return '<pre><code>' + code.trim() + '</code></pre>';
    });
    
    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Bold
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    
    // Italic
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    
    // Headings
    html = html.replace(/^### (.+)$/gm, '<h5>$1</h5>');
    html = html.replace(/^## (.+)$/gm, '<h4>$1</h4>');
    html = html.replace(/^# (.+)$/gm, '<h3>$1</h3>');
    
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function(match, label, href) {
      // URL policy is intentionally narrower than the platform sanitizer's
      // general URI policy: HTTP(S) and ordinary relative links only.
      href = href.replace(/&amp;/g, '&');
      if (!href || /[\u0000-\u0020\u007f"'<>`\\]/.test(href) ||
          /^\/\//.test(href) ||
          (/^[a-z][a-z0-9+.-]*:/i.test(href) && !/^https?:\/\//i.test(href))) return label;
      if (!/^https?:\/\//i.test(href) && !/^[a-z0-9_~.\/?#-]/i.test(href)) return label;
      var attribute = href.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      return '<a href="' + attribute + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
    });
    
    // Markdown tables
    html = html.replace(/((?:^\|.+\|\s*$\n?){2,})/gm, function(block) {
      var rows = block.trim().split('\n').map(function(line) {
        return line.replace(/^\||\|$/g, '').split('|').map(function(cell) { return cell.trim(); });
      });
      if (rows.length < 2 || !rows[1].every(function(c) { return /^:?-{2,}:?$/.test(c); })) return block;
      var thead = '<thead><tr>' + rows[0].map(function(h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead>';
      var tbody = '<tbody>' + rows.slice(2).map(function(r) {
        return '<tr>' + r.map(function(c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody>';
      return '<table class="table table-condensed table-bordered">' + thead + tbody + '</table>';
    });

    // Unordered lists
    html = html.replace(/((?:^[-*] .+$\n?)+)/gm, function(block) {
      var items = block.trim().split('\n').map(function(line) {
        return '<li>' + line.replace(/^[-*] /, '') + '</li>';
      }).join('');
      return '<ul>' + items + '</ul>';
    });

    // Ordered lists
    html = html.replace(/((?:^\d+\. .+$\n?)+)/gm, function(block) {
      var items = block.trim().split('\n').map(function(line) {
        return '<li>' + line.replace(/^\d+\. /, '') + '</li>';
      }).join('');
      return '<ol>' + items + '</ol>';
    });

    // Line breaks
    var parts = html.split(/(<pre>[\s\S]*?<\/pre>|<table[\s\S]*?<\/table>|<ul>[\s\S]*?<\/ul>|<ol>[\s\S]*?<\/ol>)/);
    html = parts.map(function(part) {
      if (/^<(pre|table|ul|ol)/.test(part)) return part;
      return part.replace(/\n/g, '<br>');
    }).join('');
    
    return html;
  };
  
  // Presentation only: retain exact canonical JSON in msg.content / stored history.
  c.messageText=function(msg){
    if(!msg||msg.role!=='user'||typeof msg.content!=='string')return msg&&msg.content||'';
    try{var p=JSON.parse(msg.content),r=p.current_record;
      if(p.context_kind!=='actor_readable_current_record'||typeof p.request!=='string'||!r||r.table!=='incident'||!r.fields||typeof r.fields!=='object')return msg.content;
      var labels={number:'Number',short_description:'Summary',state:'State',priority:'Priority'};
      return p.request+'\n\nAttached incident: '+(r.display||r.sys_id)+'\n'+Object.keys(labels).filter(function(k){return typeof r.fields[k]==='string';}).map(function(k){return labels[k]+': '+r.fields[k];}).join('\n');
    }catch(ignore){return msg.content;}
  };
  // Render message content
  c.renderMessage = function(content) {
    if (!content) return '';
    // Trust only the platform-sanitized result, never raw generated HTML.
    // Keep a safe plain-text fallback for an absent/failing sanitizer.
    if (typeof $sanitize === 'function') {
      try { return $sce.trustAsHtml($sanitize(c.markdownToHtml(content))); } catch (e) {}
    }
    var plain = String(content).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return $sce.trustAsHtml(plain);
  };
  
  // Handle Enter key
  c.handleKeypress = function(event) {
    if (event.key === 'Enter' && c.userInput && !c.isLoading) {
      c.sendMessage();
    }
  };
  
  // Build conversation history
  c.getConversationHistory = function() {
    return c.messages.filter(function(msg) {
      return !msg.displayOnly && msg.content && msg.content.trim() !== '';
    }).map(function(msg) {
      return { role: msg.role, content: msg.content };
    });
  };
  
  c.fail = function(message) {
    c.isLoading = false;
    c.unsubscribe();
    c.messages.push({role:'assistant',displayOnly:true,content:message || 'Chat request failed.'});
    c.scrollToBottom();
  };
  c.request = function(payload, success, failure) {
    var settled=false, generation=c.lifecycle;
    var timer=$timeout(function(){
      if(settled || generation!==c.lifecycle)return;
      settled=true;
      (failure || c.fail)('Request timed out. Its outcome is unknown; do not automatically resend.');
    },30000);
    c.server.get(payload).then(function(response){
      if(settled || generation!==c.lifecycle)return;
      settled=true;$timeout.cancel(timer);success(response);
    },function(){
      if(settled || generation!==c.lifecycle)return;
      settled=true;$timeout.cancel(timer);
      (failure || c.fail)('Connection failed. Check the existing request before retrying.');
    });
  };
  c.sendMessage = function() {
    if(c.data.executionEnabled){c.sendExecution();return;}
    if(!c.userInput || c.isLoading)return;
    c.unsubscribe();c.lifecycle++;
    var userMessage=c.userInput;c.userInput='';c.isLoading=true;c.isViewingHistory=false;
    c.messages.push({role:'user',content:userMessage});c.scrollToBottom();
    c.request({action:'createChat',conversation:JSON.stringify(c.getConversationHistory()),recordTable:c.recordTable,recordSysId:c.recordSysId},function(response){
      if(!response.data || !response.data.success || !response.data.inferenceId){c.fail(response.data && response.data.error || 'Could not create chat.');return;}
      c.currentInferenceId=response.data.inferenceId;
      c.messages.push({role:'assistant',content:''});
      c.subscribeToUpdates(c.currentInferenceId);
    });
  };

  // Watch record using AMB
  c.watchRecord = function(table, filter, callback) {
    try {
      function getFilterString(f) {
        return btoa(f.replace(/\^EQ/g, '').replace(/\^ORDERBY(?:DESC)?[^^]*/g, '').replace(/^GOTO/, '')).replace(/=/g, '-');
      }
      
      if (table === 'sys_amb_message' || table.startsWith('sys_rw')) return null;
      
      var amb = null;
      try { amb = top.window.top.g_ambClient; } catch (e) {}
      if (!amb) try { amb = window.parent.g_ambClient; } catch (e) {}
      if (!amb && typeof g_ambClient !== 'undefined') amb = g_ambClient;
      if (!amb) return null;
      
      var channelName = '/rw/default/' + table + '/' + getFilterString(filter);
      var watcherChannel = amb.getChannel(channelName);
      watcherChannel.subscribe(callback);
      amb.connect();
      return watcherChannel;
    } catch (e) {
      return null;
    }
  };
  
  c.applyInference = function(inferenceId, result) {
    if(!c.isLoading || c.currentInferenceId!==inferenceId)return;
    if(!result || !result.success){c.fail(result && result.error || 'Could not read inference.');return;}
    var terminal=['finished','cancelled','error'].indexOf(result.state)>=0;
    if(result.failed || result.state==='error'){
      c.fail('Generation failed. The provider or a tool returned an error. Start a new chat or correct the request.');return;
    }
    if(c.messages.length && result.response!==undefined)c.messages[c.messages.length-1].content=result.response || '';
    if(terminal){
      c.isLoading=false;c.unsubscribe();
      if(result.state==='cancelled' && !result.response)c.messages[c.messages.length-1].content='Generation cancelled.';
      else if(result.state==='finished' && !result.response)c.messages[c.messages.length-1].content='Generation ended without a response.';
    }
    c.scrollToBottom();
  };
  c.readInference = function(inferenceId, done) {
    c.request({action:'getInference',inferenceId:inferenceId},function(response){
      c.applyInference(inferenceId,response.data);if(done)done();
    });
  };
  c.subscribeToUpdates = function(inferenceId) {
    c.watcherChannel=c.watchRecord('u_ai_inference','sys_id='+inferenceId,function(){
      $scope.$evalAsync(function(){if(c.isLoading && c.currentInferenceId===inferenceId)c.readInference(inferenceId);});
    });
    // Always perform an immediate owner-checked read. A terminal callback may
    // already have arrived before AMB subscribed. Poll even when AMB attaches.
    c.pollForUpdates(inferenceId);
  };
  c.pollForUpdates = function(inferenceId) {
    var count=0,generation=c.lifecycle;
    function poll(){
      if(!c.isLoading || c.currentInferenceId!==inferenceId || generation!==c.lifecycle)return;
      if(count++>=120){c.fail('Timed out waiting for generation. Check the existing inference before resending.');return;}
      c.readInference(inferenceId,function(){
        if(c.isLoading && generation===c.lifecycle)c.pollTimer=$timeout(poll,1000);
      });
    }
    c.pollTimer=$timeout(poll,0);
  };
  c.unsubscribe = function() {
    if(c.pollTimer){$timeout.cancel(c.pollTimer);c.pollTimer=null;}
    if(c.watcherChannel){try{c.watcherChannel.unsubscribe();}catch(e){}c.watcherChannel=null;}
  };
  c.stopGeneration = function() {
    if(c.data.executionEnabled){c.stopExecution();return;}
    if(!c.currentInferenceId)return;
    var id=c.currentInferenceId;c.unsubscribe();c.lifecycle++;
    c.request({action:'cancelInference',inferenceId:id},function(response){
      c.isLoading=false;
      if(!response.data || !response.data.success){c.fail(response.data && response.data.error || 'Cancellation failed.');return;}
      if(response.data.warning)c.messages.push({role:'assistant',content:response.data.warning});
      else if(response.data.state==='cancelled')c.messages.push({role:'assistant',content:'Generation cancelled.'});
      c.scrollToBottom();
    });
  };

  // Scroll to bottom
  c.scrollToBottom = function() {
    $timeout(function() {
      var container = document.getElementById('aiab-chat-messages');
      if (container) container.scrollTop = container.scrollHeight;
    }, 50);
  };
  
  // Cleanup
  $scope.$on('$destroy', function() { c.unsubscribe(); });
/* Generic native-authenticated transport. Definitions and scripts live only in ServiceNow. */
var nativeExecutionAdapter=(function(root){
 'use strict';
 async function read(call,options){
  options=options||{};
  if(!call||!/^[A-Za-z0-9_-]{1,200}$/.test(call.id||'')||!/^[a-f0-9]{32}$/.test(call.toolId||'')||
    !/^[0-9]{1,12}$/.test(call.revision||'')||!call.arguments||Array.isArray(call.arguments)||typeof call.arguments!=='object'||JSON.stringify(call.arguments).length>4096)
    throw new Error('read_rejected');
  if(typeof options.executeNative!=='function')throw new Error('native_transport_unavailable');
  if(options.signal)options.signal.throwIfAborted();
  // Fixed native entrypoint is injected by the widget; no URL/table/script/actor parameter.
  var response=await options.executeNative({id:call.toolId,revision:call.revision,args:call.arguments,callId:call.id});
  if(options.signal)options.signal.throwIfAborted();
  if(!response||response.error||!Object.prototype.hasOwnProperty.call(response,'result')||JSON.stringify(response.result).length>8192)throw new Error('read_rejected');
  return response.result;
 }
 function adapter(options){var seen=new Set();return async function(call){
  if(!call||seen.has(call.id))throw new Error('repeated_call');seen.add(call.id);if(seen.size>4)throw new Error('call_limit');
  try{return {id:call.id,result:await read(call,options)};}catch(error){return {id:call.id,error:error.message==='session_lost'?'session_lost':'read_rejected'};}
 };}
 return {read:read,adapter:adapter};
})(window);

  // Native session execution: no automatic service account fallback.
  c.executionTrace=[];
  c.executionBinding=null;
  c.execRequest=function(payload){
    if(payload.action==='start'&&c.data.catalogRolloutEnabled){payload.toolIds=Object.keys(c.selectedTools).filter(function(id){return c.selectedTools[id];});payload.skillIds=Object.keys(c.selectedSkills).filter(function(id){return c.selectedSkills[id];});}

    return new Promise(function(resolve,reject){var settled=false,timer=setTimeout(function(){if(!settled){settled=true;reject(new Error('Relay outcome unknown; do not automatically resend.'));}},25000);
      c.server.get({action:'executionRelay',request:payload}).then(function(response){if(settled)return;settled=true;clearTimeout(timer);var result=response&&response.data&&response.data.result;if(!result||!result.success){reject(new Error(result&&result.error||'Native relay rejected the operation.'));return;}resolve(result);},function(){if(settled)return;settled=true;clearTimeout(timer);reject(new Error('Native relay connection failed. Outcome unknown.'));});
    });
  };
  c.execPayload=function(action){return {action:action,execution_id:c.executionBinding.execution_id,authorization:c.executionBinding.authorization};};
  c.abandonExecution=function(){
    var binding=c.executionBinding;c.executionBinding=null;if(c.execAbort)c.execAbort.abort();if(c.execTimer){clearTimeout(c.execTimer);c.execTimer=null;}
    if(binding)c.execRequest({action:'unavailable',execution_id:binding.execution_id,authorization:binding.authorization}).catch(function(){});
  };
  c.sendExecution=function(){
    if(c.isLoading||!c.userInput)return;
    c.abandonExecution();c.unsubscribe();var generation=++c.lifecycle,user=c.userInput;c.userInput='';c.isLoading=true;c.isViewingHistory=false;c.executionTrace=[];
    var assistant={role:'assistant',content:''};c.executionMessage=assistant;
    var userBubble={role:'user',content:user};c.messages.push(userBubble);c.messages.push(assistant);c.scrollToBottom();
    c.execAbort=new AbortController();var adapter=nativeExecutionAdapter.adapter({signal:c.execAbort.signal,executeNative:function(request){return c.server.get({action:'catalogExecute',binding:c.executionBinding,callId:request.callId}).then(function(reply){return reply.data.catalogResult;});}});
    function paint(result){if(generation!==c.lifecycle)return;var terminal=['finished','completed','cancelled','unavailable','expired','error','failed'].indexOf(result.state)>=0;
      $scope.$evalAsync(function(){if(generation!==c.lifecycle)return;c.executionIdentity=result.identity;if(result.answer)assistant.content=result.answer;if(terminal){c.unsubscribe();if(result.state==='finished'||result.state==='completed')c.conversationHead=c.currentInferenceId;assistant.displayOnly=['error','failed','cancelled','expired','unavailable'].indexOf(result.state)>=0;c.isLoading=false;c.executionBinding=null;if(!result.answer)assistant.content=result.error||('Execution '+result.state+'.');}c.scrollToBottom();});return terminal;
    }
    function failed(error){if(generation!==c.lifecycle)return;c.abandonExecution();$scope.$evalAsync(function(){if(generation!==c.lifecycle)return;c.isLoading=false;c.unsubscribe();assistant.displayOnly=true;assistant.content=error.message||'Native execution failed.';c.scrollToBottom();});}
    function poll(){if(generation!==c.lifecycle||!c.executionBinding)return;
      c.execRequest(c.execPayload('poll')).then(function(result){
        if(generation!==c.lifecycle||paint(result))return;
        if(result.call){var call=result.call,trace={operation:'READ',target:call.arguments.sys_id,state:'pending',id:call.id};$scope.$evalAsync(function(){if(generation!==c.lifecycle)return;c.executionTrace.push(trace);});
          return adapter(call).then(function(output){if(generation!==c.lifecycle||!c.executionBinding)return;
            $scope.$evalAsync(function(){if(generation!==c.lifecycle)return;trace.state=output.error?'rejected':'read';trace.result=output.result||output.error;});
            var payload=c.execPayload('result');payload.id=output.id;if(output.error)payload.error=output.error;else payload.result=output.result;
            return c.execRequest(payload).then(function(reply){if(!paint(reply)&&generation===c.lifecycle&&c.executionBinding)c.execTimer=setTimeout(poll,750);});});
        }
        if(generation===c.lifecycle&&c.executionBinding)c.execTimer=setTimeout(poll,750);
      }).catch(failed);
    }
    var previousHead=c.conversationHead||null,turnId=Array.from(window.crypto.getRandomValues(new Uint8Array(16))).map(function(v){return ('0'+v.toString(16)).slice(-2);}).join('');
    c.execRequest({action:'start',prompt:user,previous_inference:previousHead,turnId:turnId,recordContext:c.attachedRecordPointer()}).then(function(result){
      if(generation!==c.lifecycle){c.execRequest({action:'unavailable',execution_id:result.execution_id,authorization:result.authorization}).catch(function(){});return;}
      if(typeof result.userMessage==='string')userBubble.content=result.userMessage;c.executionBinding={execution_id:result.execution_id,authorization:result.authorization};c.currentInferenceId=result.execution_id;
      c.watcherChannel=c.watchRecord('u_ai_inference','sys_id='+result.execution_id,function(msg){
        if(generation!==c.lifecycle||!c.isLoading)return;
        var streamed=msg&&msg.data&&msg.data.record&&msg.data.record.u_response&&msg.data.record.u_response.value;
        if(typeof streamed==='string'&&streamed.length){
          $scope.$evalAsync(function(){if(generation!==c.lifecycle||!c.isLoading)return;assistant.content=streamed;c.scrollToBottom();});
        } else {
          c.request({action:'getInference',inferenceId:result.execution_id},function(resp){
            if(generation!==c.lifecycle||!c.isLoading)return;
            if(resp&&resp.data&&resp.data.success&&resp.data.response){
              assistant.content=resp.data.response;c.scrollToBottom();
            }
          });
        }
      });
      paint(result);poll();
    }).catch(failed);
  };
  c.stopExecution=function(){
    // Invalidate even a start whose binding has not arrived. Its late ACK is abandoned above.
    var generation=++c.lifecycle,assistant=c.executionMessage;if(assistant)assistant.displayOnly=true;
    var payload=c.executionBinding?c.execPayload('cancel'):null;c.executionBinding=null;
    if(c.execAbort)c.execAbort.abort();if(c.execTimer){clearTimeout(c.execTimer);c.execTimer=null;}
    $scope.$evalAsync(function(){if(generation!==c.lifecycle)return;c.isLoading=false;if(assistant)assistant.content=payload?'Cancellation requested; server confirmation pending.':'Start outcome unknown; any late binding will be abandoned.';c.scrollToBottom();});
    if(!payload)return;
    c.execRequest(payload).then(function(result){$scope.$evalAsync(function(){if(generation!==c.lifecycle)return;c.isLoading=false;if(assistant)assistant.content=result.state==='cancelled'?'Generation cancelled.':'Execution '+result.state+'.';c.scrollToBottom();});},function(error){$scope.$evalAsync(function(){if(generation!==c.lifecycle)return;c.isLoading=false;c.unsubscribe();if(assistant)assistant.content='Server cancellation unconfirmed: '+error.message;c.scrollToBottom();});});
  };
  c.executionUnload=function(){c.abandonExecution();};
  if(c.data.executionEnabled)window.addEventListener('pagehide',c.executionUnload);
  $scope.$on('$destroy',function(){c.lifecycle++;c.abandonExecution();if(c.data.executionEnabled)window.removeEventListener('pagehide',c.executionUnload);});

};
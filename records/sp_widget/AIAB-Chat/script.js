(function() {
  var enabled = gs.getProperty('ai_in_a_box.feature.chat.enabled') === 'true' && gs.getUserName() !== 'guest';
  var roles = (gs.getProperty('ai_in_a_box.feature.chat.roles', '') || '').split(',');
  var hasConfiguredRole = false;
  var hasRole = false;
  for (var ri = 0; ri < roles.length; ri++) {
    var role = roles[ri].trim();
    if (role) {
      hasConfiguredRole = true;
      if (gs.hasRole(role)) {
        hasRole = true;
      }
    }
  }
  if (hasConfiguredRole && !hasRole) {
    enabled = false;
  }
  data.executionEnabled = gs.getProperty('ai_in_a_box.feature.execution.enabled', 'false') === 'true';
  data.chatEnabled = enabled;
  data.options = options;
  data.previousChats = [];
  if (!enabled) {
    if (input && input.action) {
      data.success = false;
      data.error = 'Chat is not enabled for this user.';
    }
    return;
  }
  data.embedded = $sp.getParameter('embedded') === 'true';
  data.recordTable = $sp.getParameter('record_table') || '';
  data.recordSysId = $sp.getParameter('record_sys_id') || '';
  data.recordDisplay = '';

  function readable(gr, field) {
    return gr.isValidField(field) && gr.getElement(field).canRead();
  }

  function target(table, id) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(table || '') || /^sys_/.test(table) || !/^[0-9a-f]{32}$/.test(id || '')) {
      return null;
    }
    var gr = new GlideRecordSecure(table);
    if (!gr.isValid() || !gr.get(id) || !gr.canRead()) {
      return null;
    }
    return gr;
  }

  function owned(id) {
    if (!/^[0-9a-f]{32}$/.test(id || '')) {
      return null;
    }
    var gr = new GlideRecordSecure('u_ai_inference');
    gr.addQuery('sys_id', id);
    gr.addQuery('sys_created_by', gs.getUserName());
    gr.addQuery('u_type', 'chat');
    gr.setLimit(1);
    gr.query();
    if (!gr.next() || !gr.canRead() || !readable(gr, 'u_state') || !readable(gr, 'u_response')) {
      return null;
    }
    var owner = gr.getValue('u_requested_by');
    if (!readable(gr, 'sys_created_by') || !readable(gr, 'u_requested_by') || owner !== String(gs.getUserID())) {
      return null;
    }
    return gr;
  }

  function failure(message) {
    data.success = false;
    data.error = message;
  }

  var contextRecord = null;
  if (data.recordTable && data.recordSysId) {
    contextRecord = target(data.recordTable, data.recordSysId);
  }
  if (contextRecord) {
    var labelField = null;
    if (readable(contextRecord, 'number')) {
      labelField = 'number';
    }
    if (!labelField && readable(contextRecord, 'name')) {
      labelField = 'name';
    }
    if (labelField) {
      data.recordDisplay = contextRecord.getDisplayValue(labelField);
    }
  }
  data.currentRecordContext = null;
  data.contextError = '';
  if (data.recordTable || data.recordSysId) {
    try {
      data.currentRecordContext = new ExecutionRelayAIAB()._context({
        table: data.recordTable,
        sys_id: data.recordSysId
      });
    } catch (contextError) {
      data.contextError = 'Current incident context is unavailable.';
    }
  }

  function historyStatus(gr) {
    var state = gr.getValue('u_state') || '';
    var failed = state === 'error' || state === 'failed';
    if (readable(gr, 'u_callback_receipt')) {
      try {
        var receipt = JSON.parse(gr.getValue('u_callback_receipt') || '{}');
        if (['error', 'tool_iteration_limit', 'failed'].indexOf(receipt.finished) >= 0) {
          failed = true;
        }
      } catch (ignore) {
        // Ignore non-JSON receipts.
      }
    }
    if (failed) {
      return 'Failed';
    }
    var labels = {
      finished: 'Completed',
      completed: 'Completed',
      cancelled: 'Cancelled',
      requested: 'Requested',
      'new': 'New'
    };
    if (labels[state]) {
      return labels[state];
    }
    var fallback = String(state).substring(0, 80);
    if (fallback) {
      return fallback;
    }
    return 'Unknown';
  }

  function extractPromptText(rawText) {
    if (!rawText) {
      return '';
    }
    try {
      var parsed = JSON.parse(rawText);
      if (parsed && parsed.context_kind === 'actor_readable_current_record' && typeof parsed.request === 'string') {
        return parsed.request;
      }
      if (Array.isArray(parsed)) {
        for (var i = 0; i < parsed.length; i++) {
          if (parsed[i] && parsed[i].role === 'user' && typeof parsed[i].content === 'string') {
            return extractPromptText(parsed[i].content);
          }
        }
      }
    } catch (ignore) {
      // Plain text prompt.
    }
    return String(rawText);
  }

  function historyPreview(gr) {
    var text = extractPromptText(gr.getValue('u_prompt') || '');
    if (text) {
      return text.substring(0, 120);
    }
    return 'Chat conversation';
  }

  data.catalog = new CatalogPolicyAIAB().index();
  data.catalogRolloutEnabled = gs.getProperty('ai_in_a_box.feature.instance_catalogs.enabled', 'false') === 'true';
  if (!input || !input.action) {
    return;
  }

  try {
    // Service Portal widget API already enforces native session auth/CSRF.
    if (input.action === 'currentRecordContext') {
      try {
        data.currentRecordContext = new ExecutionRelayAIAB()._context(input.recordContext);
        data.success = true;
      } catch (contextError) {
        data.currentRecordContext = null;
        data.success = false;
        data.error = 'Current incident context is unavailable.';
      }
      return;
    }
    if (input.action === 'catalogExecute') {
      data.catalogResult = new ExecutionRelayAIAB().executePending(input.binding, input.callId);
      return;
    }
    if (input.action === 'executionRelay') {
      data.result = new ExecutionRelayAIAB().run(input.request, true);
      return;
    }
    if (input.action === 'createChat') {
      failure('Use the native interactive execution relay.');
      return;
    }
    if (input.action === 'getInference') {
      var get = owned(input.inferenceId);
      if (!get) {
        failure('Inference not found or access denied.');
        return;
      }
      data.success = true;
      data.response = get.getValue('u_response') || '';
      data.state = get.getValue('u_state');
      data.failed = data.state === 'error';
      if (readable(get, 'u_callback_receipt')) {
        try {
          var receipt = JSON.parse(get.getValue('u_callback_receipt') || '{}');
          data.finishReason = receipt.finished || null;
          if (['error', 'tool_iteration_limit'].indexOf(receipt.finished) >= 0) {
            data.failed = true;
          }
        } catch (e) {
          // Ignore invalid receipt JSON.
        }
      }
      return;
    }
    if (input.action === 'listConversations') {
      var offset = Number(input.offset || 0);
      if (!isFinite(offset) || offset < 0 || offset !== Math.floor(offset) || offset > 1000) {
        failure('Invalid history page.');
        return;
      }
      var history = new GlideRecordSecure('u_ai_inference');
      history.addQuery('sys_created_by', gs.getUserName());
      history.addQuery('u_requested_by', gs.getUserID());
      history.addQuery('u_type', 'chat');
      history.orderByDesc('sys_created_on');
      history.orderByDesc('sys_id');
      history.setLimit(1000);
      history.query();
      data.conversations = [];
      var grouped = {};
      var seen = 0;
      data.hasMore = false;
      while (history.next()) {
        if (!history.canRead() || !readable(history, 'sys_created_by') || !readable(history, 'u_requested_by')) {
          continue;
        }
        if (history.getValue('sys_created_by') !== gs.getUserName() || history.getValue('u_requested_by') !== String(gs.getUserID())) {
          continue;
        }
        if (!readable(history, 'u_prompt') || !readable(history, 'u_state') || !readable(history, 'sys_created_on')) {
          continue;
        }
        var group = String(history.getValue('u_chat') || history.getUniqueValue());
        if (grouped[group]) {
          continue;
        }
        grouped[group] = true;
        if (seen++ < offset) {
          continue;
        }
        if (data.conversations.length === 20) {
          data.hasMore = true;
          break;
        }
        data.conversations.push({
          sys_id: String(history.getUniqueValue()),
          preview: historyPreview(history),
          status: historyStatus(history),
          created: history.getDisplayValue('sys_created_on')
        });
      }
      data.nextOffset = offset + data.conversations.length;
      data.hasMore = data.hasMore && data.nextOffset <= 1000;
      data.success = true;
      return;
    }
    if (input.action === 'loadConversation') {
      var load = owned(input.conversationId);
      if (!load || !readable(load, 'u_prompt')) {
        failure('Conversation not found or access denied.');
        return;
      }
      var persisted;
      try {
        persisted = new ExecutionRelayAIAB().stored(load);
      } catch (invalid) {
        failure('Legacy or unverified history is read-only; start a new conversation.');
        return;
      }
      data.messages = persisted.history;
      if (load.getValue('u_state') !== 'finished') {
        data.messages = data.messages.concat([{
          role: 'assistant',
          displayOnly: true,
          content: load.getValue('u_response') || 'Outcome not completed; no automatic replay.'
        }]);
      }
      data.success = true;
      data.conversationId = String(load.getUniqueValue());
      data.conversationStatus = historyStatus(load);
      return;
    }
    if (input.action === 'cancelInference') {
      var cancel = owned(input.inferenceId);
      if (!cancel) {
        failure('Inference not found or access denied.');
        return;
      }
      var before = cancel.getValue('u_state');
      if (['new', 'requested'].indexOf(before) < 0) {
        data.success = true;
        data.state = before;
        data.alreadyTerminal = true;
        return;
      }
      if (!cancel.canWrite() || !cancel.getElement('u_state').canWrite()) {
        failure('Cancellation is not permitted.');
        return;
      }
      data.serverConfirmed = new global.AjaxAIAB()._cancelOnServer(cancel.getUniqueValue());
      var fresh = owned(input.inferenceId);
      if (!fresh) {
        failure('Inference is no longer readable.');
        return;
      }
      if (['new', 'requested'].indexOf(fresh.getValue('u_state')) >= 0) {
        var update = new GlideRecord('u_ai_inference');
        update.addQuery('sys_id', fresh.getUniqueValue());
        update.addQuery('sys_created_by', gs.getUserName());
        update.addQuery('u_state', 'IN', 'new,requested');
        update.addQuery('sys_mod_count', fresh.getValue('sys_mod_count'));
        update.setValue('u_state', 'cancelled');
        update.updateMultiple();
      }
      var after = owned(input.inferenceId);
      data.success = Boolean(after);
      data.state = '';
      if (after) {
        data.state = after.getValue('u_state');
      }
      if (!data.serverConfirmed) {
        data.warning = 'Stopped locally; server cancellation is unconfirmed.';
      }
      return;
    }
    failure('Unsupported action.');
  } catch (e) {
    failure('Chat request failed. Please retry only after checking the existing inference.');
  }
})();

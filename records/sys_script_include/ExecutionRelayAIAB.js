var ExecutionRelayAIAB = Class.create();
ExecutionRelayAIAB.prototype = {
  initialize: function() {
    this.auth = new ExecutionAuthAIAB();
  },

  run: function(b, csrfVerified) {
    try {
      if (gs.getProperty('ai_in_a_box.feature.execution.enabled', 'false') !== 'true') {
        return this._error(503, 'Execution pilot disabled');
      }
      if (!csrfVerified || !gs.getSession().isLoggedIn() || gs.getUserName() === 'guest' || gs.getUserName() === 'aiab_service') {
        return this._error(403, 'Authenticated native browser session required');
      }
      var roles = String(gs.getProperty('ai_in_a_box.feature.chat.roles', '')).split(',');
      var configured = false;
      var allowed = false;
      for (var i = 0; i < roles.length; i++) {
        var roleName = roles[i].trim();
        if (roleName) {
          configured = true;
          if (gs.hasRole(roleName)) {
            allowed = true;
          }
        }
      }
      if (gs.getProperty('ai_in_a_box.feature.chat.enabled', 'false') !== 'true' || (configured && !allowed)) {
        return this._error(403, 'Chat not enabled for this actor');
      }
      if (!b || Object.prototype.toString.call(b) !== '[object Object]' || JSON.stringify(b).length > 16384) {
        return this._error(400, 'Invalid request');
      }
      var keys = [
        'action', 'execution_id', 'authorization', 'prompt', 'id',
        'result', 'error', 'toolIds', 'skillIds', 'previous_inference',
        'turnId', 'recordContext'
      ];
      for (var k in b) {
        if (keys.indexOf(k) < 0) {
          return this._error(400, 'Unknown request field');
        }
      }
      if (['start', 'poll', 'result', 'cancel', 'unavailable', 'status'].indexOf(b.action) < 0) {
        return this._error(400, 'Unsupported action');
      }
      if (b.action === 'start') {
        return this._start(b);
      }
      return this._operation(b);
    } catch (e) {
      var msg = this._errorMessage(e);
      gs.error('ExecutionRelayAIAB.run failed: ' + msg);
      return this._error(502, 'Execution request failed (' + msg + '); outcome may be unknown. Do not automatically retry.');
    }
  },

  _errorMessage: function(err) {
    if (!err) {
      return 'unknown';
    }
    if (err.message) {
      return String(err.message);
    }
    return String(err);
  },

  _formatStatusError: function(status) {
    if (!status || !status.error) {
      return undefined;
    }
    if (typeof status.error === 'string') {
      return status.error.substring(0, 500);
    }
    if (status.error.message) {
      return String(status.error.message).substring(0, 500);
    }
    return JSON.stringify(status.error).substring(0, 500);
  },

  _canonicalJson: function(v) {
    if (v === null || typeof v !== 'object') {
      return JSON.stringify(v);
    }
    if (Array.isArray(v)) {
      var arr = [];
      for (var i = 0; i < v.length; i++) {
        arr.push(this._canonicalJson(v[i]));
      }
      return '[' + arr.join(',') + ']';
    }
    var ks = Object.keys(v).sort();
    var parts = [];
    for (var j = 0; j < ks.length; j++) {
      if (v[ks[j]] !== undefined) {
        parts.push(JSON.stringify(ks[j]) + ':' + this._canonicalJson(v[ks[j]]));
      }
    }
    return '{' + parts.join(',') + '}';
  },

  _error: function(status, message) {
    return { success: false, status: status, error: message };
  },

  _context: function(c) {
    if (c === undefined || c === null) {
      return null;
    }
    var hasUnknownKey = Object.keys(c).some(function(k) {
      return ['table', 'sys_id', 'display'].indexOf(k) < 0;
    });
    if (Object.prototype.toString.call(c) !== '[object Object]' || hasUnknownKey || c.table !== 'incident' || typeof c.sys_id !== 'string' || !/^[a-f0-9]{32}$/.test(c.sys_id)) {
      throw new Error('Current incident context unavailable');
    }
    // The browser supplies only a pointer. Never trust its display or field values.
    var row = new GlideRecordSecure('incident');
    if (!row.get(c.sys_id) || !row.canRead()) {
      throw new Error('Current incident context unavailable');
    }
    var out = { table: 'incident', sys_id: c.sys_id, display: '', fields: {} };
    var fields = ['number', 'short_description', 'state', 'priority'];
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (!row.isValidField(f) || !row.getElement(f).canRead()) {
        continue;
      }
      var maxLen = 80;
      if (f === 'short_description') {
        maxLen = 500;
      }
      out.fields[f] = String(row.getDisplayValue(f) || '').substring(0, maxLen);
    }
    out.display = out.fields.number || '';
    return out;
  },

  _terminalAnswer: function(status) {
    if (status.error_code === 'budget_exhausted') {
      var b = status.budget;
      var counts = '';
      var validBudget = b &&
        typeof b.used === 'number' &&
        typeof b.limit === 'number' &&
        isFinite(b.used) &&
        isFinite(b.limit) &&
        b.used === Math.floor(b.used) &&
        b.limit === Math.floor(b.limit) &&
        b.limit > 0 &&
        b.used >= b.limit &&
        b.used <= 1000000;
      if (validBudget) {
        counts = ' (' + b.used + ' of ' + b.limit + ' provider attempts used)';
      }
      return 'Pilot budget exhausted' + counts + '. No automatic retry.';
    }
    if (typeof status.answer === 'string' && status.answer) {
      return status.answer.substring(0, 8000);
    }
    if (['finished', 'completed'].indexOf(status.state) >= 0) {
      return 'Execution completed without a text answer.';
    }
    var stateLabel = 'error';
    if (['cancelled', 'expired', 'unavailable', 'error', 'failed'].indexOf(status.state) >= 0) {
      stateLabel = status.state;
    }
    var errReason = this._formatStatusError(status) || '';
    var detail = '';
    if (errReason) {
      detail = ': ' + errReason;
    }
    return 'Execution ended (' + stateLabel + ')' + detail + '. No operation was replayed.';
  },

  _random: function() {
    return this.auth._sha(GlideSecureRandomUtil.getSecureRandomString(64)).substring(0, 32);
  },

  _password: function() {
    var value = String(gs.getProperty('ai_in_a_box.config.server.aiiab.auth', ''));
    var idx = value.indexOf(':');
    if (idx < 1 || value.length - idx - 1 < 24) {
      throw new Error('Backend authentication unavailable');
    }
    return value.substring(idx + 1);
  },

  _signed: function(state) {
    var body = JSON.stringify(state);
    return {
      body: body,
      mac: this.auth._hmac(this._password(), 'aiab-native-binding-v1\n' + body)
    };
  },

  _equal: function(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
      return false;
    }
    var diff = 0;
    for (var i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  },

  _owned: function(id) {
    if (typeof id !== 'string' || !/^[a-f0-9]{32}$/.test(id)) {
      throw new Error('Invalid owned resource');
    }
    var r = new GlideRecordSecure('u_ai_inference');
    if (!r.get(id) || !r.canRead() || !r.canWrite()) {
      throw new Error('Owned resource unavailable');
    }
    if (!r.getElement('u_requested_by') || !r.getElement('u_requested_by').canRead()) {
      throw new Error('Owned resource unavailable');
    }
    if (String(r.getValue('u_requested_by')) !== String(gs.getUserID()) || r.getValue('sys_created_by') !== gs.getUserName() || r.getValue('u_type') !== 'chat') {
      throw new Error('Owned resource unavailable');
    }
    return r;
  },

  _runtime: function(row) {
    var raw = String(row.getValue('u_callback_receipt') || '');
    if (!raw) {
      return {};
    }
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
      return {};
    } catch (e) {
      return {};
    }
  },

  _history: function(row) {
    var chain = [];
    var cur = row;
    var seen = {};
    var guard = 0;
    while (cur && guard++ < 20) {
      var cid = String(cur.getUniqueValue());
      if (seen[cid]) {
        break;
      }
      seen[cid] = true;
      var promptText = String(cur.getValue('u_prompt') || '');
      var answerText = String(cur.getValue('u_response') || '');
      if (answerText) {
        chain.unshift({ role: 'assistant', content: answerText.substring(0, 1200) });
      }
      if (promptText) {
        chain.unshift({ role: 'user', content: promptText });
      }
      var parentId = String(cur.getValue('u_parent') || '');
      if (!parentId) {
        break;
      }
      try {
        cur = this._owned(parentId);
      } catch (e) {
        break;
      }
    }
    return chain;
  },

  _load: function(row, capability) {
    var rt = this._runtime(row);
    var stateVal = String(row.getValue('u_state') || '');
    var parentVal = String(row.getValue('u_parent') || '');
    var s = {
      version: 2,
      inference: String(row.getUniqueValue()),
      chat: String(row.getValue('u_chat') || row.getUniqueValue()),
      parent: parentVal || null,
      turnId: String(row.getValue('u_turn_id') || ''),
      owner: String(row.getValue('u_requested_by') || ''),
      sessionHash: String(row.getValue('u_session_hash') || ''),
      tabHash: String(row.getValue('u_tab_hash') || ''),
      nonce: String(row.getValue('u_nonce') || ''),
      expires: Number(row.getValue('u_expires_at') || 0),
      execution: rt.execution || null,
      call: rt.call || null,
      busy: rt.busy || null,
      readIssued: rt.readIssued || null,
      resultHash: rt.resultHash || null,
      catalogRefs: rt.catalogRefs || null,
      catalogPromptHash: rt.catalogPromptHash || null,
      terminal: Boolean(rt.terminal) || ['finished', 'cancelled', 'error'].indexOf(stateVal) >= 0,
      finalState: rt.finalState || null
    };
    if (s.owner !== String(gs.getUserID()) || s.sessionHash !== this.auth._sha(String(gs.getSessionID())) || typeof capability !== 'string' || !this._equal(s.tabHash, this.auth._sha(capability))) {
      throw new Error('Session binding rejected');
    }
    return s;
  },

  _save: function(row, state, fields) {
    var rt = JSON.stringify({
      execution: state.execution || null,
      call: state.call || null,
      busy: state.busy || null,
      readIssued: state.readIssued || null,
      resultHash: state.resultHash || null,
      catalogRefs: state.catalogRefs || null,
      catalogPromptHash: state.catalogPromptHash || null,
      terminal: Boolean(state.terminal),
      finalState: state.finalState || null
    });
    var u = new GlideRecord('u_ai_inference');
    u.addQuery('sys_id', row.getUniqueValue());
    u.addQuery('sys_created_by', gs.getUserName());
    u.addQuery('u_requested_by', gs.getUserID());
    u.addQuery('sys_mod_count', row.getValue('sys_mod_count'));
    u.setValue('u_chat', state.chat || row.getUniqueValue());
    if (state.parent) {
      u.setValue('u_parent', state.parent);
    }
    if (state.turnId) {
      u.setValue('u_turn_id', state.turnId);
    }
    if (state.sessionHash) {
      u.setValue('u_session_hash', state.sessionHash);
    }
    if (state.tabHash) {
      u.setValue('u_tab_hash', state.tabHash);
    }
    if (state.nonce) {
      u.setValue('u_nonce', state.nonce);
    }
    if (state.expires) {
      u.setValue('u_expires_at', String(state.expires));
    }
    u.setValue('u_callback_receipt', rt);
    if (fields) {
      for (var k in fields) {
        if (['u_state', 'u_response'].indexOf(k) < 0 || !row.isValidField(k) || !row.getElement(k).canWrite()) {
          throw new Error('Field not writable');
        }
        u.setValue(k, fields[k]);
      }
    }
    u.updateMultiple();
    var after = this._owned(String(row.getUniqueValue()));
    if (String(after.getValue('u_callback_receipt') || '') !== rt) {
      throw new Error('Concurrent record edit');
    }
    return after;
  },

  _http: function(method, path, body, state) {
    var serialized = '';
    if (method !== 'GET') {
      serialized = JSON.stringify(body);
    }
    var headers = this.auth.headers(method, path, serialized, state.chat, state.nonce);
    var rest = new sn_ws.RESTMessageV2();
    rest.setEndpoint('https://dev.getaiinabox.com' + path);
    rest.setHttpMethod(method);
    rest.setHttpTimeout(12000);
    rest.setRequestHeader('Accept', 'application/json');
    rest.setRequestHeader('Content-Type', 'application/json');
    for (var key in headers) {
      rest.setRequestHeader(key, headers[key]);
    }
    if (method !== 'GET') {
      rest.setRequestBody(serialized);
    }
    // Exactly one send. Never replay start/result/cancel after uncertain failures.
    var response = rest.execute();
    var status = response.getStatusCode();
    var text = String(response.getBody() || '');
    if (status < 200 || status >= 300 || text.length > 65536) {
      throw new Error('Backend request rejected HTTP ' + status);
    }
    return JSON.parse(text);
  },

  _start: function(b) {
    if (typeof b.prompt !== 'string' || !b.prompt.trim() || b.execution_id || b.authorization || b.id || b.result || b.error) {
      return this._error(400, 'Invalid start');
    }
    if (typeof b.turnId !== 'string' || !/^[a-f0-9]{32}$/.test(b.turnId)) {
      return this._error(400, 'Fresh explicit turn identity required');
    }
    // Browser sends only this turn's user text. Prior authority is loaded below.
    var prior = null;
    var previous = null;
    var history = [];
    var conversation = null;
    var chat = null;
    var rootRow = null;
    if (b.previous_inference) {
      prior = this._owned(b.previous_inference);
      previous = this.stored(prior);
      if (previous.version !== 2 || !previous.terminal || previous.finalState !== 'finished' || !Array.isArray(previous.history)) {
        return this._error(409, 'Prior outcome not definitively completed; do not replay');
      }
      chat = previous.chat;
      rootRow = this._owned(chat);
      conversation = this._conversation(rootRow);
      if (conversation.head !== String(prior.getUniqueValue())) {
        return this._error(409, 'Turn already claimed or conversation held');
      }
      if (conversation.blocked) {
        var blocking = new GlideRecordSecure('u_ai_inference');
        var isStillActive = conversation.turnId &&
          blocking.get(conversation.turnId) &&
          ['requested', 'new'].indexOf(String(blocking.getValue('u_state') || '')) >= 0;
        if (isStillActive) {
          return this._error(409, 'Turn still in progress');
        }
      }
      history = previous.history;
    }
    var currentContext;
    try {
      currentContext = this._context(b.recordContext);
    } catch (contextError) {
      return this._error(403, 'Current incident context is unavailable. Refresh the record or start without record context.');
    }
    var userContent = b.prompt;
    if (currentContext) {
      userContent = JSON.stringify({
        request: b.prompt,
        current_record: currentContext,
        context_kind: 'actor_readable_current_record'
      });
    }
    history = history.concat([{ role: 'user', content: userContent }]);
    var prompt = JSON.stringify(history);
    if (prompt.length > 4000 || String(GlideStringUtil.base64Encode(prompt)).length > 5464) {
      return this._error(413, 'Accumulated history exceeds bounded prompt size');
    }
    var catalogEnabled = gs.getProperty('ai_in_a_box.feature.instance_catalogs.enabled', 'false') === 'true';
    var selected = null;
    if (catalogEnabled) {
      selected = new InteractiveCatalogAIAB().prepare(b.toolIds, b.skillIds);
    }
    if (!catalogEnabled && (b.toolIds !== undefined || b.skillIds !== undefined)) {
      return this._error(409, 'Native catalog rollout is disabled');
    }
    var duplicate = new GlideRecordSecure('u_ai_inference');
    if (duplicate.get(b.turnId)) {
      return this._error(409, 'Turn identity already persisted; do not replay');
    }
    if (chat) {
      this._writeConversation(rootRow, {
        kind: 'conversation-v2',
        owner: String(gs.getUserID()),
        chat: chat,
        head: conversation.head,
        blocked: true,
        turnId: b.turnId
      });
    }
    var row = new GlideRecordSecure('u_ai_inference');
    row.initialize();
    row.setNewGuidValue(b.turnId);
    if (!row.canCreate()) {
      return this._error(403, 'Chat creation denied');
    }
    // Native execution is already requested; legacy Fetch Inference only triggers
    // on NEW. No shared BR is disabled and no production workflow is suppressed.
    row.setValue('u_type', 'chat');
    row.setValue('u_state', 'requested');
    row.setValue('u_requested_by', gs.getUserID());
    row.setValue('u_prompt', userContent);
    row.setValue('u_chat', chat || b.turnId);
    if (prior) {
      row.setValue('u_parent', String(prior.getUniqueValue()));
    }
    row.setValue('u_turn_id', b.turnId);
    if (selected && selected.tools && selected.tools.length) {
      row.setValue('u_tools_included', selected.tools.map(function(t) { return t.id; }).join(','));
    }
    var id = row.insert();
    if (!id) {
      throw new Error('History create failed');
    }
    row = this._owned(String(id));
    var capability = this._random();
    var parentId = null;
    if (prior) {
      parentId = String(prior.getUniqueValue());
    }
    var nonce = this._random();
    if (previous && previous.nonce) {
      nonce = previous.nonce;
    }
    var s = {
      version: 2,
      inference: String(id),
      parent: parentId,
      turnId: b.turnId,
      history: history,
      owner: String(gs.getUserID()),
      chat: chat || String(id),
      sessionHash: this.auth._sha(String(gs.getSessionID())),
      tabHash: this.auth._sha(capability),
      nonce: nonce,
      expires: Number(new GlideDateTime().getNumericValue()) + 60000,
      execution: null,
      call: null,
      busy: this._random(),
      terminal: false
    };
    if (selected) {
      s.catalogRefs = new InteractiveCatalogAIAB().refs(selected);
      s.catalogPromptHash = this.auth._sha(prompt);
    }
    row = this._save(row, s);
    if (!chat) {
      this._writeConversation(row, {
        kind: 'conversation-v2',
        owner: s.owner,
        chat: s.chat,
        head: String(id),
        blocked: true,
        turnId: b.turnId
      });
      row = this._owned(String(id));
    }
    try {
      var startBody = { mode: 'interactive', prompt: prompt, turnId: b.turnId };
      if (selected) {
        startBody.toolIds = selected.tools.map(function(t) { return t.id; });
        startBody.skillIds = selected.skills.map(function(sk) { return sk.id; });
        startBody.nativeCatalogProof = new InteractiveCatalogAIAB().issue(s, 'start');
      }
      var started = this._http('POST', '/execution/v1/start', startBody, s);
      if (!started || typeof started.id !== 'string' || !/^[A-Za-z0-9_-]{1,200}$/.test(started.id) || started.mode !== 'interactive') {
        throw new Error('Invalid start acknowledgment');
      }
      s.execution = started.id;
      s.busy = null;
      row = this._save(row, s);
      return {
        success: true,
        userMessage: userContent,
        execution_id: String(id),
        authorization: capability,
        conversation_id: s.chat,
        state: 'running',
        identity: { kind: 'interactive', native_user: s.owner },
        limits: 'DEV pilot: 4 KiB prompt, 60 seconds, 128 output tokens per provider attempt'
      };
    } catch (e) {
      var detail = this._errorMessage(e);
      gs.error('ExecutionRelayAIAB start failed for ' + String(id) + ': ' + detail);
      s.terminal = true;
      s.busy = null;
      this._save(row, s, { u_state: 'error' });
      return this._error(502, 'Start outcome unknown (' + detail + '); existing native chat ' + String(id) + '. Do not resend automatically.');
    }
  },

  _nativeStateFor: function(execState) {
    if (execState === 'cancelled') {
      return 'cancelled';
    }
    if (['finished', 'completed'].indexOf(execState) >= 0) {
      return 'finished';
    }
    return 'error';
  },

  _operation: function(b) {
    if (b.prompt !== undefined || b.recordContext !== undefined) {
      return this._error(400, 'Unexpected prompt');
    }
    var row = this._owned(b.execution_id);
    var s = this._load(row, b.authorization);
    var now = Number(new GlideDateTime().getNumericValue());
    if (!s.execution || (s.busy && ['cancel', 'unavailable'].indexOf(b.action) < 0)) {
      return this._error(409, 'Execution unavailable or operation already in flight');
    }
    if (s.terminal) {
      return {
        success: true,
        state: s.finalState || 'error',
        answer: row.getValue('u_response') || '',
        identity: { kind: 'interactive', native_user: s.owner }
      };
    }
    if (now > s.expires) {
      s.terminal = true;
      s.finalState = 'expired';
      this._save(row, s, { u_state: 'error' });
      return {
        success: true,
        state: 'expired',
        answer: 'Execution expired.',
        identity: { kind: 'interactive', native_user: s.owner }
      };
    }
    if (['requested', 'new'].indexOf(row.getValue('u_state')) < 0) {
      return this._error(409, 'Native record is terminal');
    }
    if (b.action === 'result') {
      if (s.catalogRefs) {
        new InteractiveCatalogAIAB().recheck(s);
      }
      if (!s.call || b.id !== s.call.id) {
        return this._error(409, 'No matching pending read');
      }
      if (b.error !== undefined) {
        if (['session_lost', 'read_rejected'].indexOf(b.error) < 0 || b.result !== undefined) {
          return this._error(400, 'Invalid read error');
        }
      }
      if (b.error === undefined) {
        try {
          new CatalogPolicyAIAB().tool(s.call.toolId, s.call.revision);
        } catch (e) {
          return this._error(403, 'Tool availability revoked');
        }
        if (!s.resultHash || this.auth._sha(this._canonicalJson(b.result)) !== s.resultHash || !this._validResult(b.result, s.call.arguments.sys_id, Boolean(s.catalogRefs))) {
          return this._error(403, 'Unverified native result');
        }
      }
    }
    if (b.action !== 'result' && (b.result !== undefined || b.error !== undefined || b.id !== undefined)) {
      return this._error(400, 'Unexpected operation fields');
    }
    s.busy = this._random();
    row = this._save(row, s);
    var base = '/execution/v1/' + s.execution;
    try {
      var reply;
      var status = this._http('GET', base, null, s);
      var alreadyTerminal = ['finished', 'completed', 'cancelled', 'unavailable', 'expired', 'error', 'failed'].indexOf(status.state) >= 0;
      if (b.action !== 'status' && !alreadyTerminal) {
        var grant = this._http('POST', base + '/grant', { purpose: b.action }, s);
        if (!grant || typeof grant.authorization !== 'string') {
          throw new Error('Grant unavailable');
        }
        var data = { authorization: grant.authorization };
        if (b.action === 'result') {
          data.id = b.id;
          if (b.error) {
            data.error = b.error;
          }
          if (!b.error) {
            data.result = b.result;
          }
          if (s.catalogRefs) {
            data.nativeCatalogProof = new InteractiveCatalogAIAB().issue(s, 'result', b.id, b.result, b.error);
          }
        }
        reply = this._http('POST', base + '/' + b.action, data, s);
      }
      status = this._http('GET', base, null, s);
      if (!status || status.mode !== 'interactive' || !status.identity || status.identity.kind !== 'interactive' || status.identity.native_user !== s.owner) {
        throw new Error('Backend identity mismatch');
      }
      if (reply && reply.call) {
        var catalog = new CatalogPolicyAIAB().index();
        var approved = null;
        for (var ti = 0; ti < catalog.tools.length; ti++) {
          if (catalog.tools[ti].definition['function'].name === reply.call.name) {
            approved = catalog.tools[ti];
          }
        }
        if (!approved || !reply.call.arguments || typeof reply.call.id !== 'string') {
          throw new Error('Unavailable native read');
        }
        if (s.catalogRefs) {
          new InteractiveCatalogAIAB().recheck(s);
          var chosen = false;
          for (var ci = 0; ci < s.catalogRefs.tools.length; ci++) {
            if (s.catalogRefs.tools[ci].id === approved.id && s.catalogRefs.tools[ci].revision === approved.revision) {
              chosen = true;
            }
          }
          if (!chosen) {
            throw new Error('Unselected native read');
          }
        }
        new CatalogPolicyAIAB().validate(approved.definition['function'].parameters, reply.call.arguments);
        reply.call.toolId = approved.id;
        reply.call.revision = approved.revision;
        if (!s.call || s.call.id !== reply.call.id) {
          s.readIssued = null;
          s.resultHash = null;
        }
        s.call = reply.call;
      }
      if (b.action === 'result') {
        s.call = null;
      }
      var terminal = ['finished', 'completed', 'cancelled', 'unavailable', 'expired', 'error', 'failed'].indexOf(status.state) >= 0;
      s.terminal = terminal;
      s.finalState = null;
      if (terminal) {
        s.finalState = status.state;
      }
      s.busy = null;
      var fields = {};
      if (terminal) {
        status.answer = this._terminalAnswer(status);
        fields.u_state = this._nativeStateFor(status.state);
        fields.u_response = '';
        if (typeof status.answer === 'string') {
          fields.u_response = status.answer.substring(0, 8000);
        }
      }
      if (terminal && status.state === 'finished') {
        this._complete(s, status);
      }
      this._save(this._owned(String(row.getUniqueValue())), s, fields);
      if (terminal && status.state === 'finished') {
        this._release(s);
      }
      var statusErr = this._formatStatusError(status);
      var answerOut = String(row.getValue('u_response') || '');
      if (typeof status.answer === 'string' && status.answer) {
        answerOut = status.answer;
      }
      var pendingCall = null;
      if (reply && reply.call) {
        pendingCall = reply.call;
      }
      return {
        success: true,
        state: status.state,
        answer: answerOut.substring(0, 8000),
        identity: { kind: 'interactive', native_user: s.owner },
        call: pendingCall,
        error: statusErr
      };
    } catch (e) {
      // A provider may terminate after GET/grant but before poll consumes its grant.
      // Reconcile only a definitive terminal GET for this exact owned execution.
      // Never reissue a grant, native read, start or result after an uncertain send.
      try {
        var recovered = this._http('GET', base, null, s);
        var isRecoveredTerminal = recovered &&
          recovered.id === s.execution &&
          recovered.mode === 'interactive' &&
          recovered.identity &&
          recovered.identity.kind === 'interactive' &&
          recovered.identity.native_user === s.owner &&
          ['finished', 'completed', 'cancelled', 'unavailable', 'expired', 'error', 'failed'].indexOf(recovered.state) >= 0;
        if (isRecoveredTerminal) {
          var completed = ['finished', 'completed'].indexOf(recovered.state) >= 0;
          var recoveredAnswer = this._terminalAnswer(recovered);
          var recErr = this._formatStatusError(recovered);
          if (!recoveredAnswer && completed) {
            recoveredAnswer = 'Execution completed without a text answer.';
          }
          if (!recoveredAnswer && !completed) {
            var errSuffix = '';
            if (recErr) {
              errSuffix = ': ' + recErr;
            }
            recoveredAnswer = 'Execution ended (' + recovered.state + ')' + errSuffix + '. No operation was replayed.';
          }
          s.busy = null;
          s.terminal = true;
          s.finalState = recovered.state;
          if (completed) {
            this._complete(s, recovered);
          }
          this._save(this._owned(String(row.getUniqueValue())), s, {
            u_state: this._nativeStateFor(recovered.state),
            u_response: recoveredAnswer
          });
          if (completed) {
            this._release(s);
          }
          return {
            success: true,
            state: recovered.state,
            answer: recoveredAnswer,
            identity: { kind: 'interactive', native_user: s.owner },
            error: recErr
          };
        }
      } catch (reconcileError) {
        // Fall through to unknown-outcome handling below.
      }
      s.busy = null;
      s.terminal = true;
      s.finalState = 'error';
      this._save(row, s, {
        u_state: 'error',
        u_response: 'Operation outcome unknown. No read or result was automatically replayed.'
      });
      return this._error(502, 'Operation outcome unknown. No read or result was automatically replayed.');
    }
  },

  executePending: function(binding, callId) {
    if (!gs.getSession().isLoggedIn() || gs.getUserName() === 'guest' || !binding) {
      return this._error(403, 'Native session required');
    }
    var row = this._owned(binding.execution_id);
    var s = this._load(row, binding.authorization);
    var expired = Number(new GlideDateTime().getNumericValue()) >= s.expires;
    if (s.terminal || s.busy || !s.call || s.call.id !== callId || s.readIssued === callId || expired || row.getValue('u_state') !== 'requested') {
      return this._error(403, 'No live approved native read');
    }
    if (s.catalogRefs) {
      new InteractiveCatalogAIAB().recheck(s);
    }
    var policy = new CatalogPolicyAIAB();
    policy.tool(s.call.toolId, s.call.revision);
    s.readIssued = callId;
    this._save(row, s);
    try {
      var result = policy.execute(s.call.toolId, s.call.revision, s.call.arguments);
      s.resultHash = this.auth._sha(this._canonicalJson(result));
      this._save(this._owned(binding.execution_id), s);
      return { result: result };
    } catch (e) {
      return { error: 'read_rejected' };
    }
  },

  stored: function(row) {
    var rt = this._runtime(row);
    var owner = String(row.getValue('u_requested_by') || '');
    if (owner !== String(gs.getUserID())) {
      throw new Error('History ownership mismatch');
    }
    var st = String(row.getValue('u_state') || '');
    var finalState = rt.finalState || st;
    if (!rt.finalState && st === 'finished') {
      finalState = 'finished';
    }
    return {
      version: 2,
      inference: String(row.getUniqueValue()),
      chat: String(row.getValue('u_chat') || row.getUniqueValue()),
      turnId: String(row.getValue('u_turn_id') || ''),
      owner: owner,
      sessionHash: String(row.getValue('u_session_hash') || ''),
      tabHash: String(row.getValue('u_tab_hash') || ''),
      nonce: String(row.getValue('u_nonce') || ''),
      expires: Number(row.getValue('u_expires_at') || 0),
      execution: rt.execution || null,
      call: rt.call || null,
      readIssued: rt.readIssued || null,
      resultHash: rt.resultHash || null,
      catalogRefs: rt.catalogRefs || null,
      catalogPromptHash: rt.catalogPromptHash || null,
      terminal: Boolean(rt.terminal) || ['finished', 'cancelled', 'error'].indexOf(st) >= 0,
      finalState: finalState,
      history: this._history(row)
    };
  },

  _conversation: function(row) {
    var owner = String(row.getValue('u_requested_by') || '');
    if (owner !== String(gs.getUserID())) {
      throw new Error('Conversation ownership mismatch');
    }
    var blockedVal = String(row.getValue('u_conversation_blocked'));
    return {
      kind: 'conversation-v2',
      owner: owner,
      chat: String(row.getUniqueValue()),
      head: String(row.getValue('u_conversation_head') || row.getUniqueValue()),
      blocked: blockedVal === 'true' || blockedVal === '1',
      turnId: String(row.getValue('u_turn_id') || '')
    };
  },

  _writeConversation: function(row, c) {
    var u = new GlideRecord('u_ai_inference');
    u.addQuery('sys_id', row.getUniqueValue());
    u.addQuery('sys_created_by', gs.getUserName());
    u.addQuery('u_requested_by', gs.getUserID());
    u.addQuery('sys_mod_count', row.getValue('sys_mod_count'));
    u.setValue('u_conversation_head', c.head);
    var blockedStr = 'false';
    if (c.blocked) {
      blockedStr = 'true';
    }
    u.setValue('u_conversation_blocked', blockedStr);
    if (c.turnId) {
      u.setValue('u_turn_id', c.turnId);
    }
    u.updateMultiple();
    var after = this._owned(String(row.getUniqueValue()));
    if (String(after.getValue('u_conversation_head') || '') !== String(c.head)) {
      throw new Error('Concurrent conversation claim');
    }
  },

  _complete: function(s, status) {
    if (s.historyCompleted) {
      return;
    }
    if (status.id !== s.execution || !Array.isArray(status.messages) || !status.messages.length || status.messages.length > 10) {
      throw new Error('Missing authoritative outcome');
    }
    s.historyCompleted = true;
  },

  _release: function(s) {
    var row = this._owned(s.chat);
    var c = this._conversation(row);
    if (!c.blocked || c.turnId !== s.turnId) {
      throw new Error('Conversation claim mismatch');
    }
    c.head = s.inference;
    c.blocked = false;
    this._writeConversation(row, c);
  },

  _validResult: function(result, id, isCatalog) {
    if (!result || Object.prototype.toString.call(result) !== '[object Object]') {
      return false;
    }
    var serialized = JSON.stringify(result);
    if (serialized.length > 8192) {
      return false;
    }
    if (isCatalog) {
      if (result.records !== undefined) {
        if (!Array.isArray(result.records) || result.records.length > 25) {
          return false;
        }
        for (var i = 0; i < result.records.length; i++) {
          if (!result.records[i] || Object.prototype.toString.call(result.records[i]) !== '[object Object]') {
            return false;
          }
        }
      }
      return true;
    }
    if (result.sys_id !== id) {
      return false;
    }
    for (var key in result) {
      if (['sys_id', 'number', 'short_description', 'state'].indexOf(key) < 0 || typeof result[key] !== 'string' || result[key].length > 1024) {
        return false;
      }
    }
    return true;
  },

  type: 'ExecutionRelayAIAB'
};

export default {
  "sys_id": "e8e6243a93e853d016c8fd18dd03d62d",
  "table": "sys_script_include",
  "fields": {
    "access": "package_private",
    "active": "true",
    "description": "Native user/session/tab-bound DEV relay, fixed interactive mode and fixed backend.",
    "name": "ExecutionRelayAIAB",
  },
  "script": ExecutionRelayAIAB,
};

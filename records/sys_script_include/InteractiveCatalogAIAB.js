var InteractiveCatalogAIAB = Class.create();
InteractiveCatalogAIAB.prototype = {
  initialize: function() {
    this.auth = new ExecutionAuthAIAB();
  },

  _ids: function(ids, max) {
    if (!Array.isArray(ids) || ids.length > max) {
      throw 'Explicit catalog selection required';
    }
    var seen = {};
    for (var i = 0; i < ids.length; i++) {
      if (typeof ids[i] !== 'string' || !/^[a-f0-9]{32}$/.test(ids[i]) || seen[ids[i]]) {
        throw 'Invalid catalog selection';
      }
      seen[ids[i]] = true;
    }
    return ids;
  },

  _defaultReadTools: function(index) {
    var out = [];
    for (var i = 0; i < index.tools.length && out.length < 32; i++) {
      var t = index.tools[i];
      if (!t.operation || t.operation === 'read') {
        out.push(t.id);
      }
    }
    return out;
  },

  prepare: function(toolIds, skillIds) {
    var policy = new CatalogPolicyAIAB();
    var index = policy.index();
    var out = { tools: [], skills: [] };
    var resolvedTools = toolIds;
    if (!toolIds || !toolIds.length) {
      resolvedTools = this._defaultReadTools(index);
    }
    var resolvedSkills = skillIds;
    if (skillIds === undefined || skillIds === null) {
      resolvedSkills = [];
    }
    this._ids(resolvedTools, 32);
    this._ids(resolvedSkills, 4);
    for (var i = 0; i < resolvedTools.length; i++) {
      var tool = null;
      for (var j = 0; j < index.tools.length; j++) {
        if (index.tools[j].id === resolvedTools[i]) {
          tool = index.tools[j];
        }
      }
      if (!tool) {
        throw 'Selected tool unavailable';
      }
      policy.tool(tool.id, tool.revision);
      out.tools.push(tool);
    }
    for (i = 0; i < resolvedSkills.length; i++) {
      var skill = null;
      for (j = 0; j < index.skills.length; j++) {
        if (index.skills[j].id === resolvedSkills[i]) {
          skill = index.skills[j];
        }
      }
      if (!skill) {
        throw 'Selected skill unavailable';
      }
      var body = policy.body(skill.id, skill.version);
      out.skills.push({
        id: skill.id,
        version: skill.version,
        contentHash: skill.contentHash,
        name: skill.name,
        description: skill.description,
        raw: body.raw
      });
    }
    return out;
  },

  refs: function(selection) {
    return {
      tools: selection.tools.map(function(t) {
        return { id: t.id, revision: t.revision };
      }),
      skills: selection.skills.map(function(s) {
        return { id: s.id, version: s.version, contentHash: s.contentHash };
      })
    };
  },

  recheck: function(state) {
    var expired = Number(new GlideDateTime().getNumericValue()) >= state.expires;
    if (!state.catalogRefs || state.owner !== String(gs.getUserID()) || state.sessionHash !== this.auth._sha(String(gs.getSessionID())) || expired) {
      throw 'Native catalog binding expired';
    }
    var fresh = this.prepare(
      state.catalogRefs.tools.map(function(t) { return t.id; }),
      state.catalogRefs.skills.map(function(s) { return s.id; })
    );
    if (JSON.stringify(this.refs(fresh)) !== JSON.stringify(state.catalogRefs)) {
      throw 'Selected catalog revoked or changed';
    }
    return fresh;
  },

  _credential: function() {
    var raw = String(gs.getProperty('ai_in_a_box.config.server.aiiab.auth', ''));
    var colon = raw.indexOf(':');
    var keyId = raw.substring(0, colon);
    var key = raw.substring(colon + 1);
    if (colon < 1 || !/^[A-Za-z0-9_.@-]{1,128}$/.test(keyId) || key.length < 24 || key.length > 4096) {
      throw 'Backend credential not ready';
    }
    return { keyId: keyId, key: key };
  },

  issue: function(state, purpose, callId, result, error) {
    if (['start', 'result'].indexOf(purpose) < 0 || !gs.getSession().isLoggedIn() || gs.getUserName() === 'guest') {
      throw 'Native interactive actor required';
    }
    // Read the integrity-protected persisted grant, never a browser snapshot.
    var relay = new ExecutionRelayAIAB();
    var targetId = state.chat;
    if (state.version === 2) {
      targetId = state.inference;
    }
    var row = relay._owned(targetId);
    var persisted = relay.stored(row);
    if (!persisted) {
      throw 'Stored native grant invalid';
    }
    if (persisted.version === 2 && (persisted.inference !== state.inference || persisted.turnId !== state.turnId)) {
      throw 'Native grant revoked';
    }
    if (persisted.owner !== state.owner || persisted.nonce !== state.nonce || persisted.chat !== state.chat || persisted.terminal || row.getValue('u_state') !== 'requested') {
      throw 'Native grant revoked';
    }
    if (purpose === 'result') {
      if (!persisted.execution || !persisted.call || persisted.call.id !== callId) {
        throw 'Result has no matching native execution receipt';
      }
      if (!error && (persisted.readIssued !== callId || persisted.resultHash !== this.auth._sha(relay._canonicalJson(result)))) {
        throw 'Result has no matching native execution receipt';
      }
    }
    var selection = this.recheck(persisted);
    var now = Number(new GlideDateTime().getNumericValue());
    var cred = this._credential();
    var inst = this.auth._instance();
    var historyVersion = 1;
    if (persisted.version === 2) {
      historyVersion = 2;
    }
    var executionId = persisted.execution;
    if (purpose === 'start') {
      executionId = null;
    }
    var resultHash = null;
    if (!error && result !== undefined) {
      resultHash = this.auth._sha(JSON.stringify(result));
    }
    var payload = JSON.stringify({
      protocol: 1,
      historyVersion: historyVersion,
      turnId: persisted.turnId || null,
      tenant: inst.tenant,
      origin: inst.origin,
      actor: String(gs.getUserID()),
      chat: persisted.chat,
      session: persisted.nonce,
      mode: 'interactive',
      nonce: this.auth._sha(GlideSecureRandomUtil.getSecureRandomString(64)).substring(0, 32),
      issuedAt: now,
      expiresAt: Math.min(persisted.expires, now + 15000),
      purpose: purpose,
      execution: executionId,
      callId: callId || null,
      resultHash: resultHash,
      error: error || null,
      promptHash: persisted.catalogPromptHash,
      tools: selection.tools,
      skills: selection.skills
    });
    if (payload.length > 24576) {
      throw 'Catalog assertion too large';
    }
    return {
      keyId: cred.keyId,
      payload: payload,
      mac: this.auth._hmac(cred.key, 'aiab-native-interactive-catalog-v1\n' + payload)
    };
  },

  selfTest: function() {
    var status = {
      catalog_enabled: gs.getProperty('ai_in_a_box.feature.instance_catalogs.enabled', 'false') === 'true',
      tool_count: 0,
      tenant: null,
      origin: null,
      last_self_test: new GlideDateTime().getDisplayValue(),
      passed: false,
      error: null
    };
    try {
      var inst = this.auth._instance();
      status.tenant = inst.tenant;
      status.origin = inst.origin;
      var cred = this._credential();
      var sel = this.prepare(null, []);
      status.tool_count = sel.tools.length;
      var now = Number(new GlideDateTime().getNumericValue());
      var dummyPayload = JSON.stringify({
        protocol: 1,
        tenant: inst.tenant,
        origin: inst.origin,
        actor: String(gs.getUserID()),
        nonce: this.auth._sha(GlideSecureRandomUtil.getSecureRandomString(64)).substring(0, 32),
        issuedAt: now,
        expiresAt: now + 15000,
        purpose: 'start',
        tools: sel.tools,
        skills: sel.skills
      });
      var mac = this.auth._hmac(cred.key, 'aiab-native-interactive-catalog-v1\n' + dummyPayload);
      if (!/^[a-f0-9]{64}$/.test(mac)) {
        throw 'Dummy proof MAC invalid';
      }
      status.passed = true;
    } catch (e) {
      status.error = String(e);
      if (e && e.message) {
        status.error = String(e.message);
      }
    }
    gs.setProperty('ai_in_a_box.status.catalog', JSON.stringify(status));
    return status;
  },

  type: 'InteractiveCatalogAIAB'
};

export default {
  "sys_id": "ed5821f293e093d016c8fd18dd03d6ba",
  "table": "sys_script_include",
  "fields": {
    "active": "true",
    "name": "InteractiveCatalogAIAB",
  },
  "script": InteractiveCatalogAIAB,
};

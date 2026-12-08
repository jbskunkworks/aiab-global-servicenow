var CatalogPolicyAIAB = Class.create();
CatalogPolicyAIAB.prototype = {
  initialize: function() {},

  actor: function() {
    var u = new GlideRecord('sys_user');
    if (gs.getUserName() === 'guest' || !gs.getSession().isLoggedIn()) {
      return false;
    }
    if (!u.get(gs.getUserID())) {
      return false;
    }
    return ['1', 'true'].indexOf(u.getValue('active')) >= 0;
  },

  allowed: function(record, kind) {
    if (['tool', 'skill'].indexOf(kind) < 0 || !this.actor() || !record || !record.isValidRecord()) {
      return false;
    }
    if (['1', 'true'].indexOf(record.getValue('u_active')) < 0) {
      return false;
    }
    var mode = record.getValue('u_audience');
    if (mode === 'instance') {
      return true;
    }
    if (mode !== 'restricted') {
      return false;
    }
    var key = record.getUniqueValue();
    var user = gs.getUserID();
    var userTable = 'u_ai_' + kind + '_user';
    if (kind === 'tool') {
      userTable = 'u_ai_m2m_tool_user';
    }
    var direct = new GlideRecord(userTable);
    direct.addQuery('u_' + kind, key);
    direct.addQuery('u_user', user);
    direct.setLimit(1);
    direct.query();
    if (direct.hasNext()) {
      return true;
    }
    var groupTable = 'u_ai_' + kind + '_group';
    if (kind === 'tool') {
      groupTable = 'u_ai_m2m_tool_group';
    }
    var groups = new GlideRecord(groupTable);
    groups.addQuery('u_' + kind, key);
    groups.query();
    while (groups.next()) {
      var g = new GlideRecord('sys_user_group');
      if (!g.get(groups.getValue('u_group')) || ['1', 'true'].indexOf(g.getValue('active')) < 0) {
        continue;
      }
      var m = new GlideRecord('sys_user_grmember');
      m.addQuery('user', user);
      m.addQuery('group', g.getUniqueValue());
      m.setLimit(1);
      m.query();
      if (m.hasNext()) {
        return true;
      }
    }
    return false;
  },

  reviewed: function(name) {
    var allowlist = [
      'read_incident',
      'search_incidents',
      'search_changes',
      'search_requests',
      'get_record',
      'my_open_incidents',
      'user_lookup',
      'kb_search'
    ];
    return allowlist.indexOf(String(name)) >= 0;
  },

  tool: function(id, revision) {
    var t = new GlideRecord('u_ai_tool');
    if (!/^[a-f0-9]{32}$/.test(String(id)) || !t.get(id)) {
      throw 'Catalog access denied';
    }
    if (!this.allowed(t, 'tool') || !this.reviewed(t.getValue('u_name')) || t.getValue('u_execute_in') !== 'servicenow') {
      throw 'Catalog access denied';
    }
    if (revision !== undefined && String(revision) !== t.getValue('sys_mod_count')) {
      throw 'Catalog access denied';
    }
    return t;
  },

  validate: function(schema, args) {
    if (!args || Object.prototype.toString.call(args) !== '[object Object]' || JSON.stringify(args).length > 16384) {
      throw 'Invalid arguments';
    }
    var props = schema.properties || {};
    var required = schema.required || [];
    for (var k in args) {
      if (!Object.prototype.hasOwnProperty.call(args, k) || !Object.prototype.hasOwnProperty.call(props, k) || ['__proto__', 'constructor', 'prototype'].indexOf(k) >= 0) {
        throw 'Unknown argument';
      }
      var v = args[k];
      var r = props[k];
      var type = r.type;
      if (['string', 'boolean', 'number', 'integer'].indexOf(type) < 0) {
        throw 'Unsupported argument schema';
      }
      if (type === 'string' && (typeof v !== 'string' || v.length > 4096)) {
        throw 'Argument type';
      }
      if (type === 'boolean' && typeof v !== 'boolean') {
        throw 'Argument type';
      }
      if ((type === 'integer' || type === 'number') && (typeof v !== 'number' || !isFinite(v))) {
        throw 'Argument type';
      }
      if (type === 'integer' && v % 1 !== 0) {
        throw 'Argument type';
      }
      if (r.enum && r.enum.indexOf(v) < 0) {
        throw 'Argument enum';
      }
      if (type === 'string') {
        if (r.maxLength !== undefined && v.length > r.maxLength) {
          throw 'Argument pattern';
        }
        if (r.minLength !== undefined && v.length < r.minLength) {
          throw 'Argument pattern';
        }
        if (r.pattern && !(new RegExp(r.pattern)).test(v)) {
          throw 'Argument pattern';
        }
      }
      if (typeof v === 'number') {
        if (r.minimum !== undefined && v < r.minimum) {
          throw 'Argument range';
        }
        if (r.maximum !== undefined && v > r.maximum) {
          throw 'Argument range';
        }
      }
      if (/(^limit$|_limit$)/.test(k) && (v < 1 || v > 25)) {
        throw 'Limit';
      }
      if (k === 'days_back' && (v < 1 || v > 365)) {
        throw 'Days';
      }
    }
    for (var i = 0; i < required.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(args, required[i])) {
        throw 'Required argument';
      }
    }
  },

  execute: function(id, revision, args) {
    var t = this.tool(id, revision);
    this.validate(JSON.parse(t.getValue('u_parameters')), args);
    t = this.tool(id, revision);
    this.validate(JSON.parse(t.getValue('u_parameters')), args);
    var evaluator = new GlideScopedEvaluator();
    evaluator.putVariable('args', args);
    evaluator.putVariable('userId', gs.getUserID());
    var output = evaluator.evaluateScript(t, 'u_script');
    if (JSON.stringify(output).length > 32768) {
      throw 'Result too large';
    }
    return output;
  },

  index: function(toolIds) {
    var out = { revision: '1', tools: [], skills: [] };
    if (!this.actor()) {
      return out;
    }
    var t = new GlideRecord('u_ai_tool');
    t.addQuery('u_active', true);
    t.orderBy('u_name');
    t.query();
    while (t.next()) {
      if (!this.allowed(t, 'tool') || !this.reviewed(t.getValue('u_name')) || t.getValue('u_execute_in') !== 'servicenow') {
        continue;
      }
      if (toolIds !== undefined && toolIds.indexOf(t.getUniqueValue()) < 0) {
        continue;
      }
      try {
        out.tools.push({
          id: t.getUniqueValue(),
          revision: t.getValue('sys_mod_count'),
          operation: 'read',
          definition: {
            type: 'function',
            'function': {
              name: t.getValue('u_name'),
              description: t.getValue('u_description'),
              parameters: JSON.parse(t.getValue('u_parameters'))
            }
          }
        });
      } catch (ignore) {
        // Skip tools with invalid parameter JSON.
      }
    }
    var s = new GlideRecord('u_ai_skill');
    s.addQuery('u_active', true);
    s.orderBy('u_name');
    s.query();
    while (s.next()) {
      if (!this.allowed(s, 'skill')) {
        continue;
      }
      var v = new GlideRecord('u_ai_skill_version');
      if (!v.get(s.getValue('u_current_version')) || v.getValue('u_skill') !== s.getUniqueValue() || v.getValue('u_state') !== 'approved') {
        continue;
      }
      out.skills.push({
        id: s.getUniqueValue(),
        name: s.getValue('u_name'),
        description: s.getValue('u_description'),
        version: v.getUniqueValue(),
        contentHash: v.getValue('u_hash')
      });
    }
    return out;
  },

  skill: function(id, version) {
    var s = new GlideRecord('u_ai_skill');
    var v = new GlideRecord('u_ai_skill_version');
    if (!s.get(id) || !this.allowed(s, 'skill') || s.getValue('u_current_version') !== String(version)) {
      throw 'Catalog access denied';
    }
    if (!v.get(version) || v.getValue('u_skill') !== String(id) || v.getValue('u_state') !== 'approved') {
      throw 'Catalog access denied';
    }
    return v;
  },

  body: function(id, version) {
    var v = this.skill(id, version);
    var raw = v.getValue('u_raw');
    if (String(new GlideDigest().getSHA256Hex(raw)) !== v.getValue('u_hash')) {
      throw 'Content integrity failed';
    }
    return { raw: raw, hash: v.getValue('u_hash') };
  },

  path: function(path) {
    if (typeof path !== 'string' || path.length > 256 || /[\\%\x00-\x1f\x7f:#?]/.test(path)) {
      return false;
    }
    var segments = path.split('/');
    if (segments.length > 8) {
      return false;
    }
    return segments.every(function(p) {
      return Boolean(p) && p !== '.' && p !== '..';
    });
  },

  resource: function(id, version, path) {
    this.skill(id, version);
    if (!this.path(path)) {
      throw 'Invalid resource path';
    }
    var r = new GlideRecord('u_ai_skill_resource');
    r.addQuery('u_version', version);
    r.addQuery('u_path', path);
    r.setLimit(2);
    r.query();
    if (!r.next()) {
      throw 'Resource unavailable';
    }
    var aid = r.getValue('u_attachment');
    var a = new GlideRecord('sys_attachment');
    if (!a.get(aid) || a.getValue('table_name') !== 'u_ai_skill_resource' || a.getValue('table_sys_id') !== r.getUniqueValue() || Number(a.getValue('size_bytes')) > 65536) {
      throw 'Attachment binding failed';
    }
    if (!/^(text\/|application\/(json|yaml|x-yaml))/.test(r.getValue('u_media_type'))) {
      throw 'Binary resource is not text';
    }
    var bytes = r.getValue('u_text') || '';
    var streamHash = String(new GlideDigest().getSHA256HexFromInputStream(new GlideSysAttachment().getContentStream(aid)));
    var textHash = String(new GlideDigest().getSHA256Hex(bytes));
    if (streamHash !== r.getValue('u_hash') || textHash !== r.getValue('u_hash')) {
      throw 'Resource integrity failed';
    }
    this.skill(id, version);
    return {
      text: String(bytes),
      hash: r.getValue('u_hash'),
      scriptExecution: 'unsupported'
    };
  },

  type: 'CatalogPolicyAIAB'
};

export default {
  "sys_id": "e30759f2936093d016c8fd18dd03d64c",
  "table": "sys_script_include",
  "fields": {
    "active": "true",
    "name": "CatalogPolicyAIAB",
  },
  "script": CatalogPolicyAIAB,
};

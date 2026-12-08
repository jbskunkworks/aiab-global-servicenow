var ExecutionAuthAIAB = Class.create();
ExecutionAuthAIAB.prototype = {
  initialize: function() {},

  _instance: function() {
    var instance = String(gs.getProperty('instance_name', ''));
    if (!/^dev[0-9]+$/.test(instance)) {
      throw new Error('Canonical instance required');
    }
    return {
      tenant: instance,
      origin: 'https://' + instance + '.service-now.com'
    };
  },

  // Native-only utility, never client callable. No outbound network or retry.
  headers: function(method, path, body, chatId, serverSessionNonce) {
    if (gs.getProperty('ai_in_a_box.feature.execution.enabled', 'false') !== 'true') {
      throw new Error('Execution pilot disabled');
    }
    if (!gs.getSession().isLoggedIn() || gs.getUserName() === 'guest') {
      throw new Error('Native session required');
    }
    if (['GET', 'POST'].indexOf(method) < 0 || !/^\/execution\/v1\/[A-Za-z0-9_\/-]+$/.test(path) || typeof body !== 'string' || (method === 'GET' && body !== '')) {
      throw new Error('Invalid native operation');
    }
    if (!/^[0-9a-f]{32}$/.test(chatId || '') || !/^[0-9a-f]{32}$/.test(serverSessionNonce || '')) {
      throw new Error('Invalid native binding');
    }
    var chat = new GlideRecordSecure('u_ai_inference');
    if (!chat.get(chatId) || !chat.canRead()) {
      throw new Error('Owned chat required');
    }
    if (!chat.getElement('u_requested_by') || !chat.getElement('u_requested_by').canRead()) {
      throw new Error('Owned chat required');
    }
    if (String(chat.getValue('u_requested_by')) !== String(gs.getUserID()) || String(chat.getValue('sys_created_by')) !== String(gs.getUserName())) {
      throw new Error('Owned chat required');
    }
    var raw = String(gs.getProperty('ai_in_a_box.config.server.aiiab.auth', ''));
    var colon = raw.indexOf(':');
    var key = raw.substring(0, colon);
    var password = raw.substring(colon + 1);
    if (colon < 1 || !/^[A-Za-z0-9_.@-]{1,128}$/.test(key) || password.length < 24 || password.length > 4096) {
      throw new Error('Backend credential not ready');
    }
    var inst = this._instance();
    var timestamp = String(new GlideDateTime().getNumericValue());
    var nonce = this._sha(GlideSecureRandomUtil.getSecureRandomString(64)).substring(0, 32);
    var h = {
      'x-aiab-key-id': key,
      'x-aiab-timestamp': timestamp,
      'x-aiab-nonce': nonce,
      'x-aiab-user': String(gs.getUserID()),
      'x-aiab-chat': String(chat.getUniqueValue()),
      'x-aiab-session': serverSessionNonce
    };
    if (/^acct_[a-f0-9]{32}$/.test(key)) {
      if (!/^[a-f0-9]{64}$/.test(password)) {
        throw new Error('Account connection credential malformed');
      }
      h.Authorization = 'Basic ' + GlideStringUtil.base64Encode(raw);
      h['x-aiab-origin'] = inst.origin;
      return h;
    }
    h['x-aiab-signature'] = this._hmac(
      password,
      this._canonical(timestamp, nonce, method, path, body, h['x-aiab-user'], h['x-aiab-chat'], serverSessionNonce)
    );
    return h;
  },

  _canonical: function(timestamp, nonce, method, path, body, user, chat, session) {
    var inst = this._instance();
    return [
      'aiab-dev-relay-v1',
      timestamp,
      nonce,
      method,
      path,
      this._sha(body),
      inst.tenant,
      inst.origin,
      user,
      chat,
      session
    ].join('\n');
  },

  _sha: function(value) {
    return String(new GlideDigest().getSHA256Hex(value)).toLowerCase();
  },

  _hmac: function(key, value) {
    var b64 = String(new GlideCertificateEncryption().generateMac(GlideStringUtil.base64Encode(key), 'HmacSHA256', value));
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    var bits = 0;
    var buffer = 0;
    var hex = '';
    if (!/^[A-Za-z0-9+/]{43}=$/.test(b64)) {
      throw new Error('Native MAC encoding rejected');
    }
    for (var i = 0; i < b64.length && b64.charAt(i) !== '='; i++) {
      buffer = (buffer << 6) | chars.indexOf(b64.charAt(i));
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        var n = (buffer >>> bits) & 255;
        if (n < 16) {
          hex += '0';
        }
        hex += n.toString(16);
      }
    }
    if (hex.length !== 64) {
      throw new Error('Native MAC length rejected');
    }
    return hex;
  },

  type: 'ExecutionAuthAIAB'
};

export default {
  "sys_id": "2b83ac7293e853d016c8fd18dd03d6e2",
  "table": "sys_script_include",
  "fields": {
    "access": "package_private",
    "active": "true",
    "description": `Native-only HMAC/account signing primitive using dynamic instance_name and origin.`,
    "name": "ExecutionAuthAIAB",
  },
  "script": ExecutionAuthAIAB,
};

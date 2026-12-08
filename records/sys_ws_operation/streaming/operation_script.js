(function process(request, response) {
    function fail(code, message) { response.setStatus(code); return {error:message}; }

    // New HMAC-signed streaming path (reuses acct_ secret from ai_in_a_box.config.server.aiiab.auth)
    var sig = String(request.getHeader('x-aiab-signature') || '');
    var ts = String(request.getHeader('x-aiab-timestamp') || '');
    if (sig && ts) {
        if (!/^[0-9]{13}$/.test(ts) || !/^[a-f0-9]{64}$/.test(sig)) return fail(401, 'Invalid stream signature');
        var now = Number(new GlideDateTime().getNumericValue());
        if (Math.abs(now - Number(ts)) > 60000) return fail(401, 'Stale stream timestamp');
        var p = null;
        try { p = request.body && request.body.data ? request.body.data : null; } catch (e) { p = null; }
        if (!p || typeof p !== 'object') {
            try { p = JSON.parse(String(request.body && request.body.dataString ? request.body.dataString : '')); } catch (e) { return fail(400, 'Invalid JSON'); }
        }
        if (!p || !/^[0-9a-f]{32}$/.test(p.inference_id || '')) return fail(400, 'Invalid inference_id');
        if (typeof p.content !== 'string' || p.content.length > 1048576) return fail(400, 'Invalid content');
        var rawAuth = String(gs.getProperty('ai_in_a_box.config.server.aiiab.auth', '')), colon = rawAuth.indexOf(':');
        if (colon < 1) return fail(401, 'Backend credential not configured');
        var acctSecret = rawAuth.substring(colon + 1);
        var contentHash = String(new GlideDigest().getSHA256Hex(p.content)).toLowerCase();
        var nl = String.fromCharCode(10);
        var canonical = 'aiab-stream-v1' + nl + ts + nl + p.inference_id + nl + (p.done === true ? '1' : '0') + nl + contentHash;
        var expected = new ExecutionAuthAIAB()._hmac(acctSecret, canonical);
        if (!new ExecutionRelayAIAB()._equal(sig, expected)) return fail(401, 'Unauthorized');
        var rec = new GlideRecord('u_ai_inference');
        if (!rec.get(p.inference_id)) return fail(404, 'Inference not found');
        if (rec.getValue('u_state') !== 'requested') return { status: 'Ignored', state: rec.getValue('u_state') };
        rec.setValue('u_response', p.content);
        rec.update();
        return { status: 'Success', inference_id: p.inference_id, length: p.content.length };
    }

    // Legacy shared-secret streaming path
    var b = request.body && request.body.data;
    var secret = gs.getProperty('ai_in_a_box.feature.stream.auth','');
    if (!b || !secret || typeof b.secret !== 'string' || b.secret !== secret) return fail(401,'Unauthorized');
    if (!/^[0-9a-f]{32}$/.test(b.inferenceId || '')) return fail(400,'Invalid inferenceId');
    if (typeof b.contents !== 'string' || b.contents.length > 1048576) return fail(400,'Invalid contents');
    var finished = b.finished === undefined ? null : b.finished;
    if ([null,'stop','length','error','cancelled','tool_iteration_limit'].indexOf(finished) < 0) return fail(400,'Invalid terminal reason');
    var terminal = finished !== null;
    var state = finished === 'cancelled' ? 'cancelled' : terminal ? 'finished' : 'requested';
    var tools = b.tool_calls === undefined || b.tool_calls === null ? [] : b.tool_calls;
    if (!Array.isArray(tools) || tools.length > 100 || JSON.stringify(tools).length > 65536) return fail(400,'Invalid tool_calls');
    var modern = b.protocol === 2;
    if (b.protocol !== undefined && !modern) return fail(400,'Unsupported protocol');
    if (modern && (b.content_mode !== 'replace' || typeof b.event_id !== 'string' || !/^[0-9a-fA-F-]{36}$/.test(b.event_id) || typeof b.sequence !== 'number' || b.sequence < 1 || b.sequence % 1 !== 0 || b.sequence > 2147483647)) return fail(400,'Invalid protocol envelope');
    if (modern && b.inference_state !== (terminal ? state : null)) return fail(400,'Terminal state mismatch');
    var inf = new GlideRecord('u_ai_inference');
    if (!inf.get(b.inferenceId)) return fail(404,'Inference not found');
    if (['generic','chat'].indexOf(inf.getValue('u_type')) < 0) return fail(409,'Unsupported inference type');
    var oldReceipt = inf.getValue('u_callback_receipt') || '', receipt = null;
    try { if (oldReceipt) receipt = JSON.parse(oldReceipt); } catch(e) { return fail(409,'Invalid persisted receipt'); }
    var toolText = JSON.stringify(tools);
    if (modern && receipt && receipt.event_id === b.event_id) {
        if (receipt.sequence !== b.sequence || receipt.finished !== finished || (inf.getValue('u_response') || '') !== b.contents || (inf.getValue('u_tool_calls') || '[]') !== toolText) return fail(409,'Event reuse with different payload');
        return {status:'Success',event_id:b.event_id,state:inf.getValue('u_state'),duplicate:true};
    }
    var cancelReceipt = modern && inf.getValue('u_state') === 'cancelled' && finished === 'cancelled' && (!receipt || receipt.finished !== 'cancelled');
    if (['finished','cancelled','error'].indexOf(inf.getValue('u_state')) >= 0 && !cancelReceipt) return fail(409,'Inference terminal');
    if (inf.getValue('u_state') !== 'requested' && !cancelReceipt) return fail(409,'Inference not active');
    var age = new GlideDateTime().getNumericValue() - new GlideDateTime(inf.getValue('sys_created_on')).getNumericValue();
    if (age < 0 || age > 86400000) return fail(410,'Inference expired');
    if (modern && receipt && b.sequence <= receipt.sequence) return fail(409,'Stale sequence');
    if (!modern && receipt) return fail(409,'Legacy callback after protocol 2');
    var content = modern ? b.contents : (inf.getValue('u_response') || '') + b.contents;
    if (content.length > 1048576) return fail(413,'Response too large');
    var newReceipt = modern ? JSON.stringify({sequence:b.sequence,event_id:b.event_id,finished:finished}) : '';
    var update = new GlideRecord('u_ai_inference');
    update.addQuery('sys_id',b.inferenceId); update.addQuery('u_state',cancelReceipt ? 'cancelled' : 'requested');
    update.addQuery('sys_mod_count',inf.getValue('sys_mod_count'));
    if (oldReceipt) update.addQuery('u_callback_receipt',oldReceipt); else update.addNullQuery('u_callback_receipt');
    update.setValue('u_response',content); update.setValue('u_tool_calls',toolText); update.setValue('u_state',state);
    if (modern) update.setValue('u_callback_receipt',newReceipt);
    update.updateMultiple();
    var check = new GlideRecord('u_ai_inference');
    if (!check.get(b.inferenceId) || (check.getValue('u_response') || '') !== content || (check.getValue('u_state') !== state) || (modern && check.getValue('u_callback_receipt') !== newReceipt)) return fail(409,'Concurrent change; event not acknowledged');
    return modern ? {status:'Success',event_id:b.event_id,state:state} : {status:'Success',update:b.inferenceId,state:state};
})(request, response);

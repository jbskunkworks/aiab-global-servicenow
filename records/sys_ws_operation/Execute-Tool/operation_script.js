(function process(request, response) {
    function fail(code, message) { response.setStatus(code); return {error:message}; }
    var b = request.body && request.body.data;
    var secret = gs.getProperty('ai_in_a_box.feature.stream.auth', '');
    if (!b || !secret || (request.getHeader('x-aiab-secret') || b.secret) !== secret) return fail(401, 'Unauthorized');
    var id = /^[0-9a-f]{32}$/;
    if (!id.test(b.inference_id || '') || !id.test(b.user_id || '') || typeof b.tool_name !== 'string') return fail(400, 'Valid inference_id, user_id and tool_name required');
    if (!b.arguments || Object.prototype.toString.call(b.arguments) !== '[object Object]' || JSON.stringify(b.arguments).length > 16384) return fail(400, 'Invalid arguments');
    var inf = new GlideRecord('u_ai_inference');
    if (!inf.get(b.inference_id)) return fail(404, 'Inference not found');
    if (inf.getValue('u_state') !== 'requested' || ['generic','chat'].indexOf(inf.getValue('u_type')) < 0) return fail(409, 'Inference not active or supported');
    var age = new GlideDateTime().getNumericValue() - new GlideDateTime(inf.getValue('sys_created_on')).getNumericValue();
    if (age < 0 || age > 86400000) return fail(410, 'Inference expired');
    var user = new GlideRecord('sys_user');
    user.addQuery('user_name', inf.getValue('sys_created_by')); user.addQuery('active', true); user.setLimit(2); user.query();
    if (!user.next()) return fail(403, 'Creator unavailable');
    var owner = user.getUniqueValue();
    if (user.next() || owner !== b.user_id || (inf.getValue('u_requested_by') && inf.getValue('u_requested_by') !== owner)) return fail(403, 'Inference identity mismatch');
    var tool = new GlideRecord('u_ai_tool');
    tool.addQuery('u_name', b.tool_name); tool.addQuery('u_active', true); tool.setLimit(2); tool.query();
    if (!tool.next()) return fail(404, 'Unknown tool');
    // No stable tool-call ID exists on the wire. Only reviewed read tools run.
    // Mutation-capable/custom tools are gated, not falsely deduplicated.
    if (!new CatalogPolicyAIAB().reviewed(b.tool_name)) return fail(409, 'Tool requires replay-safe mutation support');
    var toolId = tool.getUniqueValue();
    if ((',' + (inf.getValue('u_tools_included') || '') + ',').indexOf(',' + toolId + ',') < 0) return fail(403, 'Tool not allowed');
    var schema;
    try { schema = JSON.parse(tool.getValue('u_parameters')); } catch(e) { return fail(500, 'Invalid tool schema'); }
    var args = b.arguments, props = schema.properties || {}, required = schema.required || [];
    for (var k in args) {
        if (!Object.prototype.hasOwnProperty.call(args,k) || !Object.prototype.hasOwnProperty.call(props,k) || k === '__proto__' || k === 'constructor' || k === 'prototype') return fail(400, 'Unknown argument');
        var value = args[k], rule = props[k], type = rule.type;
        if ((type === 'string' && (typeof value !== 'string' || value.length > 4096)) || (type === 'boolean' && typeof value !== 'boolean') || ((type === 'number' || type === 'integer') && (typeof value !== 'number' || !isFinite(value) || (type === 'integer' && value % 1 !== 0)))) return fail(400, 'Invalid argument type');
        if (rule.enum && rule.enum.indexOf(value) < 0) return fail(400, 'Invalid argument value');
        if (typeof value === 'number' && ((rule.minimum !== undefined && value < rule.minimum) || (rule.maximum !== undefined && value > rule.maximum))) return fail(400, 'Argument out of range');
        if (/(^limit$|_limit$)/.test(k) && (value < 1 || value > 25)) return fail(400, 'Invalid limit');
        if (k === 'days_back' && (value < 1 || value > 365)) return fail(400, 'Invalid days_back');
    }
    for (var n = 0; n < required.length; n++) if (!Object.prototype.hasOwnProperty.call(args,required[n])) return fail(400, 'Required argument missing');
    if (!tool.getValue('u_script')) return fail(501, 'Tool has no script');
    var original = String(gs.getUserID()), impersonator = new GlideImpersonate(), result, failed = false, restored = true;
    if (impersonator.isImpersonating() || original === owner) return fail(403, 'Unsafe callback identity');
    try {
        if (!impersonator.canImpersonate(owner)) return fail(403, 'Impersonation denied');
        gs.getSession().onlineImpersonate(owner);
        if (String(gs.getUserID()) !== owner || !impersonator.isImpersonating()) return fail(403, 'Impersonation failed');
        // Recheck lifecycle immediately before execution; never retry tool execution.
        // Control-plane lifecycle only: owner was resolved before impersonation.
        // Tool data reads, unlike this state check, must enforce requesting-user ACLs.
        var active = new GlideRecord('u_ai_inference');
        if (!active.get(b.inference_id) || active.getValue('u_state') !== 'requested') return fail(409, 'Inference no longer active');
        var priorBudget = active.getValue('u_tool_budget_receipt') || '', budget = {};
        try { if (priorBudget) budget = JSON.parse(priorBudget); } catch(e) { return fail(409,'Invalid execution budget'); }
        var count = budget.count === undefined ? 0 : budget.count;
        if (typeof count !== 'number' || count < 0 || count % 1 !== 0 || count >= 20) return fail(429,'Inference tool execution budget exhausted');
        budget.count=count+1; budget.claim=String(gs.generateGUID());
        var claimed=JSON.stringify(budget), claim=new GlideRecord('u_ai_inference');
        claim.addQuery('sys_id',b.inference_id);claim.addQuery('u_state','requested');claim.addQuery('sys_mod_count',active.getValue('sys_mod_count'));
        if(priorBudget)claim.addQuery('u_tool_budget_receipt',priorBudget);else claim.addNullQuery('u_tool_budget_receipt');
        claim.setValue('u_tool_budget_receipt',claimed);claim.updateMultiple();
        var won=new GlideRecord('u_ai_inference');
        if(!won.get(b.inference_id)||won.getValue('u_state')!=='requested'||won.getValue('u_tool_budget_receipt')!==claimed)return fail(409,'Concurrent tool request; not executed');
        // Unique claim distinguishes the conditional-update winner. Repeated
        // reads intentionally count again, never an exactly-once guarantee.
        result = new CatalogPolicyAIAB().execute(toolId,tool.getValue('sys_mod_count'),args);
    } catch (e) { failed = true; }
    finally {
        if (impersonator.isImpersonating()) gs.getSession().onlineUnimpersonate();
        restored = String(gs.getUserID()) === original && !impersonator.isImpersonating();
        if (!restored) throw 'AIAB identity restoration failed';
    }
    if (failed) return fail(500, 'Tool execution failed; do not replay');
    return {tool_name:b.tool_name, result:result};
})(request, response);

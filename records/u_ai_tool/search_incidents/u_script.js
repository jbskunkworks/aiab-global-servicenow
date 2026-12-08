(function(args, userId) {
  var limit = Math.min(Math.max(parseInt(args.limit, 10) || 10, 1), 25);
  var gr = new GlideRecordSecure('incident');
  if (args.active === true || args.active === 'true') gr.addQuery('active', true);
  else if (args.active === false || args.active === 'false') gr.addQuery('active', false);
  if (args.priority) gr.addQuery('priority', String(args.priority));
  if (args.assigned_to) {
    var qa = gr.addQuery('assigned_to.name', 'CONTAINS', args.assigned_to);
    qa.addOrCondition('assigned_to.user_name', 'CONTAINS', args.assigned_to);
  }
  if (args.caller) {
    var qc = gr.addQuery('caller_id.name', 'CONTAINS', args.caller);
    qc.addOrCondition('caller_id.user_name', 'CONTAINS', args.caller);
  }
  if (args.opened_after) gr.addQuery('opened_at', '>=', args.opened_after);
  if (args.opened_before) gr.addQuery('opened_at', '<=', args.opened_before);
  if (args.text) gr.addQuery('short_description', 'CONTAINS', args.text);
  if (String(args.sort || '').toLowerCase() === 'oldest') { gr.orderBy('opened_at'); gr.orderBy('sys_created_on'); }
  else { gr.orderByDesc('opened_at'); gr.orderByDesc('sys_created_on'); }
  gr.setLimit(limit);
  gr.query();
  var rows = [];
  while (gr.next()) {
    if (!gr.canRead()) continue;
    rows.push({
      sys_id: '' + gr.getUniqueValue(),
      number: '' + gr.getValue('number'),
      short_description: '' + gr.getValue('short_description'),
      state: gr.getDisplayValue('state'),
      priority: gr.getDisplayValue('priority'),
      assigned_to: gr.getDisplayValue('assigned_to'),
      opened_at: gr.getDisplayValue('opened_at')
    });
  }
  return { found: rows.length > 0, count: rows.length, records: rows };
})(args, userId);

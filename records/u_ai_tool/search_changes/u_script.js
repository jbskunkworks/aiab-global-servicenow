(function(args, userId) {
  var limit = Math.min(Math.max(parseInt(args.limit, 10) || 10, 1), 25);
  var gr = new GlideRecordSecure('change_request');
  if (args.active === true || args.active === 'true') gr.addQuery('active', true);
  else if (args.active === false || args.active === 'false') gr.addQuery('active', false);
  if (args.risk) gr.addQuery('risk', String(args.risk));
  if (args.assigned_to) gr.addQuery('assigned_to.name', 'CONTAINS', args.assigned_to);
  if (args.cmdb_ci) gr.addQuery('cmdb_ci.name', 'CONTAINS', args.cmdb_ci);
  if (args.text) gr.addQuery('short_description', 'CONTAINS', args.text);
  gr.orderByDesc('opened_at');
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

(function(args, userId) {
  var limit = Math.min(Math.max(parseInt(args.limit, 10) || 10, 1), 25);
  var gr = new GlideRecordSecure('sc_req_item');
  if (args.active === true || args.active === 'true') gr.addQuery('active', true);
  else if (args.active === false || args.active === 'false') gr.addQuery('active', false);
  if (args.requested_for) gr.addQuery('request.requested_for.name', 'CONTAINS', args.requested_for);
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

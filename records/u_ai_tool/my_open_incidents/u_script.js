(function(args, userId) {
  var limit = Math.min(Math.max(parseInt(args.limit, 10) || 10, 1), 25);
  var uid = userId || gs.getUserID();
  var gr = new GlideRecordSecure('incident');
  gr.addQuery('active', true);
  var qc = gr.addQuery('caller_id', uid);
  qc.addOrCondition('assigned_to', uid);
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

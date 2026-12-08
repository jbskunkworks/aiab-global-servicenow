(function(args, userId) {
  if (!args.query) return { found: false, count: 0, records: [] };
  var limit = Math.min(Math.max(parseInt(args.limit, 10) || 10, 1), 25);
  var gr = new GlideRecordSecure('sys_user');
  gr.addQuery('active', true);
  var qc = gr.addQuery('name', 'CONTAINS', args.query);
  qc.addOrCondition('user_name', 'CONTAINS', args.query);
  qc.addOrCondition('email', 'CONTAINS', args.query);
  gr.setLimit(limit);
  gr.query();
  var rows = [];
  while (gr.next()) {
    if (!gr.canRead()) continue;
    rows.push({
      sys_id: '' + gr.getUniqueValue(),
      user_name: '' + gr.getValue('user_name'),
      name: '' + gr.getValue('name'),
      email: '' + gr.getValue('email'),
      title: '' + gr.getValue('title')
    });
  }
  return { found: rows.length > 0, count: rows.length, records: rows };
})(args, userId);

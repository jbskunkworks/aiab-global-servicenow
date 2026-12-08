(function(args, userId) {
  if (!args.text) return { found: false, count: 0, records: [] };
  var limit = Math.min(Math.max(parseInt(args.limit, 10) || 10, 1), 25);
  var gr = new GlideRecordSecure('kb_knowledge');
  gr.addQuery('workflow_state', 'published');
  var qc = gr.addQuery('short_description', 'CONTAINS', args.text);
  qc.addOrCondition('text', 'CONTAINS', args.text);
  gr.orderByDesc('sys_updated_on');
  gr.setLimit(limit);
  gr.query();
  var rows = [];
  while (gr.next()) {
    if (!gr.canRead()) continue;
    rows.push({
      sys_id: '' + gr.getUniqueValue(),
      number: '' + gr.getValue('number'),
      short_description: '' + gr.getValue('short_description'),
      state: gr.getDisplayValue('workflow_state'),
      opened_at: gr.getDisplayValue('published')
    });
  }
  return { found: rows.length > 0, count: rows.length, records: rows };
})(args, userId);

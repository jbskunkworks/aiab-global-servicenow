(function(args, userId) {
  var allowed = ['incident', 'change_request', 'sc_req_item', 'sc_request', 'problem', 'kb_knowledge', 'cmdb_ci', 'sys_user'];
  if (!args.table || allowed.indexOf(args.table) < 0 || !/^[a-f0-9]{32}$/.test(args.sys_id || '')) {
    return { found: false, message: 'Allowlisted table and 32-hex sys_id required' };
  }
  var gr = new GlideRecordSecure(args.table);
  if (!gr.get(args.sys_id) || !gr.canRead()) return { found: false, message: 'Record not found or not readable' };
  return {
    found: true,
    record: {
      sys_id: '' + gr.getUniqueValue(),
      number: '' + (gr.isValidField('number') ? gr.getValue('number') : (gr.isValidField('user_name') ? gr.getValue('user_name') : '')),
      short_description: '' + (gr.isValidField('short_description') ? gr.getValue('short_description') : (gr.isValidField('name') ? gr.getValue('name') : '')),
      state: gr.isValidField('state') ? gr.getDisplayValue('state') : '',
      priority: gr.isValidField('priority') ? gr.getDisplayValue('priority') : '',
      assigned_to: gr.isValidField('assigned_to') ? gr.getDisplayValue('assigned_to') : '',
      opened_at: gr.isValidField('opened_at') ? gr.getDisplayValue('opened_at') : ''
    }
  };
})(args, userId);

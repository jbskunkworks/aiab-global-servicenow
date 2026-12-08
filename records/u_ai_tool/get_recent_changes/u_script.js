(function(args, userId) {
  var days = Math.min(Math.max(parseInt(args.days, 10) || 7, 1), 30);
  var limit = Math.min(Math.max(parseInt(args.limit, 10) || 10, 1), 25);

  var chgGr = new GlideRecordSecure('change_request');
  chgGr.addQuery('sys_updated_on', '>=', gs.daysAgoStart(days));
  if (args.cmdb_ci) {
    if (/^[a-f0-9]{32}$/.test(args.cmdb_ci)) {
      chgGr.addQuery('cmdb_ci', args.cmdb_ci);
    } else {
      chgGr.addQuery('cmdb_ci.name', 'CONTAINS', args.cmdb_ci);
    }
  }
  chgGr.orderByDesc('sys_updated_on');
  chgGr.setLimit(limit);
  chgGr.query();

  var changes = [];
  while (chgGr.next()) {
    changes.push({
      number: '' + chgGr.getValue('number'),
      short_description: '' + chgGr.getValue('short_description'),
      state: chgGr.getDisplayValue('state'),
      type: chgGr.getDisplayValue('type'),
      risk: chgGr.getDisplayValue('risk'),
      cmdb_ci: chgGr.getDisplayValue('cmdb_ci'),
      start_date: chgGr.getDisplayValue('start_date'),
      end_date: chgGr.getDisplayValue('end_date')
    });
  }

  if (changes.length === 0) {
    return { found: false, count: 0, message: 'No recent change requests found in the last ' + days + ' day(s)' };
  }
  return { found: true, count: changes.length, changes: changes };
})(args, userId);

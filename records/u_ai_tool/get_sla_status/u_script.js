(function(args, userId) {
  if (!args.task) {
    return { found: false, message: 'task (number or sys_id) is required' };
  }

  var taskGr = new GlideRecordSecure('task');
  if (/^[a-f0-9]{32}$/.test(args.task)) {
    if (!taskGr.get(args.task)) {
      return { found: false, message: 'Task not found or not readable' };
    }
  } else {
    taskGr.addQuery('number', args.task);
    taskGr.setLimit(1);
    taskGr.query();
    if (!taskGr.next()) {
      return { found: false, message: 'Task not found or not readable: ' + args.task };
    }
  }

  var slaGr = new GlideRecordSecure('task_sla');
  slaGr.addQuery('task', taskGr.getUniqueValue());
  if (args.only_active) {
    slaGr.addQuery('active', true);
  }
  slaGr.orderByDesc('has_breached');
  slaGr.orderByDesc('percentage');
  slaGr.setLimit(20);
  slaGr.query();

  var slas = [];
  while (slaGr.next()) {
    slas.push({
      sla: slaGr.getDisplayValue('sla'),
      stage: slaGr.getDisplayValue('stage'),
      has_breached: slaGr.getValue('has_breached') === 'true',
      percentage: '' + slaGr.getValue('percentage'),
      planned_end_time: slaGr.getDisplayValue('planned_end_time'),
      business_time_left: slaGr.getDisplayValue('business_time_left')
    });
  }

  if (slas.length === 0) {
    return { found: false, task: taskGr.getValue('number'), count: 0, message: 'No SLAs attached to this task' };
  }
  return { found: true, task: taskGr.getValue('number'), count: slas.length, slas: slas };
})(args, userId);

(function(args, userId) {
    if (!args.table || !args.sys_id) {
        return { found: false, message: 'Both table and sys_id are required' };
    }
    
    var journalGR = new GlideRecordSecure('sys_journal_field');
    journalGR.addQuery('name', args.table);
    journalGR.addQuery('element_id', args.sys_id);
    
    // Filter by element type
    var element = (args.element || 'all').toLowerCase();
    if (element === 'work_notes') {
        journalGR.addQuery('element', 'work_notes');
    } else if (element === 'comments') {
        journalGR.addQuery('element', 'comments');
    } else {
        journalGR.addQuery('element', 'IN', 'work_notes,comments');
    }
    
    journalGR.orderByDesc('sys_created_on');
    journalGR.setLimit(Math.min(args.limit || 10, 25));
    journalGR.query();
    
    var entries = [];
    while (journalGR.next()) {
        entries.push({
            type: '' + journalGR.element,
            value: '' + journalGR.value,
            created_by: journalGR.getDisplayValue('sys_created_by'),
            created_on: '' + journalGR.sys_created_on
        });
    }
    
    if (entries.length === 0) {
        return { found: false, count: 0, message: 'No work notes or comments found for this record' };
    }
    return { found: true, count: entries.length, entries: entries };
})(args, userId);
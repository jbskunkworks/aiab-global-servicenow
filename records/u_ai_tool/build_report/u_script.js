(function(args,userId) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(args.table || '') || /^sys_/.test(args.table) || !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(args.field || '')) return {error:'Exact user-data table and field names required'};
    var target = new GlideRecordSecure(args.table);
    if (!target.isValid() || !target.isValidField(args.field)) return {error:'Invalid table or field'};
    target.initialize();
    if (!target.canRead() || !target.getElement(args.field).canRead()) return {error:'Report data not readable'};
    var query = args.query || '';
    if (typeof query !== 'string' || query.length > 2048 || /javascript:|DYNAMIC|RLQUERY|\^NQ|\^EQ/i.test(query)) return {error:'Unsupported report filter'};
    var clauses = query ? query.split('^') : [];
    for (var i=0;i<clauses.length;i++) {
        var match = /^(?:OR)?([a-zA-Z][a-zA-Z0-9_]*)(ISNOTEMPTY|ISEMPTY|NOT IN|NOT LIKE|STARTSWITH|ENDSWITH|LIKE|IN|!=|>=|<=|=|>|<)/.exec(clauses[i]);
        if (!match || !target.isValidField(match[1]) || !target.getElement(match[1]).canRead()) return {error:'Unreadable or unsupported filter field'};
    }
    var report = new GlideRecordSecure('sys_report'); report.initialize();
    if (!report.canCreate()) return {error:'Report creation not permitted'};
    var values = {title:'AIAB: '+args.table+' by '+args.field,table:args.table,type:'bar',field:args.field,group_by:args.field,aggregate_type:'COUNT',user:userId,is_published:false,filter:query};
    for (var key in values) {
        if (!report.isValidField(key) || !report.getElement(key).canWrite()) return {error:'Report field not writable'};
        report.setValue(key,values[key]);
    }
    var id = report.insert();
    if (!id) return {error:'Report creation failed; do not automatically replay'};
    return {report_sys_id:String(id),report_name:values.title,report_url:'https://'+gs.getProperty('instance_name')+'.service-now.com/sys_report_template.do?jvar_report_id='+id,summary:'Created private report; report data remains ACL controlled'};
})(args,userId);

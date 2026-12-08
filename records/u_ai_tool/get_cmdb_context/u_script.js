(function(args, userId) {
    var ciGr = new GlideRecordSecure('cmdb_ci');
    
    // Find the CI
    if (args.ci_sys_id) {
        if (!ciGr.get(args.ci_sys_id)) {
            return { found: false, message: 'Configuration item not found with sys_id: ' + args.ci_sys_id };
        }
    } else if (args.ci_name) {
        ciGr.addQuery('name', 'LIKE', args.ci_name);
        ciGr.setLimit(1);
        ciGr.query();
        if (!ciGr.next()) {
            return { found: false, message: 'Configuration item not found with name: ' + args.ci_name };
        }
    } else {
        return { found: false, message: 'Either ci_sys_id or ci_name is required' };
    }
    
    // Build CI details
    var ci = {
        sys_id: '' + ciGr.sys_id,
        name: '' + ciGr.name,
        sys_class_name: ciGr.getDisplayValue('sys_class_name'),
        operational_status: ciGr.getDisplayValue('operational_status'),
        install_status: ciGr.getDisplayValue('install_status'),
        environment: ciGr.getDisplayValue('environment'),
        category: '' + ciGr.category,
        subcategory: '' + ciGr.subcategory,
        support_group: ciGr.getDisplayValue('support_group'),
        assigned_to: ciGr.getDisplayValue('assigned_to'),
        location: ciGr.getDisplayValue('location'),
        department: ciGr.getDisplayValue('department')
    };
    
    var result = { found: true, ci: ci };
    
    // Get relationships if requested (default true)
    if (args.include_relationships !== false) {
        var relLimit = Math.min(args.relationship_limit || 5, 10);
        var relationships = [];
        
        // Get relationships where this CI is the parent
        var relGr = new GlideRecordSecure('cmdb_rel_ci');
        relGr.addQuery('parent', ciGr.sys_id);
        relGr.setLimit(relLimit);
        relGr.query();
        while (relGr.next()) {
            relationships.push({
                direction: 'parent_of',
                type: relGr.getDisplayValue('type'),
                related_ci: relGr.getDisplayValue('child'),
                related_ci_class: relGr.child.sys_class_name.getDisplayValue()
            });
        }
        
        // Get relationships where this CI is the child
        relGr = new GlideRecordSecure('cmdb_rel_ci');
        relGr.addQuery('child', ciGr.sys_id);
        relGr.setLimit(relLimit);
        relGr.query();
        while (relGr.next()) {
            relationships.push({
                direction: 'child_of',
                type: relGr.getDisplayValue('type'),
                related_ci: relGr.getDisplayValue('parent'),
                related_ci_class: relGr.parent.sys_class_name.getDisplayValue()
            });
        }
        
        result.relationships = relationships;
        result.relationship_count = relationships.length;
    }
    
    return result;
})(args, userId);
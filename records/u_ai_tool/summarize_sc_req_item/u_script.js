(function(args, userId) {
  try {
    if (!args || !args.sys_id) return { error: 'missing sys_id' };
    var gr = new GlideRecordSecure('sc_req_item');
    if (!gr.get(args.sys_id)) return { error: 'record not found or access denied' };
    
    // Build structured data for the LLM
    var parts = [];
    
    // Basic info
    parts.push('REQUESTED ITEM SUMMARY');
    parts.push('======================');
    
    // Number (if available)
    if (gr.isValidField('number') && gr.getValue('number')) {
      parts.push('Number: ' + gr.getDisplayValue('number'));
    }
    
    // Item name
    if (gr.isValidField('cat_item') && gr.getValue('cat_item')) {
      parts.push('Catalog Item: ' + gr.getDisplayValue('cat_item'));
    }
    
    // Requested for
    if (gr.isValidField('requested_for') && gr.getValue('requested_for')) {
      parts.push('Requested For: ' + gr.getDisplayValue('requested_for'));
    }
    
    // Requested by
    if (gr.isValidField('request') && gr.getValue('request')) {
      var reqGR = new GlideRecordSecure('sc_request');
      if (reqGR.get(gr.getValue('request'))) {
        if (reqGR.isValidField('opened_by') && reqGR.getValue('opened_by')) {
          parts.push('Requested By: ' + reqGR.getDisplayValue('opened_by'));
        }
        if (reqGR.isValidField('number') && reqGR.getValue('number')) {
          parts.push('Parent Request: ' + reqGR.getDisplayValue('number'));
        }
      }
    }
    
    // Status info
    parts.push('');
    parts.push('STATUS');
    parts.push('------');
    if (gr.isValidField('state') && gr.getValue('state')) {
      parts.push('State: ' + gr.getDisplayValue('state'));
    }
    if (gr.isValidField('stage') && gr.getValue('stage')) {
      parts.push('Stage: ' + gr.getDisplayValue('stage'));
    }
    if (gr.isValidField('approval') && gr.getValue('approval')) {
      parts.push('Approval: ' + gr.getDisplayValue('approval'));
    }
    
    // Assignment
    if (gr.isValidField('assignment_group') && gr.getValue('assignment_group')) {
      parts.push('Assignment Group: ' + gr.getDisplayValue('assignment_group'));
    }
    if (gr.isValidField('assigned_to') && gr.getValue('assigned_to')) {
      parts.push('Assigned To: ' + gr.getDisplayValue('assigned_to'));
    }
    
    // Dates
    parts.push('');
    parts.push('DATES');
    parts.push('-----');
    if (gr.isValidField('opened_at') && gr.getValue('opened_at')) {
      parts.push('Opened: ' + gr.getDisplayValue('opened_at'));
    }
    if (gr.isValidField('sys_updated_on') && gr.getValue('sys_updated_on')) {
      parts.push('Last Updated: ' + gr.getDisplayValue('sys_updated_on'));
    }
    
    // Description / Short description
    if (gr.isValidField('short_description') && gr.getValue('short_description')) {
      parts.push('');
      parts.push('DESCRIPTION');
      parts.push('-----------');
      parts.push(gr.getValue('short_description'));
    }
    if (gr.isValidField('description') && gr.getValue('description')) {
      parts.push('');
      parts.push('DETAILS');
      parts.push('-------');
      parts.push(gr.getValue('description'));
    }
    
    // Get approvals
    var approvalGR = new GlideRecordSecure('sysapproval_approver');
    approvalGR.addQuery('sysapproval', args.sys_id);
    approvalGR.query();
    if (approvalGR.hasNext()) {
      parts.push('');
      parts.push('APPROVALS');
      parts.push('---------');
      while (approvalGR.next()) {
        var approver = approvalGR.getDisplayValue('approver') || 'Unknown';
        var state = approvalGR.getDisplayValue('state') || 'Pending';
        parts.push('- ' + approver + ': ' + state);
      }
    }
    
    // Get variables (if any)
    if (gr.isValidField('variables') && gr.variables) {
      parts.push('');
      parts.push('VARIABLES');
      parts.push('---------');
      try {
        for (var prop in gr.variables) {
          if (gr.variables[prop]) {
            parts.push(prop + ': ' + gr.variables[prop]);
          }
        }
      } catch(e) {
        // Ignore variable errors
      }
    }
    
    // Comments / work notes
    if (gr.isValidField('comments') && gr.comments) {
      var comments = gr.comments.getJournalEntry(5);
      if (comments && comments.length > 0) {
        parts.push('');
        parts.push('RECENT COMMENTS');
        parts.push('---------------');
        for (var i = 0; i < Math.min(comments.length, 5); i++) {
          parts.push(comments[i]);
        }
      }
    }
    
    // Work notes
    if (gr.isValidField('work_notes') && gr.work_notes) {
      var workNotes = gr.work_notes.getJournalEntry(5);
      if (workNotes && workNotes.length > 0) {
        parts.push('');
        parts.push('WORK NOTES');
        parts.push('----------');
        for (var j = 0; j < Math.min(workNotes.length, 5); j++) {
          parts.push(workNotes[j]);
        }
      }
    }
    
    var rendered = parts.join('\n');
    var prompt = 'You are a helpful assistant. Summarize the following requested item concisely, highlighting key details, status, and any blockers or next steps needed.\n\n' + rendered;
    
    return { 
      found: true, 
      prompt: prompt, 
      rendered: rendered,
      record_number: gr.getDisplayValue('number') || gr.getDisplayValue('request') || args.sys_id
    };
    
  } catch(err) {
    return { error: err.message || String(err) };
  }
})(args, userId);
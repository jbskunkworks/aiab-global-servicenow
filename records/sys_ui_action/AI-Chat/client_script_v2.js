function onClick(g_form) {
    var table = g_form.getTableName();
    var sysId = g_form.getUniqueValue();
    var display = g_form.getValue('number') || g_form.getValue('name') || '';
    
    var url = '/aiab_chat_modal.do?sysparm_modal=true&sysparm_table=' + encodeURIComponent(table) + '&sysparm_record=' + encodeURIComponent(sysId);
    if (display) {
        url += '&sysparm_display=' + encodeURIComponent(display);
    }
    
    g_modal.showFrame({
        url: url,
        size: 'lg',
        title: 'AI Chat',
        height: '600px'
    });
}
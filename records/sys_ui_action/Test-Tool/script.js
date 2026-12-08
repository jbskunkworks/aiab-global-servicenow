function testTool() {   
    var toolName = g_form.getValue('u_name');
    var toolDesc = g_form.getValue('u_description');
    var params = g_form.getValue('u_parameters');
    
    var dialog = new GlideDialogWindow('aiab_test_tool_dialog');
    dialog.setTitle('Test Tool: ' + toolName);
    dialog.setSize(700, 500);
    dialog.setPreference('sysparm_tool_id', g_form.getUniqueValue());
    dialog.setPreference('sysparm_tool_name', toolName);
    dialog.setPreference('sysparm_tool_desc', toolDesc);
    dialog.setPreference('sysparm_tool_params', params);
    dialog.render();
}
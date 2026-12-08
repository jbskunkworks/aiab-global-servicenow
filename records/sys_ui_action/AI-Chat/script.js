function openAIABChat() {
	var gm = new GlideModal('aiab_chat_modal', false, 600);
	gm.setTitle('AI Chat');
	gm.setPreference('sysparm_modal', 'true');
	gm.setPreference('sysparm_table', g_form.getTableName());
	gm.setPreference('sysparm_record', g_form.getUniqueValue());
	gm.setPreference('sysparm_display', g_form.getValue('number') || g_form.getValue('name') || '');
	gm.render();
}
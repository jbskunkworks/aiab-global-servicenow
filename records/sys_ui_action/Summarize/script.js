function getNewSummaryNow() {//
	var gm = new GlideModal('aiiab.summarize', false, 800);
	gm.setTitle('Summarize');
	gm.setPreference('sysparm_table', g_form.getTableName());
	gm.setPreference('sysparm_record', g_form.getUniqueValue());
	gm.render();
}
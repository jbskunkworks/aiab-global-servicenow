(function executeRule(current, previous /*null when async*/) {

	// Add your code here
		var preferences = new GlideRecord('sys_user_preference');
        preferences.addQuery('name', 'ai_in_a_box.infra.requested');
        preferences.query();
        if (preferences.next()) {
			preferences.value = "Mid server created";
			preferences.update();
        }

})(current, previous);
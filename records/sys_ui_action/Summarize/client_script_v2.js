function onClick(g_form) {
 	//g_modal.showFrame({title: '...', url: '/aiiab.wep.summarize.do', size:'lg'});
    g_modal.showFrame({
        url: '/aiiab.summarize.do?table=' + g_form.getTableName() + '&record=' + g_form.getUniqueValue(),
        size: 'lg',
        title: 'Summarize',
        //callback: function(confirmed, data) {
        //    if (confirmed) {
        //        g_form.setValue('state', data.state);
        //        g_form.setValue('hold_reason', data.on_hold_reason);
        //        g_form.setValue('comments', data.comments);
		//		g_form.save();
        //    }
        //}
    });
}
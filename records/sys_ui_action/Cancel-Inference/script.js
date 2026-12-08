function cancelInference() {//
	g_form.clearMessages();
	try {
		var ga = new GlideAjax('global.AjaxAIAB');
		ga.addParam('sysparm_name', 'cancelAIInference');
		ga.addParam('sysparm_inference_id', g_form.getUniqueValue());
        ga.getXMLAnswer(function(response) {
			g_form.addInfoMessage(response);
        });
    } catch (error) {
        //console.error(error);
    }
}
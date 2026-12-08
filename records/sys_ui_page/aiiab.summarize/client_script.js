$j(document).ready(function () {
	try{
		iframeHelper.hideCloseButton();
		iframeHelper.autoResize();
	} catch(error){
		//
	}
    $j("#summary").on("change", function () {
        $j(this).css('height', 'auto');
        $j(this).css('height', this.scrollHeight + 'px');
        try{
			iframeHelper.setHeight(this.scrollHeight);
		} catch(error){
			//
		}
    });
    $j('#stop').click(function () {
        stopSummary();
    });
    $j('#regenerate').click(function () {
        generateSummary();
    });
    $j('#cancel').click(function () {
		try{
        iframeHelper.cancel();
		GlideModal.get().destroy();

		}catch(error){
			//
		}
    });

    var url = new URL(window.location.href);
    var table = url.searchParams.get("table") || document.getElementById('table').value;
    var record = url.searchParams.get("record") || document.getElementById('record').value;
    var watchRecord = function (table, filter, callback) {
        function getFilterString(filter) {
            return btoa(filter.replace(/\^EQ/g, '').replace(/\^ORDERBY(?:DESC)?[^^]*/g, '').replace(/^GOTO/, '')).replace(/=/g, '-');
        }
        if (table === "sys_amb_message" || table.startsWith("sys_rw")) return null;
        var amb = top.window.top.g_ambClient;
        var watcherChannel = amb.getChannel('/rw/default/' + table + '/' + getFilterString(filter));
        watcherChannel.subscribe(callback);
        amb.connect();
        return watcherChannel;
    };
    var stopSummary = function () {
		var ga = new GlideAjax('global.AjaxAIAB');
        ga.addParam('sysparm_name', 'cancelAIInference');
        ga.addParam('sysparm_sys_id', $j("#inference").val());
        ga.getXMLAnswer(function (response) {

        });
    };
    var generateSummary = function () {
        //disable regenerate button
        $j('#regenerate').prop('disabled', true);
        $j('#stop').prop('disabled', false);
		var ga = new GlideAjax('global.AjaxAIAB');
        ga.addParam('sysparm_name', 'createAIInference');
        ga.addParam('sysparm_sys_id', record);
        ga.addParam('sysparm_table', table);
		ga.addParam('sysparm_type', 'summarize-simple');
        ga.getXMLAnswer(function (response) {
            $j("#inference").val(response);
            var queryToWatch = 'sys_id=' + response;
            watchRecord('u_ai_inference', queryToWatch, function (message) {
                var response = message.data.record.u_response;
                //console.log({record:message.data.record});
                var responseFound = typeof response !== 'undefined';
                if (responseFound) {
                    var responseValue = response.display_value;
                    $j("#summary").val(responseValue);
					try{
                    iframeHelper.setHeight($j("#p-summary")[0].scrollHeight + 40);
					}catch(error){
						//
					}
                }
                var state = message.data.record.u_state;
                var stateFound = typeof state !== 'undefined';
                if (stateFound) {
                    var stateValue = state.value;
                    if (stateValue === 'finished' || stateValue === 'cancelled') {
                        $j('#regenerate').prop('disabled', false);
                        $j('#stop').prop('disabled', true);
                    }
                }
            });
        });
    };
    generateSummary();
});
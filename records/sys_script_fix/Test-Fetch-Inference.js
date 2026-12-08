var inferenceGR = new GlideRecord('u_ai_inference');
var foundRecord = inferenceGR.get('c93ab471c333221052e098bc05013177');
var model = inferenceGR.getValue('u_model');
if (foundRecord) {
    var messages = [];
    messages.push({
        role: 'system',
        content: 'You are a helpful assistant that helps people find information.'
    });
    messages.push({
        role: 'user',
        content: "Who is Fred Luddy?"
    });
    messages.push({
        role: 'assistant',
        content: "Fred Luddy founded ServiceNow, and now works with StarLifter."
    });
    messages.push({
        role: 'user',
        content: "Who is Frank Slootman?"
    });

    var aiabRest = new global.aiabRest();
    var response = aiabRest.send({
        body: {
            messages: messages,
            model: model,
        },
        path: '/openai/v1/chat/completions',
        method: 'post',
        headers: {
            'ai_in_a_box.inference.id': inferenceGR.getValue('sys_id')
        }
    });
    gs.info('Fetch Inference Response: ' + JSON.stringify(response, null, ' '));
}

export default {
  "sys_id": "c33717c2c37ba21052e098bc05013191",
  "table": "sys_script_fix",
  "fields": {
    "name": "Test Fetch Inference",
  },
  "script": inferenceGR,
};

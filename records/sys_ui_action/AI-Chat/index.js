export default {
  "sys_id": "b0c7102a83e6b2104d4fccb6feaad307",
  "table": "sys_ui_action",
  "fields": {
    "client": "true",
    "comments": "Opens AI Chat dialog for this record",
    "condition": "gs.getProperty('ai_in_a_box.feature.chat.enabled') == 'true' && current.active == true",
    "form_button_v2": "true",
    "format_for_configurable_workspace": "true",
    "isolate_script": "true",
    "name": "AI Chat",
    "onclick": "openAIABChat()",
    "order": "200",
    "show_insert": "false",
    "table": "task",
    "ui11_compatible": "false",
    "ui16_compatible": "false",
  },
  "code": {
    "client_script_v2": "./client_script_v2.js",
    "script": "./script.js",
  },
};

export default {
  "sys_id": "1baec15b93768210d2d070918bba10a1",
  "table": "sys_ui_action",
  "fields": {
    "action_name": "summarize_event_webhook",
    "active": "false",
    "client": "true",
    "condition": "new global.Aiiab().CanSummarize(current.getTableName()) && current.active == true",
    "form_action": "true",
    "form_button": "true",
    "form_button_v2": "true",
    "format_for_configurable_workspace": "true",
    "isolate_script": "true",
    "name": "Summarize",
    "onclick": "getNewSummaryNow()",
    "show_insert": "false",
    "table": "task",
    "ui16_compatible": "false",
  },
  "code": {
    "client_script_v2": "./client_script_v2.js",
    "script": "./script.js",
  },
};

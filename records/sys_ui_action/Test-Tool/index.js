export default {
  "sys_id": "9636d55983cb72504d4fccb6feaad37a",
  "table": "sys_ui_action",
  "fields": {
    "action_name": "test_tool",
    "client": "true",
    "condition": "!current.isNewRecord() && current.u_active == true",
    "form_action": "true",
    "form_button": "true",
    "hint": "Test this tool with a sample prompt",
    "isolate_script": "true",
    "name": "Test Tool",
    "onclick": "testTool()",
    "table": "u_ai_tool",
    "ui16_compatible": "false",
  },
  "code": {
    "client_script_v2": "./client_script_v2.js",
    "script": "./script.js",
  },
};

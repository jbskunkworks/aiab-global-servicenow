export default {
  "sys_id": "ae4ca95bc3fe1210594e12f1b40131ce",
  "table": "sys_ui_action",
  "fields": {
    "action_name": "cancel_inference",
    "client": "true",
    "condition": "current.u_state != 'finished'",
    "form_action": "true",
    "form_button": "true",
    "isolate_script": "true",
    "name": "Cancel Inference",
    "onclick": "cancelInference()",
    "show_insert": "false",
    "table": "u_ai_inference",
    "ui16_compatible": "false",
  },
  "code": {
    "client_script_v2": "./client_script_v2.js",
    "script": "./script.js",
  },
};

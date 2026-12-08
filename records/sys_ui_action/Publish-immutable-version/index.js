export default {
  "sys_id": "53971176936093d016c8fd18dd03d653",
  "table": "sys_ui_action",
  "fields": {
    "action_name": "aiab_publish_skill",
    "condition": "gs.hasRole('u_ai_in_a_box_admin') && current.getValue('u_state') === 'draft'",
    "form_action": "true",
    "form_button": "true",
    "form_context_menu": "true",
    "name": "Publish immutable version",
    "table": "u_ai_skill_version",
    "ui16_compatible": "false",
  },
  "code": {
    "script": "./script.js",
  },
};

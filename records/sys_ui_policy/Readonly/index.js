export default {
  "sys_id": "ebabacf2933e2210e1bd7fbcebba100b",
  "table": "sys_ui_policy",
  "fields": {
    "isolate_script": "true",
    "short_description": "Readonly",
    "table": "u_ai_inference",
  },
  "code": {
    "script_false": "./script_false.js",
    "script_true": "./script_true.js",
  },
  "children": {
    "sys_ui_policy_action": [
      { "sys_id": "b0cb2036933e2210e1bd7fbcebba1060", "fields": { "disabled": "true", "field": "u_number", "table": "u_ai_inference" } },
      { "sys_id": "d8ebe036933e2210e1bd7fbcebba10ec", "fields": { "disabled": "true", "field": "u_requested_by", "table": "u_ai_inference" } },
    ],
  },
};

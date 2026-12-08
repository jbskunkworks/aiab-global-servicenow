export default {
  "sys_id": "022c2c36933e2210e1bd7fbcebba1045",
  "table": "sys_ui_policy",
  "fields": {
    "conditions": "u_type=ask-record^ORu_type=summarize-simple^EQ",
    "isolate_script": "true",
    "short_description": "Table on Ask Record or Summarize",
    "table": "u_ai_inference",
  },
  "code": {
    "script_false": "./script_false.js",
    "script_true": "./script_true.js",
  },
  "children": {
    "sys_ui_policy_action": [
      { "sys_id": "334cec36933e2210e1bd7fbcebba10a1", "fields": { "field": "u_table", "mandatory": "true", "table": "u_ai_inference", "visible": "true" } },
      { "sys_id": "c56ca076933e2210e1bd7fbcebba101f", "fields": { "field": "u_target", "mandatory": "true", "table": "u_ai_inference", "visible": "true" } },
    ],
  },
};

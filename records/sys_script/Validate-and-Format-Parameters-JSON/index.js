export default {
  "sys_id": "ba40515d838b72504d4fccb6feaad3b7",
  "table": "sys_script",
  "fields": {
    "action_insert": "true",
    "action_update": "true",
    "advanced": "true",
    "collection": "u_ai_tool",
    "description": `Server-side validation that u_parameters contains valid JSON. Formats the JSON and aborts the transaction if invalid.`,
    "name": "Validate and Format Parameters JSON",
  },
  "code": {
    "script": "./script.js",
  },
};

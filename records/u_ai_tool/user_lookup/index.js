export default {
  "sys_id": "a1a00001000000000000000000000008",
  "table": "u_ai_tool",
  "fields": {
    "u_active": "true",
    "u_audience": "instance",
    "u_execute_in": "servicenow",
    "u_description": "Look up ServiceNow users by name, username, or email. Read-only, max 25 rows.",
    "u_name": "user_lookup",
    "u_parameters": `{"type":"object","properties":{"query":{"type":"string"},"limit":{"type":"integer"}},"required":["query"]}`,
  },
  "code": { "u_script": "./u_script.js" },
};

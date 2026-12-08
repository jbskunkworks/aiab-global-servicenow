export default {
  "sys_id": "a1a00001000000000000000000000007",
  "table": "u_ai_tool",
  "fields": {
    "u_active": "true",
    "u_audience": "instance",
    "u_execute_in": "servicenow",
    "u_description": "List open incidents where the current user is the caller or assignee. Read-only, max 25 rows.",
    "u_name": "my_open_incidents",
    "u_parameters": `{"type":"object","properties":{"limit":{"type":"integer"}}}`,
  },
  "code": { "u_script": "./u_script.js" },
};

export default {
  "sys_id": "a1a00001000000000000000000000004",
  "table": "u_ai_tool",
  "fields": {
    "u_active": "true",
    "u_audience": "instance",
    "u_execute_in": "servicenow",
    "u_description": "Search change requests by active status, risk, assigned_to, cmdb_ci, or text. Read-only, max 25 rows.",
    "u_name": "search_changes",
    "u_parameters": `{"type":"object","properties":{"active":{"type":"boolean"},"risk":{"type":"string"},"assigned_to":{"type":"string"},"cmdb_ci":{"type":"string"},"text":{"type":"string"},"limit":{"type":"integer"}}}`,
  },
  "code": { "u_script": "./u_script.js" },
};

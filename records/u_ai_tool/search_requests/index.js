export default {
  "sys_id": "a1a00001000000000000000000000005",
  "table": "u_ai_tool",
  "fields": {
    "u_active": "true",
    "u_audience": "instance",
    "u_execute_in": "servicenow",
    "u_description": "Search requested items (sc_req_item) by active status, requested_for, or text. Read-only, max 25 rows.",
    "u_name": "search_requests",
    "u_parameters": `{"type":"object","properties":{"active":{"type":"boolean"},"requested_for":{"type":"string"},"text":{"type":"string"},"limit":{"type":"integer"}}}`,
  },
  "code": { "u_script": "./u_script.js" },
};

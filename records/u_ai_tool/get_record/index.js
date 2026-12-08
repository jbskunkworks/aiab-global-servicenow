export default {
  "sys_id": "a1a00001000000000000000000000006",
  "table": "u_ai_tool",
  "fields": {
    "u_active": "true",
    "u_audience": "instance",
    "u_execute_in": "servicenow",
    "u_description": "Get compact allowlisted fields for a single record by table and sys_id (allowlisted tables: incident, change_request, sc_req_item, sc_request, problem, kb_knowledge, cmdb_ci, sys_user). Read-only.",
    "u_name": "get_record",
    "u_parameters": `{"type":"object","properties":{"table":{"type":"string","enum":["incident","change_request","sc_req_item","sc_request","problem","kb_knowledge","cmdb_ci","sys_user"]},"sys_id":{"type":"string"}},"required":["table","sys_id"]}`,
  },
  "code": { "u_script": "./u_script.js" },
};

export default {
  "sys_id": "a1a00001000000000000000000000003",
  "table": "u_ai_tool",
  "fields": {
    "u_active": "true",
    "u_audience": "instance",
    "u_execute_in": "servicenow",
    "u_description": "Search incidents by active status, priority, assigned_to, caller, date range, text, or sort order (newest/oldest). Read-only, max 25 rows.",
    "u_name": "search_incidents",
    "u_parameters": `{"type":"object","properties":{"active":{"type":"boolean"},"priority":{"type":"integer"},"assigned_to":{"type":"string"},"caller":{"type":"string"},"opened_after":{"type":"string"},"opened_before":{"type":"string"},"text":{"type":"string"},"sort":{"type":"string","enum":["newest","oldest"]},"limit":{"type":"integer"}}}`,
  },
  "code": { "u_script": "./u_script.js" },
};

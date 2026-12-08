export default {
  "sys_id": "a1a00001000000000000000000000009",
  "table": "u_ai_tool",
  "fields": {
    "u_active": "true",
    "u_audience": "instance",
    "u_execute_in": "servicenow",
    "u_description": "Search published knowledge articles (kb_knowledge) by text. Read-only, max 25 rows.",
    "u_name": "kb_search",
    "u_parameters": `{"type":"object","properties":{"text":{"type":"string"},"limit":{"type":"integer"}},"required":["text"]}`,
  },
  "code": { "u_script": "./u_script.js" },
};

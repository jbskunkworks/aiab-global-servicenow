export default {
  "sys_id": "4a99325983c7b2504d4fccb6feaad32d",
  "table": "u_ai_tool",
  "fields": {
    "u_active": "false",
    "u_description": "Summarize an incident record.",
    "u_name": "summarize_incident",
    "u_parameters": `{
  "type": "object",
  "properties": {
    "sys_id": {
      "type": "string",
      "description": "Record sys_id (incident)"
    }
  },
  "required": [
    "sys_id"
  ]
}`,
  },
  "code": {
    "u_script": "./u_script.js",
  },
};

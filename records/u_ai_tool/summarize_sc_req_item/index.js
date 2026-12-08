export default {
  "sys_id": "a499fe1983c7b2504d4fccb6feaad377",
  "table": "u_ai_tool",
  "fields": {
    "u_active": "false",
    "u_description": "Summarize this Requested Item.",
    "u_name": "summarize_sc_req_item",
    "u_parameters": `{
  "type": "object",
  "properties": {
    "sys_id": {
      "type": "string",
      "description": "Record sys_id (sc_req_item)"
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

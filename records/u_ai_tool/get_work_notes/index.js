export default {
  "sys_id": "62668ca28366b2104d4fccb6feaad31c",
  "table": "u_ai_tool",
  "fields": {
    "u_description": `Get work notes and comments from a record. Retrieves the activity stream entries (work notes, additional comments) to understand the history of actions taken on this record`,
    "u_name": "get_work_notes",
    "u_parameters": `{
  "type": "object",
  "properties": {
    "table": {
      "type": "string",
      "description": "Table name (e.g., incident, sc_req_item, change_request)"
    },
    "sys_id": {
      "type": "string",
      "description": "sys_id of the record"
    },
    "element": {
      "type": "string",
      "enum": [
        "work_notes",
        "comments",
        "all"
      ],
      "description": "Type of entries to retrieve: work_notes (internal), comments (customer-visible), or all"
    },
    "limit": {
      "type": "integer",
      "description": "Max entries to return (default 10, max 25)"
    }
  },
  "required": [
    "table",
    "sys_id"
  ]
}`,
  },
  "code": {
    "u_script": "./u_script.js",
  },
};

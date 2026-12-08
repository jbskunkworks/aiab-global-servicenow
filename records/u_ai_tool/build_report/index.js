export default {
  "sys_id": "59251fad834b36504d4fccb6feaad33a",
  "table": "u_ai_tool",
  "fields": {
    "u_active": "false",
    "u_description": `Creates a bar chart report in ServiceNow. Groups records by a specified field and optionally filters them. Use this when users ask for reports, charts, or breakdowns of data.`,
    "u_name": "build_report",
    "u_parameters": `{
  "type": "object",
  "properties": {
    "table": {
      "type": "string",
      "description": "The table name to report on (e.g., 'incident', 'change_request', 'problem'). Use the table name, not the label."
    },
    "field": {
      "type": "string",
      "description": "The field to group the bar chart by (e.g., 'category', 'priority', 'state', 'caller_id'). This determines what the bars represent."
    },
    "query": {
      "type": "string",
      "description": "Optional: ServiceNow encoded query to filter records. Examples: 'active=true' for active records, 'caller_id.nameLIKEBeth' for incidents by caller Beth Anglin, 'priority=1' for critical priority. Use field names from sys_dictionary. For reference fields like caller, use 'caller_id.nameLIKE<name>' not 'caller.name'."
    }
  },
  "required": [
    "table",
    "field"
  ]
}`,
  },
  "code": {
    "u_script": "./u_script.js",
  },
};

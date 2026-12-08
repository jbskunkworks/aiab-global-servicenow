export default {
  "sys_id": "a1a00001000000000000000000000002",
  "table": "u_ai_tool",
  "fields": {
    "u_description": `Find recent or upcoming change requests (change_request) for a configuration item (cmdb_ci) or across the instance to help spot change-caused incidents.`,
    "u_name": "get_recent_changes",
    "u_parameters": `{
  "type": "object",
  "properties": {
    "cmdb_ci": {
      "type": "string",
      "description": "Optional CI name or sys_id to filter changes"
    },
    "days": {
      "type": "integer",
      "description": "Lookback window in days (default 7, max 30)"
    },
    "limit": {
      "type": "integer",
      "description": "Max change requests to return (default 10, max 25)"
    }
  }
}`,
  },
  "code": {
    "u_script": "./u_script.js",
  },
};

export default {
  "sys_id": "237680e28366b2104d4fccb6feaad346",
  "table": "u_ai_tool",
  "fields": {
    "u_description": `Get CMDB configuration item details and relationships. Retrieves information about the CI associated with a record (like an incident) including related CIs, CI attributes, and relationship types`,
    "u_name": "get_cmdb_context",
    "u_parameters": `{
  "type": "object",
  "properties": {
    "ci_sys_id": {
      "type": "string",
      "description": "sys_id of the configuration item"
    },
    "ci_name": {
      "type": "string",
      "description": "Name of the configuration item to search for"
    },
    "include_relationships": {
      "type": "boolean",
      "description": "Include related CIs (default true)"
    },
    "relationship_limit": {
      "type": "integer",
      "description": "Max related CIs to return (default 5, max 10)"
    }
  },
  "required": []
}`,
  },
  "code": {
    "u_script": "./u_script.js",
  },
};

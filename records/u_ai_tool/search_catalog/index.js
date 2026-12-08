export default {
  "sys_id": "8bd9dcf783da32104d4fccb6feaad3e8",
  "table": "u_ai_tool",
  "fields": {
    "u_audience": "instance",
    "u_description": `Search service catalog items that users can request. Can search by name, description, or category. IMPORTANT: The 'link' field in the response contains RELATIVE URLs starting with '/'. You MUST preserve these as relative links - do NOT add domain names or convert to absolute URLs. Present the links to the user exactly as provided in the relative format.`,
    "u_name": "search_catalog",
    "u_parameters": `{
  "type": "object",
  "properties": {
    "query": {
      "type": "string",
      "description": "Search text to find in catalog item name or description"
    },
    "category": {
      "type": "string",
      "description": "Catalog category name to filter by"
    },
    "limit": {
      "type": "integer",
      "description": "Max items to return (default 5, max 10)"
    },
    "portal_suffix": {
      "type": "string",
      "description": "The portal suffix e.g. sp of service-now.com/sp the user is in and blank for core ui"
    }
  },
  "required": []
}`,
  },
  "code": {
    "u_script": "./u_script.js",
  },
};

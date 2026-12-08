export default {
  "sys_id": "69d910f783da32104d4fccb6feaad357",
  "table": "u_ai_tool",
  "fields": {
    "u_description": `Search knowledge base articles. Can search by keywords in title or content, by category, or find recently published articles.`,
    "u_name": "search_knowledge",
    "u_parameters": `{
  "type": "object",
  "properties": {
    "query": {
      "type": "string",
      "description": "Search text to find in article title or content"
    },
    "category": {
      "type": "string",
      "description": "Knowledge category name to filter by"
    },
    "published_recently": {
      "type": "boolean",
      "description": "If true, only return articles published in the last 30 days"
    },
    "limit": {
      "type": "integer",
      "description": "Max articles to return (default 5, max 10)"
    }
  },
  "required": [
    "query"
  ]
}`,
  },
  "code": {
    "u_script": "./u_script.js",
  },
};

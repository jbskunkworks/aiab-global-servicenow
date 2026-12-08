export default {
  "sys_id": "9356c0628366b2104d4fccb6feaad310",
  "table": "u_ai_tool",
  "fields": {
    "u_description": `Get other incidents from the same caller as the current incident. Useful for understanding if this is a recurring issue or if the caller has a pattern of related problems.`,
    "u_name": "get_related_incidents",
    "u_parameters": "{\r\n    \"type\": \"object\",\r\n    \"properties\": {\r\n        \"caller_sys_id\": {\r\n            \"type\": \"string\",\r\n            \"description\": \"sys_id of the caller (from current incident context)\"\r\n        },\r\n        \"caller_name\": {\r\n            \"type\": \"string\",\r\n            \"description\": \"Name of the caller to search for\"\r\n        },\r\n        \"exclude_number\": {\r\n            \"type\": \"string\",\r\n            \"description\": \"Incident number to exclude (usually the current incident)\"\r\n        },\r\n        \"state\": {\r\n            \"type\": \"string\",\r\n            \"enum\": [\r\n                \"open\",\r\n                \"resolved\",\r\n                \"closed\",\r\n                \"all\"\r\n            ],\r\n            \"description\": \"Filter by state: open (new/in_progress/on_hold), resolved, closed, or all\"\r\n        },\r\n        \"days_back\": {\r\n            \"type\": \"integer\",\r\n            \"description\": \"How many days back to search (default 90, max 365)\"\r\n        },\r\n        \"limit\": {\r\n            \"type\": \"integer\",\r\n            \"description\": \"Max incidents to return (default 5, max 10)\"\r\n        },\r\n       \"similar_incidents_by_category\": {\r\n           \"type\": \"string\",\r\n           \"description\": \"find incidents with the same category\"\r\n       }\r\n    },\r\n    \"required\": []\r\n}",
  },
  "code": {
    "u_script": "./u_script.js",
  },
};

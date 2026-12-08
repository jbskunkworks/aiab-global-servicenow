const u_parameters = {
  "sys_id": "0262acfd834d8f100313e160ceaad374",
  "fields": {
    "attributes": "client_script=false",
    "column_label": "Parameters",
    "default_value": "{\r\n  \"type\": \"object\",\r\n  \"properties\": {\r\n    \"query\": {\r\n      \"type\": \"string\",\r\n      \"description\": \"Search text to find in catalog item name or description\"\r\n    },\r\n    \"category\": {\r\n      \"type\": \"string\",\r\n      \"description\": \"Catalog category name to filter by\"\r\n    },\r\n    \"limit\": {\r\n      \"type\": \"integer\",\r\n      \"description\": \"Max items to return (default 5, max 10)\"\r\n    }\r\n  },\r\n  \"required\": []\r\n}",
    "element": "u_parameters",
    "internal_type": "string",
    "mandatory": "true",
    "max_length": "4000",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "8a62acfd834d8f100313e160ceaad385", "fields": { "label": "Parameters" } },
    ],
  },
};

const u_description = {
  "sys_id": "0662acfd834d8f100313e160ceaad36c",
  "fields": {
    "choice": "0",
    "column_label": "Description",
    "element": "u_description",
    "internal_type": "string",
    "max_length": "4000",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "4e62acfd834d8f100313e160ceaad370", "fields": { "label": "Description" } },
    ],
  },
};

const u_script = {
  "sys_id": "0a62acfd834d8f100313e160ceaad359",
  "fields": {
    "attributes": "edge_encryption_enabled=true",
    "column_label": "Script",
    "default_value": "(function(args, userId) {\r\n    var returnObj = {};\r\n    if (!args.query) return { error: \"query is required\" };\r\n    returnObj.example = true;\r\n    returnObj.args.query = \"Query provided was '\" + query + \"' please update script to use this tool\";\r\n    return returnObj;\r\n})(args, userId);",
    "element": "u_script",
    "internal_type": "script",
    "mandatory": "true",
    "max_length": "4000",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "4662acfd834d8f100313e160ceaad35e", "fields": { "label": "Script" } },
    ],
  },
};

const u_execute_in = {
  "sys_id": "0a62acfd834d8f100313e160ceaad361",
  "fields": {
    "attributes": "edge_encryption_enabled=true",
    "choice": "3",
    "column_label": "Execute In",
    "default_value": "servicenow",
    "element": "u_execute_in",
    "internal_type": "choice",
    "max_length": "40",
  },
  "children": {
    "sys_choice_set": [
      { "sys_id": "8e62acfd834d8f100313e160ceaad36a" },
    ],
    "sys_documentation": [
      { "sys_id": "ca62acfd834d8f100313e160ceaad366", "fields": { "label": "Execute In" } },
    ],
  },
};

const u_name = {
  "sys_id": "4e62acfd834d8f100313e160ceaad388",
  "fields": {
    "choice": "0",
    "column_label": "Name",
    "display": "true",
    "element": "u_name",
    "internal_type": "string",
    "max_length": "40",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "0262acfd834d8f100313e160ceaad38e", "fields": { "label": "Name" } },
    ],
  },
};

const u_active = {
  "sys_id": "c262acfd834d8f100313e160ceaad391",
  "fields": {
    "attributes": "edge_encryption_enabled=true",
    "choice": "0",
    "column_label": "Active",
    "default_value": "true",
    "element": "u_active",
    "internal_type": "boolean",
    "max_length": "255",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "8662acfd834d8f100313e160ceaad396", "fields": { "label": "Active" } },
    ],
  },
};

const u_audience = {
  "sys_id": "e2b5d532936093d016c8fd18dd03d682",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "choice": "1",
    "column_label": "Audience",
    "default_value": "restricted",
    "element": "u_audience",
    "internal_type": "string",
    "mandatory": "true",
    "max_length": "40",
  },
  "children": {
    "sys_choice_set": [
      { "sys_id": "d3b51932936093d016c8fd18dd03d656" },
    ],
    "sys_documentation": [
      { "sys_id": "62b5d532936093d016c8fd18dd03d6d0", "fields": { "label": "Audience", "plural": "Audiences" } },
    ],
  },
};

export default {
  "sys_id": "c3dd9073831e32104d4fccb6feaad3c2",
  "table": "sys_db_object",
  "fields": {
    "label": "AI Tool Definition",
    "name": "u_ai_tool",
    "super_class": "6eef22338c1103100a22deb6dd2b4ea2",
  },
  "children": {
    "sys_dictionary": [
      u_parameters,
      u_description,
      u_script,
      u_execute_in,
      { "sys_id": "4a62acfd834d8f100313e160ceaad350", "fields": { "attributes": "enforce_dot_walk_cross_scope_access=true,update_synch=true", "choice": "0", "internal_type": "collection", "max_length": "40", "sizeclass": "13" } },
      u_name,
      u_active,
      u_audience,
    ],
    "sys_documentation": [
      { "sys_id": "0262acfd834d8f100313e160ceaad355", "fields": { "label": "AI Tool Definition", "plural": "AI Tool Definitions" } },
    ],
    "ua_table_licensing_config": [
      { "sys_id": "2152971c93d0d31016c8fd18dd03d6b8" },
    ],
  },
};

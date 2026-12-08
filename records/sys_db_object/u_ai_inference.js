const u_type = {
  "sys_id": "3562acfd834d8f100313e160ceaad32a",
  "fields": {
    "attributes": "edge_encryption_enabled=true",
    "choice": "1",
    "column_label": "Type",
    "default_value": "generic",
    "element": "u_type",
    "internal_type": "string",
    "max_length": "40",
  },
  "children": {
    "sys_choice_set": [
      { "sys_id": "f162acfd834d8f100313e160ceaad331" },
    ],
    "sys_documentation": [
      { "sys_id": "3d62acfd834d8f100313e160ceaad32d", "fields": { "label": "Type", "plural": "Types" } },
    ],
  },
};

const u_model = {
  "sys_id": "3562acfd834d8f100313e160ceaad33f",
  "fields": {
    "attributes": "edge_encryption_enabled=true",
    "column_label": "Model",
    "default_value": "javascript:gs.getProperty('ai_in_a_box.config.server.llm.model');",
    "element": "u_model",
    "internal_type": "string",
    "max_length": "100",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "0e62acfd834d8f100313e160ceaad342", "fields": { "label": "Model", "plural": "Models" } },
    ],
  },
};

const u_tool_calls = {
  "sys_id": "39626cfd834d8f100313e160ceaad3ff",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Tool Calls",
    "comments": "JSON array of tool calls and their results",
    "element": "u_tool_calls",
    "internal_type": "string",
    "max_length": "65536",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "3162acfd834d8f100313e160ceaad303", "fields": { "label": "Tool Calls", "plural": "Tool Calls" } },
    ],
  },
};

const u_tools_included = {
  "sys_id": "3d626cfd834d8f100313e160ceaad3e2",
  "fields": {
    "attributes": "array=denormalized,edge_encryption_enabled=true,no_sort=true,slushbucket_ref_no_expand=true",
    "choice": "0",
    "column_label": "Tools Included",
    "element": "u_tools_included",
    "internal_type": "glide_list",
    "max_length": "1024",
    "reference": "u_ai_tool",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "31626cfd834d8f100313e160ceaad3e7", "fields": { "label": "Tools Included", "plural": "Tools Included" } },
    ],
  },
};

const u_prompt = {
  "sys_id": "3d62acfd834d8f100313e160ceaad317",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Prompt",
    "element": "u_prompt",
    "internal_type": "string",
    "max_length": "4000",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "3562acfd834d8f100313e160ceaad31b", "fields": { "label": "Prompt", "plural": "Prompts" } },
    ],
  },
};

const u_chat = {
  "sys_id": "a1b2c3d4000140008000000000000001",
  "fields": {
    "column_label": "Chat",
    "element": "u_chat",
    "internal_type": "reference",
    "max_length": "32",
    "reference": "u_ai_inference",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "a1b2c3d4000140008000000000000101", "fields": { "label": "Chat", "plural": "Chats" } },
    ],
  },
};

const u_parent = {
  "sys_id": "a1b2c3d4000140008000000000000002",
  "fields": {
    "column_label": "Parent Inference",
    "element": "u_parent",
    "internal_type": "reference",
    "max_length": "32",
    "reference": "u_ai_inference",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "a1b2c3d4000140008000000000000102", "fields": { "label": "Parent Inference", "plural": "Parent Inferences" } },
    ],
  },
};

const u_turn_id = {
  "sys_id": "a1b2c3d4000140008000000000000003",
  "fields": {
    "column_label": "Turn ID",
    "element": "u_turn_id",
    "internal_type": "string",
    "max_length": "32",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "a1b2c3d4000140008000000000000103", "fields": { "label": "Turn ID", "plural": "Turn IDs" } },
    ],
  },
};

const u_session_hash = {
  "sys_id": "a1b2c3d4000140008000000000000004",
  "fields": {
    "column_label": "Session Hash",
    "element": "u_session_hash",
    "internal_type": "string",
    "max_length": "64",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "a1b2c3d4000140008000000000000104", "fields": { "label": "Session Hash", "plural": "Session Hashes" } },
    ],
  },
};

const u_tab_hash = {
  "sys_id": "a1b2c3d4000140008000000000000005",
  "fields": {
    "column_label": "Tab Hash",
    "element": "u_tab_hash",
    "internal_type": "string",
    "max_length": "64",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "a1b2c3d4000140008000000000000105", "fields": { "label": "Tab Hash", "plural": "Tab Hashes" } },
    ],
  },
};

const u_nonce = {
  "sys_id": "a1b2c3d4000140008000000000000006",
  "fields": {
    "column_label": "Nonce",
    "element": "u_nonce",
    "internal_type": "string",
    "max_length": "64",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "a1b2c3d4000140008000000000000106", "fields": { "label": "Nonce", "plural": "Nonces" } },
    ],
  },
};

const u_expires_at = {
  "sys_id": "a1b2c3d4000140008000000000000007",
  "fields": {
    "column_label": "Expires At",
    "element": "u_expires_at",
    "internal_type": "string",
    "max_length": "20",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "a1b2c3d4000140008000000000000107", "fields": { "label": "Expires At", "plural": "Expires Ats" } },
    ],
  },
};

const u_conversation_head = {
  "sys_id": "a1b2c3d4000140008000000000000008",
  "fields": {
    "column_label": "Conversation Head",
    "element": "u_conversation_head",
    "internal_type": "reference",
    "max_length": "32",
    "reference": "u_ai_inference",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "a1b2c3d4000140008000000000000108", "fields": { "label": "Conversation Head", "plural": "Conversation Heads" } },
    ],
  },
};

const u_conversation_blocked = {
  "sys_id": "a1b2c3d4000140008000000000000009",
  "fields": {
    "column_label": "Conversation Blocked",
    "default_value": "false",
    "element": "u_conversation_blocked",
    "internal_type": "boolean",
    "max_length": "40",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "a1b2c3d4000140008000000000000109", "fields": { "label": "Conversation Blocked", "plural": "Conversation Blockeds" } },
    ],
  },
};

const u_state = {
  "sys_id": "79626cfd834d8f100313e160ceaad3e9",
  "fields": {
    "attributes": "edge_encryption_enabled=true",
    "choice": "1",
    "column_label": "State",
    "default_value": "new",
    "element": "u_state",
    "internal_type": "string",
    "max_length": "40",
  },
  "children": {
    "sys_choice_set": [
      { "sys_id": "31626cfd834d8f100313e160ceaad3fd" },
    ],
    "sys_documentation": [
      { "sys_id": "39626cfd834d8f100313e160ceaad3f9", "fields": { "label": "State", "plural": "States" } },
    ],
  },
};

const u_target = {
  "sys_id": "7962acfd834d8f100313e160ceaad305",
  "fields": {
    "attributes": "edge_encryption_enabled=true",
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Target",
    "dependent": "u_table",
    "dependent_on_field": "u_table",
    "element": "u_target",
    "internal_type": "document_id",
    "max_length": "32",
    "use_dependent_field": "true",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "7162acfd834d8f100313e160ceaad309", "fields": { "label": "Target", "plural": "Targets" } },
    ],
  },
};

const u_callback_receipt = {
  "sys_id": "8ce7ff6e936453d016c8fd18dd03d6c9",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "AIAB callback receipt",
    "element": "u_callback_receipt",
    "internal_type": "string",
    "max_length": "4000",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "00e7ff6e936453d016c8fd18dd03d6f1", "fields": { "label": "AIAB callback receipt", "plural": "AIAB callback receipts" } },
    ],
  },
};

const u_table = {
  "sys_id": "b162acfd834d8f100313e160ceaad333",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Table",
    "element": "u_table",
    "internal_type": "string",
    "max_length": "100",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "b962acfd834d8f100313e160ceaad336", "fields": { "label": "Table", "plural": "Tables" } },
    ],
  },
};

const u_requested_by = {
  "sys_id": "b962acfd834d8f100313e160ceaad30b",
  "fields": {
    "attributes": "edge_encryption_enabled=true,encode_utf8=false",
    "column_label": "Requested By",
    "default_value": "javascript:gs.getUserID()",
    "dynamic_default_value": "90d1921e5f510100a9ad2572f2b477fe",
    "element": "u_requested_by",
    "internal_type": "reference",
    "max_length": "32",
    "reference": "sys_user",
    "use_dynamic_default": "true",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "b162acfd834d8f100313e160ceaad30f", "fields": { "label": "Requested By", "plural": "Requested Bys" } },
    ],
  },
};

const u_tool_budget_receipt = {
  "sys_id": "e2bff76693a453d016c8fd18dd03d636",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "AIAB tool budget receipt",
    "element": "u_tool_budget_receipt",
    "internal_type": "string",
    "max_length": "4000",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "66bf3b6e93a453d016c8fd18dd03d6d8", "fields": { "label": "AIAB tool budget receipt", "plural": "AIAB tool budget receipts" } },
    ],
  },
};

const u_number = {
  "sys_id": "f162acfd834d8f100313e160ceaad339",
  "fields": {
    "attributes": "ignore_filter_on_new=true",
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Number",
    "default_value": "javascript:global.getNextObjNumberPadded();",
    "element": "u_number",
    "internal_type": "string",
    "max_length": "40",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "f962acfd834d8f100313e160ceaad33c", "fields": { "label": "Number", "plural": "Numbers" } },
    ],
  },
};

const u_response = {
  "sys_id": "f962acfd834d8f100313e160ceaad311",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Response",
    "element": "u_response",
    "internal_type": "string",
    "max_length": "1048576",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "f162acfd834d8f100313e160ceaad315", "fields": { "label": "Response", "plural": "Responses" } },
    ],
  },
};

export default {
  "sys_id": "9d586a7f93b28210d2d070918bba1030",
  "table": "sys_db_object",
  "fields": {
    "create_access_controls": "true",
    "label": "AI Inference",
    "name": "u_ai_inference",
    "number_ref": "11d826bf93b28210d2d070918bba10b0",
    "user_role": "6faac59f832202109d8eeec0deaad3c8",
  },
  "children": {
    "sys_dictionary": [
      u_type,
      u_model,
      u_tool_calls,
      u_tools_included,
      u_prompt,
      u_chat,
      u_parent,
      u_turn_id,
      u_session_hash,
      u_tab_hash,
      u_nonce,
      u_expires_at,
      u_conversation_head,
      u_conversation_blocked,
      u_state,
      u_target,
      u_callback_receipt,
      u_table,
      {
        "sys_id": "b5626cfd834d8f100313e160ceaad3db",
        "fields": {
          "attributes": "enforce_dot_walk_cross_scope_access=true",
          "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
          "internal_type": "collection",
          "max_length": "40",
          "sizeclass": "58",
        },
      },
      u_requested_by,
      u_tool_budget_receipt,
      u_number,
      u_response,
    ],
    "sys_documentation": [
      { "sys_id": "bd626cfd834d8f100313e160ceaad3de", "fields": { "label": "AI Inference", "plural": "AI Inferences" } },
    ],
    "sys_number": [
      { "sys_id": "11d826bf93b28210d2d070918bba10b0", "fields": { "prefix": "INF" } },
    ],
    "ua_table_licensing_config": [
      { "sys_id": "a152971c93d0d31016c8fd18dd03d677" },
    ],
  },
};

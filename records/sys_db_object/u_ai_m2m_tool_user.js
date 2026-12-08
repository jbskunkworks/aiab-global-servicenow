const u_user = {
  "sys_id": "4adaceb693e493d016c8fd18dd03d615",
  "fields": {
    "attributes": "encode_utf8=false",
    "choice": "0",
    "column_label": "Users",
    "element": "u_user",
    "internal_type": "reference",
    "max_length": "32",
    "reference": "sys_user",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "c6daceb693e493d016c8fd18dd03d619", "fields": { "label": "Users", "plural": "Users" } },
    ],
  },
};

const u_tool = {
  "sys_id": "96daceb693e493d016c8fd18dd03d639",
  "fields": {
    "attributes": "encode_utf8=false",
    "choice": "0",
    "column_label": "Tools",
    "element": "u_tool",
    "internal_type": "reference",
    "max_length": "32",
    "reference": "u_ai_tool",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "92daceb693e493d016c8fd18dd03d63d", "fields": { "label": "Tools", "plural": "Tools" } },
    ],
  },
};

export default {
  "sys_id": "7dda8eb693e493d016c8fd18dd03d6cc",
  "table": "sys_db_object",
  "fields": {
    "actions_access": "true",
    "alter_access": "true",
    "client_scripts_access": "true",
    "label": "u_ai_m2m_Tools_Users",
    "name": "u_ai_m2m_tool_user",
    "read_access": "false",
  },
  "children": {
    "sys_dictionary": [
      u_user,
      u_tool,
      { "sys_id": "b5da8eb693e493d016c8fd18dd03d6d1", "fields": { "attributes": "enforce_dot_walk_cross_scope_access=true", "choice": "0", "internal_type": "collection", "max_length": "40", "sizeclass": "5" } },
    ],
    "sys_documentation": [
      { "sys_id": "c2da8eb693e493d016c8fd18dd03d6e5", "fields": { "label": "u_ai_m2m_Tools_Users", "plural": "u_ai_m2m_Tools_Users" } },
    ],
    "ua_table_licensing_config": [
      { "sys_id": "0edaceb693e493d016c8fd18dd03d608" },
    ],
  },
};

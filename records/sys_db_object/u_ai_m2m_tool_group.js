const u_group = {
  "sys_id": "12daceb693e493d016c8fd18dd03d696",
  "fields": {
    "attributes": "encode_utf8=false",
    "choice": "0",
    "column_label": "Groups",
    "element": "u_group",
    "internal_type": "reference",
    "max_length": "32",
    "reference": "sys_user_group",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "1edaceb693e493d016c8fd18dd03d699", "fields": { "label": "Groups", "plural": "Groups" } },
    ],
  },
};

const u_tool = {
  "sys_id": "e6daceb693e493d016c8fd18dd03d6b9",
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
      { "sys_id": "e2daceb693e493d016c8fd18dd03d6bd", "fields": { "label": "Tools", "plural": "Tools" } },
    ],
  },
};

export default {
  "sys_id": "92daceb693e493d016c8fd18dd03d665",
  "table": "sys_db_object",
  "fields": {
    "actions_access": "true",
    "alter_access": "true",
    "client_scripts_access": "true",
    "label": "u_ai_m2m_Tools_Groups",
    "name": "u_ai_m2m_tool_group",
    "read_access": "false",
  },
  "children": {
    "sys_dictionary": [
      u_group,
      { "sys_id": "96daceb693e493d016c8fd18dd03d668", "fields": { "attributes": "enforce_dot_walk_cross_scope_access=true", "choice": "0", "internal_type": "collection", "max_length": "40", "sizeclass": "0" } },
      u_tool,
    ],
    "sys_documentation": [
      { "sys_id": "dedaceb693e493d016c8fd18dd03d66b", "fields": { "label": "u_ai_m2m_Tools_Groups", "plural": "u_ai_m2m_Tools_Groups" } },
    ],
    "ua_table_licensing_config": [
      { "sys_id": "dadaceb693e493d016c8fd18dd03d68b" },
    ],
  },
};

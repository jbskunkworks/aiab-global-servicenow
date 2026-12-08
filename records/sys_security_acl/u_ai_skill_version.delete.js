export default {
  "sys_id": "94a51132936093d016c8fd18dd03d64e",
  "table": "sys_security_acl",
  "fields": {
    "description": "Allow delete for records in u_ai_skill_version, for users with role u_ai_in_a_box_admin.",
    "name": "u_ai_skill_version",
    "operation": "delete",
  },
  "children": {
    "sys_security_acl_role": [
      { "sys_id": "9ca51132936093d016c8fd18dd03d661", "fields": { "sys_user_role": "6faac59f832202109d8eeec0deaad3c8" } },
    ],
  },
};

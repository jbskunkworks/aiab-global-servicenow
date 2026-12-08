export default {
  "sys_id": "91a55132936093d016c8fd18dd03d687",
  "table": "sys_security_acl",
  "fields": {
    "description": "Allow write for records in u_ai_skill_resource, for users with role u_ai_in_a_box_admin.",
    "name": "u_ai_skill_resource",
    "operation": "write",
  },
  "children": {
    "sys_security_acl_role": [
      { "sys_id": "99a55132936093d016c8fd18dd03d69a", "fields": { "sys_user_role": "6faac59f832202109d8eeec0deaad3c8" } },
    ],
  },
};

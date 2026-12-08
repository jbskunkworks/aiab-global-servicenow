export default {
  "sys_id": "19a55132936093d016c8fd18dd03d65c",
  "table": "sys_security_acl",
  "fields": {
    "description": "Allow read for records in u_ai_skill_resource, for users with role u_ai_in_a_box_admin.",
    "name": "u_ai_skill_resource",
    "operation": "read",
  },
  "children": {
    "sys_security_acl_role": [
      { "sys_id": "59a55132936093d016c8fd18dd03d663", "fields": { "sys_user_role": "6faac59f832202109d8eeec0deaad3c8" } },
    ],
  },
};

export default {
  "sys_id": "2da55132936093d016c8fd18dd03d6b1",
  "table": "sys_security_acl",
  "fields": {
    "description": "Allow delete for records in u_ai_skill_resource, for users with role u_ai_in_a_box_admin.",
    "name": "u_ai_skill_resource",
    "operation": "delete",
  },
  "children": {
    "sys_security_acl_role": [
      { "sys_id": "6da55132936093d016c8fd18dd03d6b8", "fields": { "sys_user_role": "6faac59f832202109d8eeec0deaad3c8" } },
    ],
  },
};

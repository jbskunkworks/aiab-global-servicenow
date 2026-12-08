export default {
  "sys_id": "a1b59532936093d016c8fd18dd03d6d2",
  "table": "sys_security_acl",
  "fields": {
    "description": "Allow delete for records in u_ai_skill_group, for users with role u_ai_in_a_box_admin.",
    "name": "u_ai_skill_group",
    "operation": "delete",
  },
  "children": {
    "sys_security_acl_role": [
      { "sys_id": "e1b59532936093d016c8fd18dd03d6d9", "fields": { "sys_user_role": "6faac59f832202109d8eeec0deaad3c8" } },
    ],
  },
};

export default {
  "sys_id": "acb55532936093d016c8fd18dd03d6af",
  "table": "sys_security_acl",
  "fields": {
    "description": "Allow write for records in u_ai_skill_user, for users with role u_ai_in_a_box_admin.",
    "name": "u_ai_skill_user",
    "operation": "write",
  },
  "children": {
    "sys_security_acl_role": [
      { "sys_id": "ecb55532936093d016c8fd18dd03d6b6", "fields": { "sys_user_role": "6faac59f832202109d8eeec0deaad3c8" } },
    ],
  },
};

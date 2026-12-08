export default {
  "sys_id": "9a55d5fe932093d016c8fd18dd03d687",
  "table": "sys_security_acl",
  "fields": {
    "description": "Allow write for records in u_ai_skill, for users with role u_ai_in_a_box_admin.",
    "name": "u_ai_skill",
    "operation": "write",
  },
  "children": {
    "sys_security_acl_role": [
      { "sys_id": "da55d5fe932093d016c8fd18dd03d68e", "fields": { "sys_user_role": "6faac59f832202109d8eeec0deaad3c8" } },
    ],
  },
};

export default {
  "sys_id": "9655d5fe932093d016c8fd18dd03d699",
  "table": "sys_security_acl",
  "fields": {
    "description": "Allow delete for records in u_ai_skill, for users with role u_ai_in_a_box_admin.",
    "name": "u_ai_skill",
    "operation": "delete",
  },
  "children": {
    "sys_security_acl_role": [
      { "sys_id": "d655d5fe932093d016c8fd18dd03d6a0", "fields": { "sys_user_role": "6faac59f832202109d8eeec0deaad3c8" } },
    ],
  },
};

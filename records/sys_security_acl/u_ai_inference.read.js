export default {
  "sys_id": "45d826bf93b28210d2d070918bba1004",
  "table": "sys_security_acl",
  "fields": {
    "condition": "u_requested_byDYNAMIC90d1921e5f510100a9ad2572f2b477fe^EQ",
    "description": "Default access control on u_ai_inference",
    "local_or_existing": "Local",
    "name": "u_ai_inference",
    "operation": "read",
  },
  "children": {
    "sys_security_acl_role": [
      { "sys_id": "c9d826bf93b28210d2d070918bba1007", "fields": { "sys_user_role": "6faac59f832202109d8eeec0deaad3c8" } },
    ],
  },
};

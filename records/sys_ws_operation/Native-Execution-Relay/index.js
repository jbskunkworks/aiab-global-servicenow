export default {
  "sys_id": "89e6243a93e853d016c8fd18dd03d6aa",
  "table": "sys_ws_operation",
  "fields": {
    "consumes": "application/json,application/xml,text/xml",
    "http_method": "POST",
    "name": "Native Execution Relay",
    "operation_uri": "/api/8821/ai_in_a_box_partials/execution/relay",
    "produces": "application/json,application/xml,text/xml",
    "relative_path": "/execution/relay",
    "requires_acl_authorization": "true",
    "requires_snc_internal_role": "false",
    "short_description": "Native authenticated CSRF-checked DEV relay; default off.",
    "web_service_definition": "6f21415793368210d2d070918bba1002",
  },
  "code": {
    "operation_script": "./operation_script.js",
  },
};

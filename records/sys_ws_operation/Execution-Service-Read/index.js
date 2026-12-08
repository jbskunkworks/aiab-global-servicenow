export default {
  "sys_id": "1093ec7293e853d016c8fd18dd03d6b4",
  "table": "sys_ws_operation",
  "fields": {
    "consumes": "application/json,application/xml,text/xml",
    "http_method": "POST",
    "name": "Execution Service Read",
    "operation_uri": "/api/8821/ai_in_a_box_partials/execution/read",
    "produces": "application/json,application/xml,text/xml",
    "relative_path": "/execution/read",
    "requires_acl_authorization": "true",
    "requires_snc_internal_role": "false",
    "short_description": "Configured machine read; disabled by default; no impersonation or fallback.",
    "web_service_definition": "6f21415793368210d2d070918bba1002",
  },
  "code": {
    "operation_script": "./operation_script.js",
  },
};

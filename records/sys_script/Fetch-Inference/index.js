export default {
  "sys_id": "de44cf7793768210d2d070918bba10a5",
  "table": "sys_script",
  "fields": {
    "action_insert": "true",
    "advanced": "true",
    "collection": "u_ai_inference",
    "filter_condition": "u_state=new^EQ",
    "message": "<p>Queueing Fetch</p>",
    "name": "Fetch Inference",
    "when": "async_always",
  },
  "code": {
    "script": "./script.js",
  },
};

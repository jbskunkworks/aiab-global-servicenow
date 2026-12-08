export default {
  "sys_id": "1d0dd721c3561e10594e12f1b4013142",
  "table": "sys_properties",
  "fields": {
    "description": `To allow streaming to work without an account, a Scripted REST API was created.  That API, expects this secret sent back from the AI In A Box server.  The only way the AI In A Box server can know this is to be told it.  This can be anything, but it cannot be empty.`,
    "ignore_cache": "true",
    "is_private": "true",
    "name": "ai_in_a_box.feature.stream.auth",
    "type": "password2",
    "value": "{{dflt-gpaes}}QV6lXcsumMfwrQTII+hMrw==",
  },
};

var appdata = new GlideRecord('sys_metadata');
appdata.addQuery('sys_scope', '0439d1f593948210071230a97bba1016');
appdata.deleteMultiple();
//creates deleted application files.
var appdata2 = new GlideRecord('sys_metadata');
appdata2.addQuery('sys_scope', '0439d1f593948210071230a97bba1016');
appdata2.deleteMultiple();
//deletes deleted application files.
var app = new GlideRecord('sys_app');
if (app.get('0439d1f593948210071230a97bba1016')) {
    app.deleteRecord();
}
export default {
  "sys_id": "dc4c27ac837312107f36c5b5eeaad373",
  "table": "sys_script_fix",
  "fields": {
    "name": "Uninstall or Delete AI In A Box",
    "record_for_rollback": "false",
  },
  "script": appdata,
};

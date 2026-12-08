var a=new GlideRecord('sys_attachment'),r=new GlideRecord('u_ai_skill_resource'),v=new GlideRecord('u_ai_skill_version');function frozen(id){return id&&a.get(id)&&a.getValue('table_name')==='u_ai_skill_resource'&&r.get(a.getValue('table_sys_id'))&&v.get(r.getValue('u_version'))&&v.getValue('u_state')==='approved';}if(frozen(current.getValue('sys_attachment'))||(previous&&frozen(previous.getValue('sys_attachment')))){gs.addErrorMessage('Published skill attachment bytes are immutable');current.setAbortAction(true);}
export default {
  "sys_id": "704f993693a093d016c8fd18dd03d6fc",
  "table": "sys_script",
  "fields": {
    "action_delete": "true",
    "action_insert": "true",
    "action_update": "true",
    "advanced": "true",
    "collection": "sys_attachment_doc",
    "name": "AIAB immutable skill attachment chunks",
    "order": "10",
  },
  "script": a,
};

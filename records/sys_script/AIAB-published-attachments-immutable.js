function publishedAttachment(record){if(!record||record.getValue('table_name')!=='u_ai_skill_resource')return false;var r=new GlideRecord('u_ai_skill_resource'),v=new GlideRecord('u_ai_skill_version');return r.get(record.getValue('table_sys_id'))&&v.get(r.getValue('u_version'))&&v.getValue('u_state')==='approved';}if(publishedAttachment(current)||publishedAttachment(previous)){gs.addErrorMessage('Published skill attachments are immutable, including parent references');current.setAbortAction(true);}
export default {
  "sys_id": "d3875d36936093d016c8fd18dd03d619",
  "table": "sys_script",
  "fields": {
    "action_delete": "true",
    "action_insert": "true",
    "action_update": "true",
    "advanced": "true",
    "collection": "sys_attachment",
    "name": "AIAB published attachments immutable",
    "order": "10",
  },
  "script": publishedAttachment,
};

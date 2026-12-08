function approved(id){var v=new GlideRecord('u_ai_skill_version');return id&&v.get(id)&&v.getValue('u_state')==='approved';}if(approved(current.getValue('u_version'))||(previous&&approved(previous.getValue('u_version')))){gs.addErrorMessage('Published resources are immutable, including their parent reference');current.setAbortAction(true);}
export default {
  "sys_id": "ee871d36936093d016c8fd18dd03d642",
  "table": "sys_script",
  "fields": {
    "action_delete": "true",
    "action_insert": "true",
    "action_update": "true",
    "advanced": "true",
    "collection": "u_ai_skill_resource",
    "name": "AIAB published skill resources immutable",
    "order": "10",
  },
  "script": approved,
};

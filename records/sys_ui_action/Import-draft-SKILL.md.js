var admin=new SkillAdminAIAB();var version=admin.importDraft(current.getUniqueValue(),current.getValue('u_draft')||'',JSON.parse(current.getValue('u_import_manifest')||'[]'));gs.addInfoMessage('Draft imported: '+version+'; validate and publish from the version record');action.setRedirectURL('u_ai_skill_version.do?sys_id='+version);
export default {
  "sys_id": "69979d36936093d016c8fd18dd03d6cc",
  "table": "sys_ui_action",
  "fields": {
    "action_name": "aiab_import_skill",
    "condition": "gs.hasRole('u_ai_in_a_box_admin')",
    "form_action": "true",
    "form_button": "true",
    "form_context_menu": "true",
    "name": "Import draft SKILL.md",
    "table": "u_ai_skill",
    "ui16_compatible": "false",
  },
  "script": admin,
};

answer=true;var a=new GlideRecord('sys_attachment');if(a.get(current.getValue('sys_attachment'))&&/^(ZZ_YY)?u_ai_skill(_resource|_version)?$/.test(String(a.getValue('table_name')||'')))answer=gs.getSession().isLoggedIn()&&gs.getUserName()!=='guest'&&gs.hasRole('u_ai_in_a_box_admin');
export default {
  "sys_id": "3a03613e93a093d016c8fd18dd03d656",
  "table": "sys_security_acl",
  "fields": {
    "admin_overrides": "false",
    "advanced": "true",
    "decision_type": "deny",
    "description": "AIAB skill chunk storage confidentiality",
    "name": "sys_attachment_doc",
    "operation": "read",
  },
  "script": a,
};

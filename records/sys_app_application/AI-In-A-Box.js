export default {
  "sys_id": "c8ba0553836202109d8eeec0deaad34a",
  "table": "sys_app_application",
  "fields": {
    "category": "e0355b31ef303000a61d5a3615c0fb78",
    "name": "AI In A Box",
    "order": "100",
    "roles": "u_ai_in_a_box_admin",
    "title": "AI In A Box",
  },
  "children": {
    "sys_app_module": [
      {
        "sys_id": "8c2261e1c3f2d210594e12f1b4013117",
        "fields": {
          "link_type": "DIRECT",
          "mobile_title": "AI In A Box",
          "order": "100",
          "query": "/aiab?id=aiab_command_center",
          "require_confirmation": "false",
          "roles": "u_ai_in_a_box_admin",
          "title": "Command Center",
        },
      },
      {
        "sys_id": "79fcd77b8326c2109d8eeec0deaad3f9",
        "fields": {
          "link_type": "DIRECT",
          "mobile_title": "AI In A Box Settings",
          "order": "200",
          "query": `/system_properties_ui.do?sysparm_title=Properties&sysparm_category=AI%20In%20A%20Box&sysparm_domain_restore=false&sysparm_stack=no`,
          "require_confirmation": "false",
          "roles": "u_ai_in_a_box_admin",
          "title": "AI In A Box Settings",
        },
      },
      {
        "sys_id": "213c18b1c35fc210addfd075e40131b0",
        "fields": {
          "filter": "sys_created_onRELATIVEGT@minute@ago@10^EQ",
          "mobile_title": "Inferences",
          "name": "u_ai_inference",
          "order": "400",
          "require_confirmation": "false",
          "roles": "u_ai_in_a_box_admin",
          "title": "Inferences",
        },
      },
      { "sys_id": "5070d1aa8347fa504d4fccb6feaad38e", "fields": { "mobile_title": "Tools", "name": "u_ai_tool", "order": "500", "roles": "u_ai_in_a_box_admin", "title": "Tools" } },
      {
        "sys_id": "38979d36936093d016c8fd18dd03d63c",
        "fields": {
          "hint": "Admin-managed SKILL.md packages. Restricted and inactive by default.",
          "mobile_title": "Skills",
          "name": "u_ai_skill",
          "order": "510",
          "roles": "u_ai_in_a_box_admin",
          "title": "Skills",
        },
      },
    ],
  },
};

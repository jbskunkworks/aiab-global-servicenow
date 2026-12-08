const u_group = {
  "sys_id": "7a3651b2936093d016c8fd18dd03d602",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Group",
    "element": "u_group",
    "internal_type": "reference",
    "mandatory": "true",
    "max_length": "32",
    "reference": "sys_user_group",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "323651b2936093d016c8fd18dd03d616", "fields": { "label": "Group", "plural": "Groups" } },
    ],
  },
};

const u_skill = {
  "sys_id": "823611b2936093d016c8fd18dd03d620",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Skill",
    "element": "u_skill",
    "internal_type": "reference",
    "mandatory": "true",
    "max_length": "32",
    "reference": "u_ai_skill",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "823611b2936093d016c8fd18dd03d627", "fields": { "label": "Skill", "plural": "Skills" } },
    ],
  },
};

export default {
  "sys_id": "e5b59532936093d016c8fd18dd03d667",
  "table": "sys_db_object",
  "fields": {
    "create_access_controls": "true",
    "label": "AIAB Skill Group",
    "name": "u_ai_skill_group",
    "read_access": "false",
    "super_class": "6eef22338c1103100a22deb6dd2b4ea2",
    "user_role": "6faac59f832202109d8eeec0deaad3c8",
  },
  "children": {
    "sys_dictionary": [
      u_group,
      u_skill,
      {
        "sys_id": "e9b59532936093d016c8fd18dd03d6e3",
        "fields": {
          "attributes": "enforce_dot_walk_cross_scope_access=true,update_synch=true",
          "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
          "internal_type": "collection",
          "max_length": "40",
          "sizeclass": "1",
        },
      },
    ],
    "sys_documentation": [
      { "sys_id": "fdb59532936093d016c8fd18dd03d6ed", "fields": { "label": "AIAB Skill Group", "plural": "AIAB Skill Groups" } },
    ],
    "ua_table_licensing_config": [
      { "sys_id": "79b5d532936093d016c8fd18dd03d612" },
    ],
  },
};

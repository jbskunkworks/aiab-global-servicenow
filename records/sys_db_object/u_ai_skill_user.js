const u_skill = {
  "sys_id": "6436dd72936093d016c8fd18dd03d60c",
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
      { "sys_id": "6436dd72936093d016c8fd18dd03d613", "fields": { "label": "Skill", "plural": "Skills" } },
    ],
  },
};

const u_user = {
  "sys_id": "d9365d72936093d016c8fd18dd03d660",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "User",
    "element": "u_user",
    "internal_type": "reference",
    "mandatory": "true",
    "max_length": "32",
    "reference": "sys_user",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "9536dd72936093d016c8fd18dd03d697", "fields": { "label": "User", "plural": "Users" } },
    ],
  },
};

export default {
  "sys_id": "a4b55532936093d016c8fd18dd03d663",
  "table": "sys_db_object",
  "fields": {
    "create_access_controls": "true",
    "label": "AIAB Skill User",
    "name": "u_ai_skill_user",
    "read_access": "false",
    "super_class": "6eef22338c1103100a22deb6dd2b4ea2",
    "user_role": "6faac59f832202109d8eeec0deaad3c8",
  },
  "children": {
    "sys_dictionary": [
      {
        "sys_id": "60b55532936093d016c8fd18dd03d6ec",
        "fields": {
          "attributes": "enforce_dot_walk_cross_scope_access=true,update_synch=true",
          "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
          "internal_type": "collection",
          "max_length": "40",
          "sizeclass": "4",
        },
      },
      u_skill,
      u_user,
    ],
    "sys_documentation": [
      { "sys_id": "24b55532936093d016c8fd18dd03d6f6", "fields": { "label": "AIAB Skill User", "plural": "AIAB Skill Users" } },
    ],
    "ua_table_licensing_config": [
      { "sys_id": "70b59532936093d016c8fd18dd03d602" },
    ],
  },
};

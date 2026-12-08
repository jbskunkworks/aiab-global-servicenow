const u_import_manifest = {
  "sys_id": "066b517e936093d016c8fd18dd03d6c3",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Import Manifest",
    "default_value": "[]",
    "element": "u_import_manifest",
    "internal_type": "string",
    "max_length": "65536",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "d66b917e936093d016c8fd18dd03d620", "fields": { "label": "Import Manifest", "plural": "Import Manifests" } },
    ],
  },
};

const u_draft = {
  "sys_id": "24f51172936093d016c8fd18dd03d62a",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Draft",
    "element": "u_draft",
    "internal_type": "string",
    "max_length": "65536",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "2cf55172936093d016c8fd18dd03d642", "fields": { "label": "Draft", "plural": "Drafts" } },
    ],
  },
};

const u_description = {
  "sys_id": "56e5dd32936093d016c8fd18dd03d632",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Description",
    "element": "u_description",
    "internal_type": "string",
    "max_length": "1024",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "52e5dd32936093d016c8fd18dd03d652", "fields": { "label": "Description", "plural": "Descriptions" } },
    ],
  },
};

const u_name = {
  "sys_id": "6de51d32936093d016c8fd18dd03d6d9",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Name",
    "display": "true",
    "element": "u_name",
    "internal_type": "string",
    "mandatory": "true",
    "max_length": "64",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "e5e59d32936093d016c8fd18dd03d6a0", "fields": { "label": "Name", "plural": "Names" } },
    ],
  },
};

const u_audience = {
  "sys_id": "83d51d32936093d016c8fd18dd03d6e8",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "choice": "1",
    "column_label": "Audience",
    "default_value": "restricted",
    "element": "u_audience",
    "internal_type": "string",
    "mandatory": "true",
    "max_length": "40",
  },
  "children": {
    "sys_choice_set": [
      { "sys_id": "33d55d32936093d016c8fd18dd03d654" },
    ],
    "sys_documentation": [
      { "sys_id": "43d55d32936093d016c8fd18dd03d608", "fields": { "label": "Audience", "plural": "Audiences" } },
    ],
  },
};

const u_active = {
  "sys_id": "c7e51172936093d016c8fd18dd03d600",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Active",
    "default_value": "false",
    "element": "u_active",
    "internal_type": "boolean",
    "max_length": "40",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "0fe51172936093d016c8fd18dd03d613", "fields": { "label": "Active", "plural": "Active" } },
    ],
  },
};

const u_current_version = {
  "sys_id": "f7e51172936093d016c8fd18dd03d69d",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Current Version",
    "element": "u_current_version",
    "internal_type": "reference",
    "max_length": "32",
    "reference": "u_ai_skill_version",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "f7e51172936093d016c8fd18dd03d6a4", "fields": { "label": "Current Version", "plural": "Current Versions" } },
    ],
  },
};

export default {
  "sys_id": "ca551dbe932093d016c8fd18dd03d64c",
  "table": "sys_db_object",
  "fields": {
    "create_access_controls": "true",
    "label": "AIAB Skill",
    "name": "u_ai_skill",
    "read_access": "false",
    "super_class": "6eef22338c1103100a22deb6dd2b4ea2",
    "user_role": "6faac59f832202109d8eeec0deaad3c8",
  },
  "children": {
    "sys_dictionary": [
      u_import_manifest,
      u_draft,
      {
        "sys_id": "5255d5fe932093d016c8fd18dd03d6ab",
        "fields": {
          "attributes": "enforce_dot_walk_cross_scope_access=true,update_synch=true",
          "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
          "internal_type": "collection",
          "max_length": "40",
          "sizeclass": "6",
        },
      },
      u_description,
      u_name,
      u_audience,
      u_active,
      u_current_version,
    ],
    "sys_documentation": [
      { "sys_id": "ea55d5fe932093d016c8fd18dd03d6ca", "fields": { "label": "AIAB Skill", "plural": "AIAB Skills" } },
    ],
    "ua_table_licensing_config": [
      { "sys_id": "2e55d5fe932093d016c8fd18dd03d6de" },
    ],
  },
};

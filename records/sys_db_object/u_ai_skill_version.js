const u_state = {
  "sys_id": "0ff5d172936093d016c8fd18dd03d648",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "State",
    "default_value": "draft",
    "element": "u_state",
    "internal_type": "string",
    "mandatory": "true",
    "max_length": "40",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "8bf5d172936093d016c8fd18dd03d64f", "fields": { "label": "State", "plural": "States" } },
    ],
  },
};

const u_diagnostics = {
  "sys_id": "1e069572936093d016c8fd18dd03d661",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Diagnostics",
    "element": "u_diagnostics",
    "internal_type": "string",
    "max_length": "4000",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "5e069572936093d016c8fd18dd03d6a6", "fields": { "label": "Diagnostics", "plural": "Diagnostics" } },
    ],
  },
};

const u_skill = {
  "sys_id": "25f55172936093d016c8fd18dd03d6b9",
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
      { "sys_id": "e9f55172936093d016c8fd18dd03d6cc", "fields": { "label": "Skill", "plural": "Skills" } },
    ],
  },
};

const u_revision = {
  "sys_id": "5ef55172936093d016c8fd18dd03d69f",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Revision",
    "element": "u_revision",
    "internal_type": "integer",
    "mandatory": "true",
    "max_length": "40",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "d6f59172936093d016c8fd18dd03d69f", "fields": { "label": "Revision", "plural": "Revisions" } },
    ],
  },
};

const u_package_hash = {
  "sys_id": "620751b2936093d016c8fd18dd03d654",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Package Hash",
    "element": "u_package_hash",
    "internal_type": "string",
    "max_length": "64",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "ee0751b2936093d016c8fd18dd03d65a", "fields": { "label": "Package Hash", "plural": "Package Hashes" } },
    ],
  },
};

const u_hash = {
  "sys_id": "64061572936093d016c8fd18dd03d6c2",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Hash",
    "element": "u_hash",
    "internal_type": "string",
    "max_length": "64",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "e0061572936093d016c8fd18dd03d6c9", "fields": { "label": "Hash", "plural": "Hashes" } },
    ],
  },
};

const u_metadata = {
  "sys_id": "65065572936093d016c8fd18dd03d665",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Metadata",
    "element": "u_metadata",
    "internal_type": "string",
    "max_length": "65536",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "a9065572936093d016c8fd18dd03d678", "fields": { "label": "Metadata", "plural": "Metadatas" } },
    ],
  },
};

const u_raw = {
  "sys_id": "7bf51572936093d016c8fd18dd03d61e",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Raw",
    "element": "u_raw",
    "internal_type": "string",
    "max_length": "65536",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "f7f51572936093d016c8fd18dd03d625", "fields": { "label": "Raw", "plural": "Raws" } },
    ],
  },
};

const u_approved_by = {
  "sys_id": "8f06d572936093d016c8fd18dd03d637",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Approved By",
    "element": "u_approved_by",
    "internal_type": "reference",
    "max_length": "32",
    "reference": "sys_user",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "8f06d572936093d016c8fd18dd03d63e", "fields": { "label": "Approved By", "plural": "Approved Bys" } },
    ],
  },
};

const u_manifest = {
  "sys_id": "b907d5f2936093d016c8fd18dd03d6da",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Manifest",
    "element": "u_manifest",
    "internal_type": "string",
    "max_length": "65536",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "7d0719f2936093d016c8fd18dd03d606", "fields": { "label": "Manifest", "plural": "Manifests" } },
    ],
  },
};

const u_approved_on = {
  "sys_id": "f706d572936093d016c8fd18dd03d6b3",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Approved On",
    "element": "u_approved_on",
    "internal_type": "glide_date_time",
    "max_length": "40",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "bb06d572936093d016c8fd18dd03d6df", "fields": { "label": "Approved On", "plural": "Approved Ons" } },
    ],
  },
};

export default {
  "sys_id": "18a5ddfe932093d016c8fd18dd03d6fc",
  "table": "sys_db_object",
  "fields": {
    "create_access_controls": "true",
    "label": "AIAB Skill Version",
    "name": "u_ai_skill_version",
    "read_access": "false",
    "super_class": "6eef22338c1103100a22deb6dd2b4ea2",
    "user_role": "6faac59f832202109d8eeec0deaad3c8",
  },
  "children": {
    "sys_dictionary": [
      u_state,
      u_diagnostics,
      u_skill,
      u_revision,
      u_package_hash,
      u_hash,
      u_metadata,
      u_raw,
      u_approved_by,
      {
        "sys_id": "94a51132936093d016c8fd18dd03d66c",
        "fields": {
          "attributes": "enforce_dot_walk_cross_scope_access=true,update_synch=true",
          "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
          "internal_type": "collection",
          "max_length": "40",
          "sizeclass": "8",
        },
      },
      u_manifest,
      u_approved_on,
    ],
    "sys_documentation": [
      { "sys_id": "60a51132936093d016c8fd18dd03d683", "fields": { "label": "AIAB Skill Version", "plural": "AIAB Skill Versions" } },
    ],
    "ua_table_licensing_config": [
      { "sys_id": "eca51132936093d016c8fd18dd03d68e" },
    ],
  },
};

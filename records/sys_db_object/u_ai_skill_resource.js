const u_media_type = {
  "sys_id": "1026d972936093d016c8fd18dd03d665",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Media Type",
    "element": "u_media_type",
    "internal_type": "string",
    "max_length": "100",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "6026d972936093d016c8fd18dd03d6aa", "fields": { "label": "Media Type", "plural": "Media Types" } },
    ],
  },
};

const u_text = {
  "sys_id": "5c0a9d7a936093d016c8fd18dd03d6d1",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Text",
    "element": "u_text",
    "internal_type": "string",
    "max_length": "65536",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "d40a9d7a936093d016c8fd18dd03d6d9", "fields": { "label": "Text", "plural": "Texts" } },
    ],
  },
};

const u_attachment = {
  "sys_id": "c6165972936093d016c8fd18dd03d6cc",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Attachment",
    "element": "u_attachment",
    "internal_type": "reference",
    "max_length": "32",
    "reference": "sys_attachment",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "c6165972936093d016c8fd18dd03d6d3", "fields": { "label": "Attachment", "plural": "Attachments" } },
    ],
  },
};

const u_path = {
  "sys_id": "d5165972936093d016c8fd18dd03d60b",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Path",
    "element": "u_path",
    "internal_type": "string",
    "mandatory": "true",
    "max_length": "256",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "99165972936093d016c8fd18dd03d637", "fields": { "label": "Path", "plural": "Paths" } },
    ],
  },
};

const u_bytes = {
  "sys_id": "e3169972936093d016c8fd18dd03d6e5",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Bytes",
    "element": "u_bytes",
    "internal_type": "integer",
    "max_length": "40",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "6f16d972936093d016c8fd18dd03d61d", "fields": { "label": "Bytes", "plural": "Bytes" } },
    ],
  },
};

const u_version = {
  "sys_id": "e8161972936093d016c8fd18dd03d672",
  "fields": {
    "calculation": `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`,
    "column_label": "Version",
    "element": "u_version",
    "internal_type": "reference",
    "mandatory": "true",
    "max_length": "32",
    "reference": "u_ai_skill_version",
  },
  "children": {
    "sys_documentation": [
      { "sys_id": "e8161972936093d016c8fd18dd03d679", "fields": { "label": "Version", "plural": "Versions" } },
    ],
  },
};

const u_hash = {
  "sys_id": "f2169972936093d016c8fd18dd03d639",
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
      { "sys_id": "b6169972936093d016c8fd18dd03d665", "fields": { "label": "Hash", "plural": "Hashes" } },
    ],
  },
};

export default {
  "sys_id": "d1a55132936093d016c8fd18dd03d62e",
  "table": "sys_db_object",
  "fields": {
    "create_access_controls": "true",
    "label": "AIAB Skill Resource",
    "name": "u_ai_skill_resource",
    "read_access": "false",
    "super_class": "6eef22338c1103100a22deb6dd2b4ea2",
    "user_role": "6faac59f832202109d8eeec0deaad3c8",
  },
  "children": {
    "sys_dictionary": [
      u_media_type,
      u_text,
      {
        "sys_id": "65a55132936093d016c8fd18dd03d6c3",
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
      u_attachment,
      u_path,
      u_bytes,
      u_version,
      u_hash,
    ],
    "sys_documentation": [
      { "sys_id": "69a55132936093d016c8fd18dd03d6cd", "fields": { "label": "AIAB Skill Resource", "plural": "AIAB Skill Resources" } },
    ],
    "ua_table_licensing_config": [
      { "sys_id": "65a55132936093d016c8fd18dd03d6d9" },
    ],
  },
};

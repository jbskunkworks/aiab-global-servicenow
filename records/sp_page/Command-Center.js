const sp_column = {
  "sys_id": "d3b26ec4c33be21052e098bc05013162",
  "fields": {
    "order": "1",
    "size": "4",
  },
  "children": {
    "sp_instance": [
      { "sys_id": "a5c2aac4c33be21052e098bc05013134", "fields": { "sp_widget": "3c00e204c33be21052e098bc05013151" } },
    ],
  },
};

const sp_column_2 = {
  "sys_id": "53b26ec4c33be21052e098bc05013165",
  "fields": {
    "order": "2",
    "size": "4",
  },
  "children": {
    "sp_instance": [
      { "sys_id": "f4c26ec4c33be21052e098bc05013130", "fields": { "sp_widget": "1191ae04c33be21052e098bc0501315c" } },
    ],
  },
};

const sp_column_3 = {
  "sys_id": "17b26ec4c33be21052e098bc05013167",
  "fields": {
    "order": "3",
    "size": "4",
  },
  "children": {
    "sp_instance": [
      { "sys_id": "88c26208c33be21052e098bc0501317f", "fields": { "sp_widget": "c82f1e40c33be21052e098bc05013108" } },
    ],
  },
};

const sp_row = {
  "sys_id": "17b26ec4c33be21052e098bc0501315f",
  "fields": {
    "order": "1",
  },
  "children": {
    "sp_column": [sp_column, sp_column_2, sp_column_3],
  },
};

const Command_Center___Container_1 = {
  "sys_id": "e9b2a2c4c33be21052e098bc05013160",
  "fields": {
    "name": "Command Center - Container 1",
    "order": "1",
  },
  "children": {
    "sp_row": [sp_row],
  },
};

const sp_column_4 = {
  "sys_id": "05f4bf09c33fe21052e098bc05013116",
  "fields": {
    "order": "1",
    "size": "12",
  },
  "children": {
    "sp_instance": [
      {
        "sys_id": "314b3cba831332106873b7a6feaad356",
        "fields": {
          "placeholder_dimensions_script": `function evaluateConfig(options) { return {	"mobile": {		"height": "250px",		"width": "100%"	},	"desktop": {		"height": "250px",		"width": "100%"	},	"tablet": {		"height": "250px",		"width": "100%"	}}; }`,
          "sp_widget": "5edabc7a831332106873b7a6feaad327",
        },
      },
      {
        "sys_id": "d809e83183cd8f100313e160ceaad3a0",
        "fields": {
          "order": "2",
          "placeholder_dimensions_script": `function evaluateConfig(options) { return {	"mobile": {		"height": "250px",		"width": "100%"	},	"desktop": {		"height": "250px",		"width": "100%"	},	"tablet": {		"height": "250px",		"width": "100%"	}}; }`,
          "sp_widget": "3e72f39a83a2b2104d4fccb6feaad33d",
        },
      },
      { "sys_id": "e7c4bb09c33fe21052e098bc050131ef" },
    ],
  },
};

const sp_row_2 = {
  "sys_id": "41f4f7c5c33fe21052e098bc050131ba",
  "fields": {
    "order": "1",
  },
  "children": {
    "sp_column": [sp_column_4],
  },
};

const Command_Center___Container_2 = {
  "sys_id": "d3e47f09c33fe21052e098bc0501311f",
  "fields": {
    "name": "Command Center - Container 2",
    "order": "2",
  },
  "children": {
    "sp_row": [sp_row_2],
  },
};

export default {
  "sys_id": "4772eac4c33be21052e098bc05013106",
  "table": "sp_page",
  "fields": {
    "id": "aiab_command_center",
    "title": "Command Center",
  },
  "children": {
    "sp_container": [Command_Center___Container_1, Command_Center___Container_2],
  },
};

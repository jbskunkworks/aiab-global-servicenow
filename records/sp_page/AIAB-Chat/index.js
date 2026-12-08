const sp_column = {
  "sys_id": "9e08f3d683e2b2104d4fccb6feaad327",
  "fields": {
    "order": "100",
    "size": "12",
  },
  "children": {
    "sp_instance": [
      {
        "sys_id": "d708f3d683e2b2104d4fccb6feaad330",
        "fields": {
          "order": "100",
          "placeholder_dimensions_script": `function evaluateConfig(options) { return {	"mobile": {		"height": "250px",		"width": "100%"	},	"desktop": {		"height": "250px",		"width": "100%"	},	"tablet": {		"height": "250px",		"width": "100%"	}}; }`,
          "sp_widget": "3e72f39a83a2b2104d4fccb6feaad33d",
        },
      },
    ],
  },
};

const sp_row = {
  "sys_id": "e108b3d683e2b2104d4fccb6feaad397",
  "fields": {
    "order": "100",
  },
  "children": {
    "sp_column": [sp_column],
  },
};

const AIAB_Chat___Container_100 = {
  "sys_id": "c508b3d683e2b2104d4fccb6feaad31f",
  "fields": {
    "name": "AIAB Chat - Container 100",
    "order": "100",
  },
  "children": {
    "sp_row": [sp_row],
  },
};

export default {
  "sys_id": "c008b3d683e2b2104d4fccb6feaad317",
  "table": "sp_page",
  "fields": {
    "id": "aiab_chat",
    "public": "true",
    "title": "AIAB Chat",
  },
  "code": {
    "css": "./css.scss",
  },
  "children": {
    "sp_container": [AIAB_Chat___Container_100],
  },
};

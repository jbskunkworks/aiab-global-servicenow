export default {
  "sys_id": "a1a00001000000000000000000000001",
  "table": "u_ai_tool",
  "fields": {
    "u_description": `Get active or breached SLA records (task_sla) for a task by number or sys_id. Reports SLA definition, stage, percentage elapsed, breach status, and planned end time.`,
    "u_name": "get_sla_status",
    "u_parameters": `{
  "type": "object",
  "properties": {
    "task": {
      "type": "string",
      "description": "Task number (e.g. INC0010001) or sys_id"
    },
    "only_active": {
      "type": "boolean",
      "description": "When true, return only active/in-progress SLAs (default false)"
    }
  },
  "required": [
    "task"
  ]
}`,
  },
  "code": {
    "u_script": "./u_script.js",
  },
};

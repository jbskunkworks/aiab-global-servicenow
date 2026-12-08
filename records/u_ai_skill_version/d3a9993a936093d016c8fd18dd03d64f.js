export default {
  "sys_id": "d3a9993a936093d016c8fd18dd03d64f",
  "table": "u_ai_skill_version",
  "fields": {
    "u_raw": `---
name: incident-triage
description: Triage an incident using permitted instance context and clearly identify missing evidence.
license: CC0-1.0
---
# Incident Triage

Read the selected incident with read_incident. Use get_related_incidents, get_cmdb_context, and get_work_notes only when selected and available. Separate observed facts from hypotheses. Summarize impact, urgency, assignment context and the next safe investigation. Do not modify records or claim a fix. Never request credentials.

See references/checklist.md for the handoff checklist. Script execution is unsupported.
`,
    "u_revision": "1",
    "u_skill": "6f29d13a936093d016c8fd18dd03d6ff",
  },
};

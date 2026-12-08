export default {
  "sys_id": "6f29d13a936093d016c8fd18dd03d6ff",
  "table": "u_ai_skill",
  "fields": {
    "u_active": "true",
    "u_current_version": "cd1a91ba936093d016c8fd18dd03d621",
    "u_description": "Triage an incident using permitted instance context and clearly identify missing evidence.",
    "u_draft": `---
name: incident-triage
description: Triage an incident using permitted instance context and clearly identify missing evidence.
license: CC0-1.0
---
# Incident Triage

Read the selected incident with read_incident. Use get_related_incidents, get_cmdb_context, and get_work_notes only when selected and available. Separate observed facts from hypotheses. Summarize impact, urgency, assignment context and the next safe investigation. Do not modify records or claim a fix. Never request credentials.

See references/checklist.md for the handoff checklist. Script execution is unsupported.
`,
    "u_name": "incident-triage",
  },
};

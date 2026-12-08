export default {
  "sys_id": "cd1a91ba936093d016c8fd18dd03d621",
  "table": "u_ai_skill_version",
  "fields": {
    "u_approved_by": "6816f79cc0a8016401c5a33be04be441",
    "u_approved_on": "2026-11-18 01:31:42",
    "u_hash": "F9A50DA26753DF552905480D4BCE77ED4F59A8950C1E4477E79C33C11D4AE589",
    "u_manifest": `[{"path":"references/checklist.md","bytes":92,"hash":"6585DC59E21E02B407E79F57DF30E8D8E42D5C9D739C10A160791D06B9C61B13","mediaType":"text/markdown"},{"path":"SKILL.md","bytes":589,"hash":"F9A50DA26753DF552905480D4BCE77ED4F59A8950C1E4477E79C33C11D4AE589","mediaType":"text/markdown"}]`,
    "u_metadata": `{"name":"incident-triage","description":"Triage an incident using permitted instance context and clearly identify missing evidence.","license":"CC0-1.0"}`,
    "u_package_hash": "2C2F4E3AF393A1F9EE6C8272129AE3390E2B582122681B5DD7377487F797D28E",
    "u_raw": `---
name: incident-triage
description: Triage an incident using permitted instance context and clearly identify missing evidence.
license: CC0-1.0
---
# Incident Triage

Read the selected incident with read_incident. Use get_related_incidents, get_cmdb_context, and get_work_notes only when selected and available. Separate observed facts from hypotheses. Summarize impact, urgency, assignment context and the next safe investigation. Do not modify records or claim a fix. Never request credentials.

See references/checklist.md for the handoff checklist. Script execution is unsupported.
`,
    "u_revision": "2",
    "u_skill": "6f29d13a936093d016c8fd18dd03d6ff",
    "u_state": "approved",
  },
};

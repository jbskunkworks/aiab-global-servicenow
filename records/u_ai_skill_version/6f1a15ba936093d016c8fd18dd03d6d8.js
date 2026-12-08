export default {
  "sys_id": "6f1a15ba936093d016c8fd18dd03d6d8",
  "table": "u_ai_skill_version",
  "fields": {
    "u_approved_by": "6816f79cc0a8016401c5a33be04be441",
    "u_approved_on": "2026-11-18 01:31:52",
    "u_hash": "A47F6A0F60632625986302C4DC871A4391A70F8C75EF2BA19B382B4D7D69694F",
    "u_manifest": `[{"path":"references/checklist.md","bytes":92,"hash":"6585DC59E21E02B407E79F57DF30E8D8E42D5C9D739C10A160791D06B9C61B13","mediaType":"text/markdown"},{"path":"SKILL.md","bytes":590,"hash":"A47F6A0F60632625986302C4DC871A4391A70F8C75EF2BA19B382B4D7D69694F","mediaType":"text/markdown"}]`,
    "u_metadata": `{"name":"incident-summary","description":"Produce a concise incident handoff grounded in readable record evidence.","license":"CC0-1.0"}`,
    "u_package_hash": "CCAB06ACA9D840FE3AD50341531525C1B3779256916F2585A7CE210DCE833E9B",
    "u_raw": `---
name: incident-summary
description: Produce a concise incident handoff grounded in readable record evidence.
license: CC0-1.0
---
# Incident Summary

Read the chosen incident with read_incident. If selected and available, get_work_notes may supply readable history. Produce a short handoff: symptom, impact, latest evidence, actions already recorded, open questions, and next owner. Cite incident numbers and never invent an owner, resolution or timeline. Do not write work notes or change state.

See references/checklist.md for the handoff checklist. Script execution is unsupported.
`,
    "u_revision": "1",
    "u_skill": "4e1ad1ba936093d016c8fd18dd03d67b",
    "u_state": "approved",
  },
};

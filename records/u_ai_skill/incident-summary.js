export default {
  "sys_id": "4e1ad1ba936093d016c8fd18dd03d67b",
  "table": "u_ai_skill",
  "fields": {
    "u_active": "true",
    "u_current_version": "6f1a15ba936093d016c8fd18dd03d6d8",
    "u_description": "Produce a concise incident handoff grounded in readable record evidence.",
    "u_draft": `---
name: incident-summary
description: Produce a concise incident handoff grounded in readable record evidence.
license: CC0-1.0
---
# Incident Summary

Read the chosen incident with read_incident. If selected and available, get_work_notes may supply readable history. Produce a short handoff: symptom, impact, latest evidence, actions already recorded, open questions, and next owner. Cite incident numbers and never invent an owner, resolution or timeline. Do not write work notes or change state.

See references/checklist.md for the handoff checklist. Script execution is unsupported.
`,
    "u_name": "incident-summary",
  },
};

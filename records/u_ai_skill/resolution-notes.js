export default {
  "sys_id": "a1a00002000000000000000000000002",
  "table": "u_ai_skill",
  "fields": {
    "u_active": "true",
    "u_description": "Draft clean, structured resolution notes grounded in incident work notes and evidence (read-only; ready to paste).",
    "u_draft": `---
name: resolution-notes
description: Draft clean, structured resolution notes grounded in incident work notes and evidence (read-only; ready to paste).
license: CC0-1.0
---
# Resolution Notes

Read the target incident with summarize_incident and its activity stream with get_work_notes. Draft a concise, paste-ready resolution note with:
- **Root Cause**: grounded in recorded evidence (or explicitly state "Not yet confirmed")
- **Resolution Applied**: concrete steps taken
- **Verification**: how recovery was confirmed
- **Follow-Up / Prevention**: any open problem or change items

Never invent actions not in the record and never write directly to the incident.
`,
    "u_name": "resolution-notes",
  },
};

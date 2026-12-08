export default {
  "sys_id": "a1a00002000000000000000000000001",
  "table": "u_ai_skill",
  "fields": {
    "u_active": "true",
    "u_description": "Compile an executive major-incident brief combining impact, related incidents, CMDB context, recent changes, and SLA risk.",
    "u_draft": `---
name: major-incident-brief
description: Compile an executive major-incident brief combining impact, related incidents, CMDB context, recent changes, and SLA risk.
license: CC0-1.0
---
# Major Incident Brief

1. Read the primary incident with summarize_incident and recent activity with get_work_notes.
2. Check blast radius with get_related_incidents and get_cmdb_context.
3. Check for potential change-caused regressions with get_recent_changes and SLA exposure with get_sla_status.
4. Produce a concise executive brief with: **Impact & Scope**, **Suspected Cause / Recent Changes**, **SLA Risk**, **Actions Taken**, and **Immediate Next Steps**. Cite record numbers and never fabricate facts or mutate records.
`,
    "u_name": "major-incident-brief",
  },
};

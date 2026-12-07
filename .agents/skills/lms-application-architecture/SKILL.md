---
name: lms-application-architecture
description: Plan or review full-application LMS web architecture across features, routing, session, data, and deployment boundaries.
---

# Application architecture

Start with the [component plan](../../../PLAN.md), [workflow](../../../docs/WORKFLOW.md), [API contract](../../../docs/API.md), and [stack](../../../docs/TECH_STACK.md). Trace a student and administrator flow from route and session through the feature, API client, and server response. Identify who owns each state and where dependencies flow before proposing structural changes.

Keep routing and session setup at the app boundary, feature orchestration in student or admin features, shared UI in the existing shared component area, and API bindings in the API layer. Shared UI should accept data and callbacks without importing features. Keep private query state scoped to identity and relevant resources, including invalidation after accepted mutations and cleanup at account changes.

Use relative `/api/v1` requests, a Vite development proxy, and same-origin HTTPS in production. The Linux backend owns access, generation, scoring, receipts, and unlocking. Use types generated from the pinned backend schema when available and identify simulated fixture checks explicitly.

Prefer one end-to-end slice that exercises the architecture before broad restructuring. Verify the normal entry route, relevant role boundaries, refresh and reconnect, and the workflow’s recovery path.

## Detailed guidance

Read [the playbook](references/application-design.md) for dependency boundaries, state ownership, and assessment and publishing walkthroughs.

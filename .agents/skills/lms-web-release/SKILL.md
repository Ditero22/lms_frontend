---
name: lms-web-release
description: Verify LMS browser release candidates on the Mac and Linux deployment, including session isolation, safe content rendering, assessment recovery, and static build rollback.
---

# LMS web release

Start with the local [security plan](../../../docs/SECURITY.md) and [API contract](../../../docs/API.md). Identify the intended backend schema revision and whether each check uses fixtures or the integrated site.

- Build from a clean checkout using its lockfile. Verify same-origin API routing, deep-link refresh and a JSON error on an unknown API route in staging.
- Use two synthetic accounts in the same browser profile. Check sign-out across tabs, private query eviction, direct admin links, CSRF validation, and escaped lesson text. Inspect network responses for unreleased keys and confirm that protected files stay outside public caches.
- Drop a save acknowledgment and a final submission acknowledgment. Restore the attempt in another tab and confirm one server receipt. Verify the client handles a stale revision before the next submit.
- Test keyboard-only exam submission, readable classroom timer warnings and locked module recovery. Record browser, build and schema revisions. Switch to the previous compatible static build in staging and re-open a protected deep link.

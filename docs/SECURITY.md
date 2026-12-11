# Web security and release checks

FastAPI owns identity, private course access, authoritative grades and module gates. Published edition files contain answer keys and must ship with the backend outside the public web build. The browser receives permitted metadata, lesson pages and question options. Uploaded and generated text renders as text.

Use separate synthetic learners for access checks. Verify that protected links, account switching and sign-out cannot reveal another learner’s notes, attempts or certificate. Check CSRF on browser mutations, deep-link access to locked modules, repeat enrollment, assessment retry rules and cache cleanup. Rehearse the web build against the matching API revision.

See the [platform security guide](../../SECURITY.md) for implemented controls and outstanding public-launch work.

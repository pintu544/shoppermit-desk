# ShopPermit Desk — SPEC
Event: Cognizant Open Agentic Web Challenge (Devpost), $10,000 cash (5k/3k/2k), submit by 11 Jan 2027 08:00 PT = 21:30 IST. Solo, India eligible, free, online.
## Problem
First-time small shop owners in Maharashtra face scattered registrations (Shops Act, Udyam, GST, FSSAI, trade licence, fire NOC…) with no single sequence/checklist. Portals (Udyam, MCA21, GST) are form-first, jargon-heavy.
## Product
Open agentic website: public agent-manifest.json + shoppermit_desk.network.json (Neuro SAN data model) + browser runtime (reference runtime copied unchanged, Apache-2.0) + interface + BYOK (Otari default router). Manual UI works without any key.
Agents: front `permit_guide` delegates to `document_checker` specialist. Site actions (shared by UI + agents): get_desk_state, search_permits, build_checklist, estimate_plan, save_plan (write, reversible, page-local).
## Honesty
Dataset is a SYNTHETIC demo dataset, labelled on page and in every tool result. Fees/timelines are illustrative ranges, not legal advice, no filing/payment. No fake AI: assistant needs visitor's own key (BYOK); manual planner is deterministic.
## Acceptance
- Manifest/network/links public, CORS headers on Vercel for public artifacts.
- build_network.mjs --check passes; node tests pass; conformance check_site.mjs run (files + page scripted).
- Mobile+desktop usable, keyboard accessible, data-agent-check marks for conformance chat discovery.

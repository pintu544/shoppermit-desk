# ShopPermit Desk

**Live demo:** https://shoppermit-desk.vercel.app

An open agentic website for first-time small shop owners in Maharashtra: which registrations a new shop likely needs, in what order, with which documents — as a manual planner that works with no key, plus a browser-run agent network other agent sites can call.

Built for the Cognizant Open Agentic Web Challenge. It publishes `agent-manifest.json`, `shoppermit_desk.network.json` (Neuro SAN data model, generated from `shoppermit_desk.hocon`), and `links.json`, and runs the reference browser runtime in `runtime/` (Apache-2.0, copied unchanged). The assistant uses the visitor's own LLM key (BYOK, Otari default router); no key is stored by this site.

**Honesty:** the permit dataset is a synthetic demo dataset. Fees and timelines are illustrative ranges, not legal advice. Nothing is filed or paid here; verify on official portals.

## Run locally
```shell
node --test "tests/*.test.mjs"
python3 -m http.server 8080   # or any static server; modules need http(s), not file://
```
## For other agents
Network URL: `<site>/shoppermit_desk` — fetch `<site>/agent-manifest.json`, then the network definition it names. Shared reads: `get_desk_state`, `search_permits`, `build_checklist`, `estimate_plan` (public demo catalog only).

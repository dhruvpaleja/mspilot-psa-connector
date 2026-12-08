# Governed PSA connector (a working sample for MSPilot)

**Not MSPilot's code or site.** Dhruv Paleja built this as a sample for MSPilot's Forward Deployed Engineer role. Live page: https://dhruvpaleja.github.io/mspilot-psa-connector/

An MCP server that lets AI agents search and update PSA service tickets without ever seeing client data:

- **Masked, then restored.** Client names, contacts, emails and phone numbers reach the model as numbered tokens (`[PERSON_1]`, `[CLIENT_2]`). Each value gets its own token, and that token stays the same for the whole conversation. When the agent writes a note with `[PERSON_1]`, the connector saves the real name to the ticket. The model never sees it.
- **Withheld.** Card numbers (Luhn-checked), SSNs, Canadian SINs and API keys are replaced with `[CARD withheld]`. They are never stored, so they can never be restored.
- **Per-tenant policy.** Each client sets mask, withhold or allow per data type, and picks which tools are enabled. A tenant can't read another tenant's tickets.
- **Audit log.** Every tool call writes one JSON line: tenant, agent, tool, record ids, and counts per data type.

```
connector/
  guard.js    detection, masking, restore (pure JS: the demo page runs the same file)
  core.js     tenant scope, policy, tools, audit
  psa.js      sample PSA + ConnectWise Manage REST adapter
  server.js   MCP server over stdio (official TypeScript SDK)
  test/       node --test, including a full MCP client <-> server run
```

```bash
cd connector && npm install && npm test        # 6 tests
TENANT=harbor-dental node server.js            # stdio MCP server
```

Claude Desktop config:

```json
{ "mcpServers": { "harbor-dental-psa": { "command": "node", "args": ["connector/server.js"], "env": { "TENANT": "harbor-dental" } } } }
```

The ConnectWise adapter (`PSA=connectwise` plus `CW_*` env vars) follows ConnectWise's public REST docs. It has **not** been run against a live instance. All tickets, people and companies in `data/` are made up.

The page is built with Vite, React, Tailwind 4, framer-motion and lenis (`npm run build`). The screenshots of mspilot.io belong to MSPilot.

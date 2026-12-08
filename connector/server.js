#!/usr/bin/env node
// Governed PSA connector as an MCP server (stdio).
//   TENANT=harbor-dental node server.js
// Env: TENANT (required), AUDIT_LOG (default ./audit.jsonl), PSA=sample|connectwise (+ CW_* vars)

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { appendFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { z } from "zod";
import { SamplePSA, ConnectWisePSA } from "./psa.js";
import { createConnector } from "./core.js";

const here = dirname(fileURLToPath(import.meta.url));

export function buildServer({ tenant, psa, policies, auditFile }) {
  const server = new McpServer({ name: "governed-psa-connector", version: "0.1.0" });
  const c = createConnector({
    tenant, psa, policies,
    audit: (line) => auditFile && appendFileSync(auditFile, JSON.stringify(line) + "\n"),
    agent: () => server.server.getClientVersion()?.name || "unknown-agent",
  });
  const reply = (r) => r.error
    ? { content: [{ type: "text", text: r.error }], isError: true }
    : { content: [{ type: "text", text: r.text }] };

  if (c.tools.includes("search_tickets")) server.registerTool("search_tickets", {
    title: "Search tickets",
    description: "Search this client's service tickets. Names, emails and phone numbers come back as tokens like [PERSON_1]; use the tokens as-is.",
    inputSchema: { query: z.string().optional(), status: z.string().optional() },
    annotations: { readOnlyHint: true },
  }, async (a) => reply(await c.search_tickets(a)));

  if (c.tools.includes("get_ticket")) server.registerTool("get_ticket", {
    title: "Get ticket",
    description: "Read one ticket with its notes. Client data is masked as tokens; card numbers, tax IDs and secrets are withheld.",
    inputSchema: { id: z.number().int() },
    annotations: { readOnlyHint: true },
  }, async (a) => reply(await c.get_ticket(a)));

  if (c.tools.includes("add_ticket_note")) server.registerTool("add_ticket_note", {
    title: "Add ticket note",
    description: "Add an internal note to a ticket. Write tokens like [PERSON_1] where a name belongs; the connector fills in the real value before saving.",
    inputSchema: { id: z.number().int(), text: z.string().min(1) },
  }, async (a) => {
    const r = await c.add_ticket_note(a);
    return r.error ? reply(r) : { content: [{ type: "text", text: r.text }] }; // never echo restored values to the model
  });

  return { server, connector: c };
}

async function main() {
  const tenant = process.env.TENANT;
  if (!tenant) { console.error("Set TENANT, e.g. TENANT=harbor-dental"); process.exit(1); }
  const policies = JSON.parse(readFileSync(join(here, "data/policies.json"), "utf8"));
  const psa = process.env.PSA === "connectwise"
    ? new ConnectWisePSA({
        site: process.env.CW_SITE, companyId: process.env.CW_COMPANY, publicKey: process.env.CW_PUBLIC,
        privateKey: process.env.CW_PRIVATE, clientId: process.env.CW_CLIENT_ID,
        tenantCompanyIds: JSON.parse(process.env.CW_TENANTS || "{}"),
      })
    : new SamplePSA(join(here, "data/tickets.json"));
  const { server } = buildServer({ tenant, psa, policies, auditFile: process.env.AUDIT_LOG || join(here, "audit.jsonl") });
  await server.connect(new StdioServerTransport());
}

if (process.argv[1] && process.argv[1].endsWith("server.js")) main();

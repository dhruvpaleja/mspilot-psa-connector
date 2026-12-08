import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { mask, restore, Vault } from "../guard.js";
import { SamplePSA } from "../psa.js";
import { buildServer } from "../server.js";

const here = dirname(fileURLToPath(import.meta.url));
const policies = JSON.parse(readFileSync(join(here, "../data/policies.json"), "utf8"));
const freshPSA = () => new SamplePSA(join(here, "../data/tickets.json"));

test("two different clients get two different tokens, and both come back", () => {
  const vault = new Vault();
  const entities = [{ type: "CLIENT", value: "Harbor Family Dental" }, { type: "CLIENT", value: "Northline CPA" }];
  const m = mask("Move Harbor Family Dental's backup job off the Northline CPA server.", { entities, vault });
  assert.equal(m.text, "Move [CLIENT_1]'s backup job off the [CLIENT_2] server.");
  assert.equal(restore("Done for [CLIENT_1]; [CLIENT_2] untouched.", vault), "Done for Harbor Family Dental; Northline CPA untouched.");
});

test("the same person is the same token every time", () => {
  const vault = new Vault();
  const entities = [{ type: "PERSON", value: "Maria Okafor" }];
  const a = mask("Maria Okafor called.", { entities, vault }).text;
  const b = mask("Call maria okafor back.", { entities, vault }).text;
  assert.equal(a, "[PERSON_1] called.");
  assert.equal(b, "Call [PERSON_1] back.");
});

test("cards, SINs and secrets are withheld, never stored, never restored", () => {
  const vault = new Vault();
  const m = mask("Card 4111 1111 1111 1111, SIN 046 454 286, key sk-proj-4fJ9xQ2mZr7Lw8Tn3Vb6Yk1Hs", { vault });
  assert.match(m.text, /\[CARD withheld\]/);
  assert.match(m.text, /\[SIN withheld\]/);
  assert.match(m.text, /\[SECRET withheld\]/);
  assert.equal(vault.size, 0);
  assert.doesNotMatch(m.text, /4111|046 454|sk-proj/);
});

test("numbers that fail the card checksum are left alone", () => {
  const m = mask("Order 1234 5678 9012 3456 shipped");
  assert.equal(m.text, "Order 1234 5678 9012 3456 shipped");
});

test("MCP end to end: the model never sees raw client data, the ticket gets the real name", async () => {
  const psa = freshPSA();
  const audit = [];
  const { server } = buildServer({ tenant: "harbor-dental", psa, policies, auditFile: null });
  // capture audit lines through a wrapped connector call instead of a file
  const [ct, st] = InMemoryTransport.createLinkedPair();
  await server.connect(st);
  const client = new Client({ name: "test-agent", version: "1.0.0" });
  await client.connect(ct);

  const tools = (await client.listTools()).tools.map((t) => t.name).sort();
  assert.deepEqual(tools, ["add_ticket_note", "get_ticket", "search_tickets"]);

  const r = await client.callTool({ name: "get_ticket", arguments: { id: 48213 } });
  const seen = r.content[0].text;
  for (const raw of ["Maria Okafor", "Harbor Family Dental", "maria.okafor@", "555-0142", "Dev Raman"]) assert.ok(!seen.includes(raw), `leaked ${raw}`);
  assert.match(seen, /\[PERSON_1\]/);
  assert.match(seen, /10\.20\.4\.31/); // IPs allowed for this tenant

  const w = await client.callTool({ name: "add_ticket_note", arguments: { id: 48213, text: "Called [PERSON_1], licence renewed." } });
  assert.ok(!w.content[0].text.includes("Maria"));
  const k = await psa.getTicket("harbor-dental", 48213);
  assert.equal(k.notes.at(-1).text, "Called Maria Okafor, licence renewed.");
  await client.close();
});

test("tenant policy: the accounting firm can't write notes, and IPs are masked there", async () => {
  const { server } = buildServer({ tenant: "northline-cpa", psa: freshPSA(), policies, auditFile: null });
  const [ct, st] = InMemoryTransport.createLinkedPair();
  await server.connect(st);
  const client = new Client({ name: "test-agent", version: "1.0.0" });
  await client.connect(ct);
  const tools = (await client.listTools()).tools.map((t) => t.name);
  assert.ok(!tools.includes("add_ticket_note"));
  const r = await client.callTool({ name: "get_ticket", arguments: { id: 51007 } });
  const seen = r.content[0].text;
  assert.match(seen, /\[IP_1\]/);
  assert.match(seen, /\[SIN withheld\]/);
  assert.match(seen, /\[SECRET withheld\]/);
  const other = await client.callTool({ name: "get_ticket", arguments: { id: 48213 } }); // another tenant's ticket
  assert.equal(other.isError, true);
  await client.close();
});

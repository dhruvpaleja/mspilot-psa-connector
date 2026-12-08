// The governed part: tenant scoping, per-tenant policy, masking on the way to the model,
// restoring on the way back into the PSA, and one audit line per tool call.

import { mask, restore, summarize, Vault } from "./guard.js";

export const ticketText = (k) => [
  `Ticket #${k.id} · ${k.status} · ${k.priority}`,
  `Summary: ${k.summary}`,
  k.company && `Client: ${k.company.name}`,
  k.contact && `Contact: ${k.contact.name} <${k.contact.email}> ${k.contact.phone}`,
  `Description: ${k.initialDescription}`,
  ...(k.notes || []).map((n, i) => `Note ${i + 1} (${n.by}): ${n.text}`),
].filter(Boolean).join("\n");

export function createConnector({ tenant, psa, policies, audit = () => {}, agent = () => "unknown-agent" }) {
  const cfg = policies[tenant];
  if (!cfg) throw new Error(`No policy for tenant ${tenant}`);
  const vault = new Vault(); // one per connector session
  const entities = psa.entities(tenant);
  const allowed = new Set(cfg.tools);

  const log = (tool, extra) => audit({ ts: new Date().toISOString(), tenant, agent: agent(), tool, ...extra });
  const guard = (text) => mask(text, { entities, policy: cfg.policy, vault });
  const deny = (tool) => {
    log(tool, { outcome: "denied", reason: "tool not enabled for this tenant" });
    return { error: `${tool} is not enabled for this client.` };
  };

  return {
    vault,
    tools: [...allowed],
    async search_tickets({ query = "", status } = {}) {
      if (!allowed.has("search_tickets")) return deny("search_tickets");
      const list = await psa.listTickets(tenant, { query, status });
      const lines = list.map((k) => `#${k.id} [${k.status}/${k.priority}] ${k.summary}`).join("\n") || "No tickets found.";
      const g = guard(lines);
      log("search_tickets", { outcome: "ok", records: list.map((k) => k.id), ...summarize(g.findings) });
      return { text: g.text };
    },
    async get_ticket({ id }) {
      if (!allowed.has("get_ticket")) return deny("get_ticket");
      const k = await psa.getTicket(tenant, id);
      if (!k) { log("get_ticket", { outcome: "not_found", records: [id] }); return { error: `Ticket ${id} not found for this client.` }; }
      const g = guard(ticketText(k));
      log("get_ticket", { outcome: "ok", records: [id], ...summarize(g.findings) });
      return { text: g.text };
    },
    async add_ticket_note({ id, text }) {
      if (!allowed.has("add_ticket_note")) return deny("add_ticket_note");
      const real = restore(text, vault); // the model wrote [PERSON_1]; the ticket gets the real name
      const restored = (text.match(/\[[A-Z]+_\d+\]/g) || []).filter((t) => vault.byToken.has(t)).length;
      await psa.addNote(tenant, id, real);
      log("add_ticket_note", { outcome: "ok", records: [id], restored });
      return { text: `Note added to ticket #${id}.`, written: real };
    },
  };
}

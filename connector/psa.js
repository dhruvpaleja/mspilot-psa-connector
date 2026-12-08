// Two PSA sources behind one interface: a local sample (used by the demo and tests) and a
// ConnectWise Manage REST adapter. The adapter follows ConnectWise's public REST docs but
// has NOT been run against a live instance (no credentials), so treat it as a starting point.

import { readFileSync } from "node:fs";

export class SamplePSA {
  constructor(file) { this.data = JSON.parse(readFileSync(file, "utf8")); }
  tenant(t) {
    const x = this.data.tenants[t];
    if (!x) throw new Error(`Unknown tenant: ${t}`);
    return x;
  }
  // Everything the connector already knows about who's who, so names can be masked reliably.
  entities(t) {
    const x = this.tenant(t);
    return [
      { type: "CLIENT", value: x.company.name },
      ...x.contacts.map((c) => ({ type: "PERSON", value: c.name })),
      ...(x.extraNames || []).map((n) => ({ type: "PERSON", value: n })),
    ];
  }
  async listTickets(t, { query = "", status } = {}) {
    const q = query.toLowerCase();
    return this.tenant(t).tickets.filter((k) =>
      (!status || k.status === status) &&
      (!q || k.summary.toLowerCase().includes(q) || k.initialDescription.toLowerCase().includes(q)));
  }
  async getTicket(t, id) {
    const x = this.tenant(t);
    const k = x.tickets.find((k) => k.id === id);
    if (!k) return null;
    return { ...k, company: x.company, contact: x.contacts.find((c) => c.id === k.contactId) };
  }
  async addNote(t, id, text) {
    const k = this.tenant(t).tickets.find((k) => k.id === id);
    if (!k) throw new Error(`Ticket ${id} not found for ${t}`);
    k.notes.push({ by: "agent", text });
    return k.notes.length;
  }
}

export class ConnectWisePSA {
  // site e.g. "api-na.myconnectwise.net"; companyId, publicKey, privateKey, clientId from env.
  constructor({ site, companyId, publicKey, privateKey, clientId, tenantCompanyIds }) {
    this.base = `https://${site}/v4_6_release/apis/3.0`;
    this.headers = {
      Authorization: "Basic " + Buffer.from(`${companyId}+${publicKey}:${privateKey}`).toString("base64"),
      clientId, "Content-Type": "application/json", Accept: "application/json",
    };
    this.tenantCompanyIds = tenantCompanyIds; // { "harbor-dental": 301 } — scopes every call to one client company
  }
  async #get(path) {
    const r = await fetch(this.base + path, { headers: this.headers });
    if (!r.ok) throw new Error(`ConnectWise ${r.status} on ${path}`);
    return r.json();
  }
  entities() { return []; } // fill from /company/contacts for the tenant's company in a real deployment
  async listTickets(t, { query = "", status } = {}) {
    const cid = this.tenantCompanyIds[t];
    const cond = [`company/id=${cid}`, status && `status/name="${status}"`, query && `summary contains "${query.replace(/"/g, "")}"`].filter(Boolean).join(" and ");
    return this.#get(`/service/tickets?conditions=${encodeURIComponent(cond)}&pageSize=25`);
  }
  async getTicket(t, id) {
    const k = await this.#get(`/service/tickets/${id}`);
    if (k.company?.id !== this.tenantCompanyIds[t]) return null; // never cross tenants
    const notes = await this.#get(`/service/tickets/${id}/notes`);
    return { ...k, notes: notes.map((n) => ({ by: n.createdBy, text: n.text })) };
  }
  async addNote(t, id, text) {
    if (!(await this.getTicket(t, id))) throw new Error("Ticket not in this tenant");
    const r = await fetch(`${this.base}/service/tickets/${id}/notes`, {
      method: "POST", headers: this.headers, body: JSON.stringify({ text, internalAnalysisFlag: true }),
    });
    if (!r.ok) throw new Error(`ConnectWise ${r.status} adding note`);
    return (await r.json()).id;
  }
}

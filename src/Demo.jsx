import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import { Reveal } from "./motion.jsx";
import { findSpans, mask, restore, summarize, Vault, TYPES } from "../connector/guard.js";
import { ticketText } from "../connector/core.js";
import DATA from "../connector/data/tickets.json";
import POLICIES from "../connector/data/policies.json";
import { REPLIES } from "./data.js";

const ACTIONS = ["mask", "withhold", "allow"];
const LABEL = { CLIENT: "Client", PERSON: "People", EMAIL: "Emails", PHONE: "Phones", CARD: "Cards", SSN: "SSNs", SIN: "SINs", SECRET: "Keys", IP: "IPs" };
const TONE = { mask: "bg-sage/20 text-sage", withhold: "bg-terra/20 text-terra", allow: "bg-gold/15 text-gold" };

const entitiesFor = (t) => {
  const x = DATA.tenants[t];
  return [{ type: "CLIENT", value: x.company.name }, ...x.contacts.map((c) => ({ type: "PERSON", value: c.name })), ...(x.extraNames || []).map((n) => ({ type: "PERSON", value: n }))];
};
const fullTicket = (t, k) => {
  const x = DATA.tenants[t];
  return { ...k, company: x.company, contact: x.contacts.find((c) => c.id === k.contactId) };
};

function Raw({ text, entities, policy }) {
  const spans = findSpans(text, entities);
  const out = []; let at = 0;
  spans.forEach((s, i) => {
    out.push(<span key={"t" + i}>{text.slice(at, s.start)}</span>);
    out.push(<mark key={"m" + i} title={`${s.type}: ${policy[s.type]}`} className={`rounded-[3px] px-0.5 ${TONE[policy[s.type] || "mask"]}`}>{s.value}</mark>);
    at = s.end;
  });
  out.push(<span key="end">{text.slice(at)}</span>);
  return out;
}
function Tokens({ text }) {
  return text.split(/(\[[A-Z]+(?:_\d+| withheld)\])/g).map((p, k) => /^\[/.test(p)
    ? <span key={k} className={`rounded-[3px] px-0.5 ${/withheld/.test(p) ? TONE.withhold : TONE.mask}`}>{p}</span>
    : <span key={k}>{p}</span>);
}

function Pane({ label, note, children, accent }) {
  return (
    <div className="flex min-w-0 flex-col rounded-[12px] border border-line bg-bg2">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="eyebrow !text-[10.5px]">{label}</span>
        <span className={`mono text-[10.5px] ${accent}`}>{note}</span>
      </div>
      <div className="scroll-thin max-h-[340px] overflow-auto whitespace-pre-wrap break-words px-4 py-3.5 font-mono text-[13px] leading-[1.65] text-sand">{children}</div>
    </div>
  );
}

export default function Demo() {
  const [tenant, setTenant] = useState("harbor-dental");
  const [ticketId, setTicketId] = useState(48213);
  const [policy, setPolicy] = useState(POLICIES["harbor-dental"].policy);
  const [own, setOwn] = useState(null);

  const pickTenant = (t) => {
    setTenant(t); setPolicy(POLICIES[t].policy); setOwn(null);
    setTicketId(DATA.tenants[t].tickets[0].id);
  };
  const cycle = (type) => setPolicy((p) => ({ ...p, [type]: ACTIONS[(ACTIONS.indexOf(p[type]) + 1) % ACTIONS.length] }));

  const entities = useMemo(() => entitiesFor(tenant), [tenant]);
  const ticket = DATA.tenants[tenant].tickets.find((k) => k.id === ticketId);
  const raw = own ?? ticketText(fullTicket(tenant, ticket));

  const r = useMemo(() => {
    const vault = new Vault();
    const toModel = mask(raw, { entities, policy, vault });
    const reply = own == null ? mask(REPLIES[ticketId] || "", { entities, policy, vault }).text : "";
    const saved = restore(reply, vault);
    const s = summarize(toModel.findings);
    const audit = { ts: "2026-12-08T13:22:58Z", tenant, agent: "claude-desktop", tool: own == null ? "get_ticket" : "prompt", outcome: "ok", records: own == null ? [ticketId] : [], masked: s.masked, withheld: s.withheld, allowed: s.allowed, byType: s.byType };
    return { toModel: toModel.text, reply, saved, audit, vault };
  }, [raw, entities, policy, ticketId, tenant, own]);

  const tools = POLICIES[tenant].tools;

  return (
    <section id="demo" className="border-y border-line bg-bg2/60">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <p className="eyebrow mb-4">Try it · runs the connector's own code in your browser</p>
          <h2 className="kin max-w-[900px] text-[clamp(34px,5vw,68px)]">Pick a client. Pick a ticket. <span className="ser text-terra">Watch what the model gets.</span></h2>
        </Reveal>

        <div className="mt-10 flex flex-wrap items-center gap-2" role="tablist" aria-label="Client tenant">
          {Object.entries(POLICIES).filter(([k]) => !k.startsWith("_")).map(([k, v]) => (
            <button key={k} role="tab" aria-selected={tenant === k} onClick={() => pickTenant(k)}
              className={`rounded-[8px] border px-4 py-2.5 text-left text-[14px] transition-colors ${tenant === k ? "border-cream bg-cream text-bg" : "border-line text-stone hover:border-stone"}`}>
              <span className="block font-semibold">{DATA.tenants[k].company.name}</span>
              <span className={`block text-[12px] ${tenant === k ? "text-bg/70" : "text-mute"}`}>{v.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[300px_1fr] [&>*]:min-w-0">
          <div className="space-y-5">
            <div>
              <p className="eyebrow mb-2 !text-[10.5px]">Tickets</p>
              <div className="space-y-1.5">
                {DATA.tenants[tenant].tickets.map((k) => (
                  <button key={k.id} onClick={() => { setTicketId(k.id); setOwn(null); }} aria-pressed={own == null && k.id === ticketId}
                    className={`block w-full rounded-[8px] border px-3 py-2.5 text-left transition-colors ${own == null && k.id === ticketId ? "border-stone bg-card" : "border-line hover:bg-card"}`}>
                    <span className="mono block text-[11px] text-mute">#{k.id} · {k.priority}</span>
                    <span className="block text-[13.5px] leading-snug text-cream">{k.summary}</span>
                  </button>
                ))}
                <button onClick={() => setOwn(own ?? "Paste anything: e.g. Maria Okafor said the card 4111 1111 1111 1111 failed, call (416) 555-0142.")}
                  aria-pressed={own != null}
                  className={`block w-full rounded-[8px] border border-dashed px-3 py-2.5 text-left text-[13.5px] transition-colors ${own != null ? "border-stone bg-card text-cream" : "border-line text-stone hover:bg-card"}`}>
                  Write your own text →
                </button>
              </div>
            </div>
            <div>
              <p className="eyebrow mb-2 !text-[10.5px]">Policy for this client · tap to change</p>
              <div className="grid grid-cols-3 gap-1.5">
                {TYPES.map((t) => (
                  <button key={t} onClick={() => cycle(t)} className={`rounded-[6px] px-2 py-1.5 text-left transition-colors ${TONE[policy[t]]}`}>
                    <span className="block text-[12px] font-semibold">{LABEL[t]}</span>
                    <span className="mono block text-[10.5px] opacity-80">{policy[t]}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-mute">Tools enabled: <span className="mono text-stone">{tools.join(", ")}</span></p>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-2 [&>*]:min-w-0">
            <Pane label={own != null ? "Your text" : "In the PSA · what your tech sees"} note="raw" accent="text-terra">
              {own != null
                ? <textarea value={own} onChange={(e) => setOwn(e.target.value)} aria-label="Your text" rows={9}
                    className="w-full resize-y bg-transparent text-sand outline-none" />
                : <Raw text={raw} entities={entities} policy={policy} />}
            </Pane>
            <Pane label="What the model gets" note={`${r.vault.size} values in the vault`} accent="text-sage">
              <AnimatePresence mode="wait">
                <motion.div key={r.toModel} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: .25 }}><Tokens text={r.toModel} /></motion.div>
              </AnimatePresence>
            </Pane>
            {own == null && <>
              <Pane label="The agent writes back" note="add_ticket_note" accent="text-stone"><Tokens text={r.reply} /></Pane>
              <Pane label="Saved to the ticket" note="restored by the connector" accent="text-sage">{r.saved}</Pane>
            </>}
            <div className="xl:col-span-2">
              <Pane label="Audit log · one line per call" note="audit.jsonl" accent="text-mute">{JSON.stringify(r.audit)}</Pane>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

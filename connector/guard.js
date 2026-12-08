// Guard: finds client data in text, masks it with numbered tokens the model can reason about,
// and restores those tokens on the way back out. Pure JS (no Node APIs) so the same file
// runs inside the MCP server and inside the browser demo.

export const TYPES = ["CLIENT", "PERSON", "EMAIL", "PHONE", "CARD", "SSN", "SIN", "SECRET", "IP"];

const luhn = (digits) => {
  const d = digits.replace(/\D/g, "");
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = +d[d.length - 1 - i];
    if (i % 2) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
  }
  return d.length > 0 && sum % 10 === 0;
};

// Pattern detectors. Entity detectors (CLIENT, PERSON) come from the PSA record itself:
// the connector already knows which company and contacts a ticket belongs to.
export const PATTERNS = [
  { type: "SECRET", re: /\b(?:sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|xox[bpa]-[A-Za-z0-9-]{10,})\b/g },
  { type: "EMAIL", re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { type: "CARD", re: /\b\d(?:[ -]?\d){12,18}\b/g, check: (m) => luhn(m) },
  { type: "SSN", re: /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/g },
  { type: "SIN", re: /\b\d{3}[ -]\d{3}[ -]\d{3}\b/g, check: (m) => luhn(m) },
  { type: "PHONE", re: /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g },
  { type: "IP", re: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g },
];

export const DEFAULT_POLICY = {
  CLIENT: "mask", PERSON: "mask", EMAIL: "mask", PHONE: "mask",
  CARD: "withhold", SSN: "withhold", SIN: "withhold", SECRET: "withhold", IP: "allow",
};

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// A vault lives for one conversation. Same value -> same token, so the model can tell
// "the same person wrote twice" apart from "two different people".
export class Vault {
  constructor() { this.byValue = new Map(); this.byToken = new Map(); this.counts = {}; }
  tokenFor(type, value) {
    const key = type + "\u0000" + value.toLowerCase();
    if (this.byValue.has(key)) return this.byValue.get(key);
    this.counts[type] = (this.counts[type] || 0) + 1;
    const token = `[${type}_${this.counts[type]}]`;
    this.byValue.set(key, token);
    this.byToken.set(token, value);
    return token;
  }
  get size() { return this.byToken.size; }
  entries() { return [...this.byToken.entries()]; }
}

// Find every sensitive span. Entities first (longest first), then patterns; overlaps keep the earlier, longer match.
export function findSpans(text, entities = []) {
  const spans = [];
  const ents = [...entities].filter((e) => e.value && e.value.trim().length > 1).sort((a, b) => b.value.length - a.value.length);
  for (const e of ents) {
    const re = new RegExp(`(?<![\\w])${escapeRe(e.value)}(?![\\w])`, "gi");
    for (const m of text.matchAll(re)) spans.push({ type: e.type, start: m.index, end: m.index + m[0].length, value: m[0] });
  }
  for (const p of PATTERNS) {
    for (const m of text.matchAll(p.re)) {
      if (p.check && !p.check(m[0])) continue;
      spans.push({ type: p.type, start: m.index, end: m.index + m[0].length, value: m[0] });
    }
  }
  spans.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));
  const kept = [];
  let lastEnd = -1;
  for (const s of spans) { if (s.start >= lastEnd) { kept.push(s); lastEnd = s.end; } }
  return kept;
}

// Mask text under a policy. Returns the text the model may see, plus findings for the audit log.
export function mask(text, { entities = [], policy = DEFAULT_POLICY, vault = new Vault() } = {}) {
  const spans = findSpans(text, entities);
  const findings = [];
  let out = "";
  let at = 0;
  for (const s of spans) {
    const action = policy[s.type] || "mask";
    out += text.slice(at, s.start);
    if (action === "allow") out += s.value;
    else if (action === "withhold") out += `[${s.type} withheld]`;
    else out += vault.tokenFor(s.type, s.value);
    findings.push({ type: s.type, action, start: s.start, end: s.end });
    at = s.end;
  }
  out += text.slice(at);
  return { text: out, findings, vault };
}

// Put real values back. Withheld values were never stored, so they can't come back.
export function restore(text, vault) {
  return text.replace(/\[([A-Z]+)_(\d+)\]/g, (tok) => (vault.byToken.has(tok) ? vault.byToken.get(tok) : tok));
}

export function summarize(findings) {
  const out = { masked: 0, withheld: 0, allowed: 0, byType: {} };
  for (const f of findings) {
    if (f.action === "withhold") out.withheld++; else if (f.action === "allow") out.allowed++; else out.masked++;
    out.byType[f.type] = (out.byType[f.type] || 0) + 1;
  }
  return out;
}

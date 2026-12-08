export const MAIL = "mailto:chindhru@gmail.com?subject=MSPilot%20governed%20PSA%20connector";
export const REPO = "https://github.com/dhruvpaleja/mspilot-psa-connector";
export const SITE = "https://www.mspilot.io/";

// The hero's live element: real ticket lines being masked as they stream in.
export const STREAM = [
  ["Hi, this is Maria Okafor at Harbor Family Dental.", "Hi, this is [PERSON_1] at [CLIENT_1]."],
  ["Call me at (416) 555-0142 or Dev on (416) 555-0199.", "Call me at [PHONE_1] or Dev on [PHONE_2]."],
  ["Test charge on card 4111 1111 1111 1111 went through.", "Test charge on card [CARD withheld] went through."],
  ["Found a key in the shared drive: sk-proj-4fJ9xQ2mZr7Lw8Tn3Vb6Yk1Hs", "Found a key in the shared drive: [SECRET withheld]"],
  ["Client tax file, SIN 046 454 286, pasted into ChatGPT.", "Client tax file, SIN [SIN withheld], pasted into ChatGPT."],
];

// What the agent writes back for each sample ticket, in plain words. The demo masks it with the
// same vault, so you see the tokens the model would actually have written.
export const REPLIES = {
  48213: "Called Maria Okafor at Harbor Family Dental. The licence server was reachable, so I renewed the scheduling licence on FRONTDESK-02 and confirmed with Dev Raman. Closing once Maria Okafor confirms today's bookings load.",
  48227: "Changed the card terminal's receipt address from maria.okafor@harborfamilydental.com to the billing inbox. Asked Dev Raman to send Jordan Lee a copy of today's receipt.",
  51007: "Revoke the exposed key now and rotate anything the old bookkeeping script used. Personal AI accounts should be blocked for Northline CPA staff; Priya Shah can file the incident note. The tax ID was withheld from me, so it can't appear here.",
};

export const BUILD = [
  ["guard.js", "Finds client data, masks it with numbered tokens, restores them. No Node APIs, so this page runs the same file."],
  ["core.js", "Tenant scope, per-tenant policy, which tools each client gets, one audit line per call."],
  ["psa.js", "A sample PSA for the demo and tests, plus a ConnectWise REST adapter (written from their docs, not yet run against a live instance)."],
  ["server.js", "The MCP server: search_tickets, get_ticket, add_ticket_note over stdio, built on the official TypeScript SDK."],
  ["test/", "6 tests with node --test, including a full MCP client ↔ server run in memory."],
];

export const TESTS = `✔ two different clients get two different tokens, and both come back
✔ the same person is the same token every time
✔ cards, SINs and secrets are withheld, never stored, never restored
✔ numbers that fail the card checksum are left alone
✔ MCP end to end: the model never sees raw client data, the ticket gets the real name
✔ tenant policy: the accounting firm can't write notes, and IPs are masked there
ℹ tests 6  ℹ pass 6  ℹ fail 0`;

export const CONFIG = `{
  "mcpServers": {
    "harbor-dental-psa": {
      "command": "node",
      "args": ["connector/server.js"],
      "env": { "TENANT": "harbor-dental", "AUDIT_LOG": "audit.jsonl" }
    }
  }
}`;

export const ROLE = [
  ["Week 1", "Sit in your shared Slack and Teams channels, answer what I can, and write down every connector request your design partners make."],
  ["Week 2", "Ship the PSA connector against one partner's real ConnectWise, Autotask or HaloPSA, behind your workspace instead of my sample."],
  ["Week 3", "Turn the top three \"the agent isn't doing what we expected\" threads into fixes, with a test for each."],
  ["Week 4", "Write the setup guide a senior IT admin and a business owner can both follow, then start on the next connector."],
];

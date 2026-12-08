import { Reveal, Arrow } from "./motion.jsx";
import { MAIL, REPO, SITE, BUILD, TESTS, CONFIG, ROLE } from "./data.js";

export function Strip() {
  return (
    <div className="border-b border-line bg-bg2 px-5 py-2 text-center text-[12.5px] text-mute">
      Not MSPilot's site. A working sample by Dhruv Paleja for the Forward Deployed Engineer role. Sample data only, no real clients.
    </div>
  );
}

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-3.5 sm:px-8">
        <a href="#top" className="flex items-baseline gap-2 text-[15px] font-semibold tracking-[-0.02em]">
          Governed PSA connector <span className="ser hidden text-mute sm:inline">for MSPilot</span>
        </a>
        <nav className="flex items-center gap-1 text-[14px]">
          <a href="#gap" className="hidden rounded-[8px] px-3 py-2 text-stone hover:text-cream md:block">The gap</a>
          <a href="#demo" className="hidden rounded-[8px] px-3 py-2 text-stone hover:text-cream md:block">Demo</a>
          <a href="#build" className="hidden rounded-[8px] px-3 py-2 text-stone hover:text-cream md:block">Code</a>
          <a href={MAIL} className="btn ml-2 bg-cream !py-2 text-bg hover:bg-white">Talk to Dhruv</a>
        </nav>
      </div>
    </header>
  );
}

const SHOTS = [
  ["m1", "Your homepage film"], ["m2", "Your client sees"], ["m3", "Shadow AI blocking"],
  ["m4", "Outgoing request inspection"], ["m5", "Governed MCP connectors"], ["m6", "Connectors out of the box"],
];
export function Marquee() {
  const row = [...SHOTS, ...SHOTS];
  return (
    <section aria-label="Screens from mspilot.io" className="overflow-hidden border-y border-line py-8">
      <div className="marq flex w-max items-center gap-5 pr-5">
        {row.map(([f, l], k) => (
          <figure key={k} aria-hidden={k >= SHOTS.length} className="shrink-0">
            <img src={`./img/${f}.jpg`} alt={k < SHOTS.length ? `${l}, from mspilot.io` : ""} loading="lazy" className="h-[190px] w-auto rounded-[10px] border border-line sm:h-[230px]" />
            <figcaption className="eyebrow mt-2 !text-[10px]">{l}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Gap() {
  return (
    <section id="gap" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
      <div className="grid gap-12 md:grid-cols-[1fr_1.1fr] md:items-center [&>*]:min-w-0">
        <Reveal>
          <p className="eyebrow mb-4">What I noticed on mspilot.io</p>
          <h2 className="kin text-[clamp(32px,4.4vw,60px)]">Eight connectors on the shelf. <span className="ser text-terra">The PSA isn't one of them.</span></h2>
          <p className="mt-6 text-[17px] leading-relaxed text-stone">
            Your governed connectors cover Drive, SharePoint, Slack, Salesforce, Notion, HubSpot, QuickBooks and Dropbox. ConnectWise, Autotask and HaloPSA show up lower down, for rollout and billing.
          </p>
          <p className="mt-4 text-[17px] leading-relaxed text-stone">
            The PSA is where an MSP's own agents will want to work first, and it's messy: end users paste patient names, card numbers and passwords straight into tickets. So I built that connector, the way your homepage describes the others.
          </p>
        </Reveal>
        <Reveal delay={.1} className="space-y-4">
          <img src="./img/m6.jpg" alt="The governed connectors grid on mspilot.io" className="w-full rounded-[12px] border border-line" />
          <img src="./img/m7.jpg" alt="The RMM and PSA strip on mspilot.io" className="w-full rounded-[12px] border border-line" />
        </Reveal>
      </div>

      <Reveal className="mt-20 grid gap-8 border-t border-line pt-12 md:grid-cols-[1fr_1.1fr] [&>*]:min-w-0">
        <div>
          <p className="eyebrow mb-4">One detail I'd want right</p>
          <h3 className="text-[clamp(24px,2.6vw,34px)] font-bold tracking-[-0.03em]">"Masked, then restored" needs numbered tokens.</h3>
          <p className="mt-4 text-[16.5px] leading-relaxed text-stone">
            The request-inspection card on your homepage masks values as <span className="mono text-sage">[CLIENT NAME]</span>. If one prompt mentions two clients, both become the same tag and there's no way to put the right name back. This connector gives each value its own token, keeps it stable for the whole conversation, and never stores what it withholds.
          </p>
        </div>
        <div className="grid items-start gap-3 sm:grid-cols-2 [&>*]:min-w-0">
          <div className="rounded-[12px] border border-line bg-bg2 p-4">
            <p className="eyebrow !text-[10px]">one tag for everyone</p>
            <p className="mono mt-3 text-[13px] leading-relaxed text-sand">Move <span className="text-terra">[CLIENT NAME]</span>'s backups off the <span className="text-terra">[CLIENT NAME]</span> server.</p>
            <p className="mt-3 text-[12.5px] text-mute">Which name goes where?</p>
          </div>
          <div className="rounded-[12px] border border-line bg-bg2 p-4">
            <p className="eyebrow !text-[10px]">a token per value</p>
            <p className="mono mt-3 text-[13px] leading-relaxed text-sand">Move <span className="text-sage">[CLIENT_1]</span>'s backups off the <span className="text-sage">[CLIENT_2]</span> server.</p>
            <p className="mt-3 text-[12.5px] text-mute">Restores exactly. Tested.</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function Build() {
  return (
    <section id="build" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
      <Reveal>
        <p className="eyebrow mb-4">How it's built</p>
        <h2 className="kin max-w-[900px] text-[clamp(34px,5vw,68px)]">Five files, six tests, <span className="ser text-terra">one config line to plug in.</span></h2>
      </Reveal>
      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.1fr] [&>*]:min-w-0">
        <ul className="divide-y divide-line border-y border-line">
          {BUILD.map(([f, t], k) => (
            <Reveal key={f} delay={k * .04} className="grid gap-1 py-4 sm:grid-cols-[120px_1fr]">
              <span className="mono text-[13.5px] text-gold">{f}</span>
              <span className="text-[15.5px] leading-relaxed text-stone">{t}</span>
            </Reveal>
          ))}
        </ul>
        <div className="space-y-4">
          <Reveal>
            <p className="eyebrow mb-2 !text-[10.5px]">npm test · real output</p>
            <pre className="scroll-thin overflow-x-auto rounded-[12px] border border-line bg-bg2 p-4 font-mono text-[12.5px] leading-[1.7] text-sage">{TESTS}</pre>
          </Reveal>
          <Reveal delay={.08}>
            <p className="eyebrow mb-2 !text-[10.5px]">Claude Desktop / any MCP client</p>
            <pre className="scroll-thin overflow-x-auto rounded-[12px] border border-line bg-bg2 p-4 font-mono text-[12.5px] leading-[1.7] text-sand">{CONFIG}</pre>
          </Reveal>
          <a href={REPO} target="_blank" rel="noreferrer" className="btn border border-line text-cream hover:border-stone">Read the code on GitHub <Arrow className="h-4 w-4" /></a>
        </div>
      </div>
    </section>
  );
}

export function Role() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <p className="eyebrow mb-4">If I joined as your Forward Deployed Engineer</p>
          <h2 className="kin max-w-[900px] text-[clamp(34px,5vw,68px)]">The first month, <span className="ser text-terra">in your customers' channels.</span></h2>
        </Reveal>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 [&>*]:min-w-0">
          {ROLE.map(([h, t], k) => (
            <Reveal key={h} delay={k * .06} className="border-t border-line pt-5">
              <p className="mono text-[12px] uppercase tracking-[0.14em] text-gold">{h}</p>
              <p className="mt-3 text-[15.5px] leading-relaxed text-stone">{t}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Final() {
  return (
    <section className="px-5 pb-10 sm:px-8">
      <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[18px] border border-line bg-card px-6 py-16 sm:px-14 sm:py-20">
        <div className="pointer-events-none absolute -bottom-40 -right-20 h-[420px] w-[420px] rounded-full bg-terra/15 blur-[110px]" />
        <Reveal className="relative">
          <h2 className="kin max-w-[880px] text-[clamp(36px,5.4vw,76px)]">Hand me the next connector.</h2>
          <p className="mt-5 max-w-[620px] text-[17px] leading-relaxed text-stone">
            I'm Dhruv, in Mumbai. I've been building for the web for five years, including the Jyotish app at Soul Yatri that 5,000 astrologers use. I build MCP servers and AI automations, and I can start right away, as your FDE or as a junior engineer.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={MAIL} className="btn bg-cream text-bg hover:bg-white">Email Dhruv <Arrow className="h-4 w-4" /></a>
            <a href={REPO} target="_blank" rel="noreferrer" className="btn border border-line text-cream hover:border-stone">The code</a>
          </div>
        </Reveal>
      </div>
      <p className="mx-auto mt-6 max-w-[1240px] text-[12px] leading-relaxed text-mute">
        Screens are from <a href={SITE} className="underline underline-offset-2">mspilot.io</a> and belong to MSPilot, shown to make the sample concrete. Tickets, people and companies in the demo are made up. The ConnectWise adapter follows their public REST docs but hasn't been run against a live instance.
      </p>
    </section>
  );
}

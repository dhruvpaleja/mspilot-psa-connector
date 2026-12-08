import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { easeOut, Arrow } from "./motion.jsx";
import { STREAM } from "./data.js";

function Stream() {
  const [i, setI] = useState(0);
  const [masked, setMasked] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setMasked(true); return; }
    const a = setTimeout(() => setMasked(true), 1300);
    const b = setTimeout(() => { setMasked(false); setI((n) => (n + 1) % STREAM.length); }, 3600);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [i]);
  const [raw, safe] = STREAM[i];
  const parts = (masked ? safe : raw).split(/(\[[A-Z]+(?:_\d+| withheld)\])/g);
  return (
    <div className="rounded-[14px] border border-line bg-bg2 p-5 shadow-[0_30px_80px_-40px_#000]" aria-live="polite">
      <div className="mb-4 flex items-center justify-between">
        <span className="eyebrow !text-[11px]">tickets → model</span>
        <span className={`mono text-[11px] uppercase tracking-[0.14em] transition-colors ${masked ? "text-sage" : "text-terra"}`}>{masked ? "masked" : "raw"}</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={i + String(masked)} initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: .35 }}
          className="mono min-h-[66px] text-[15px] leading-relaxed text-sand">
          {parts.map((p, k) => /^\[/.test(p)
            ? <span key={k} className={`rounded-[4px] px-1 ${/withheld/.test(p) ? "bg-terra/20 text-terra" : "bg-sage/20 text-sage"}`}>{p}</span>
            : <span key={k}>{p}</span>)}
          <span className="caret ml-0.5 inline-block h-[1em] w-[7px] translate-y-[2px] bg-stone" />
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const l1 = ["Your", "agents", "read", "the", "ticket."];
  return (
    <section ref={ref} className="relative overflow-hidden">
      <div className="grain pointer-events-none absolute inset-0" />
      <motion.div style={{ y: y2 }} className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-terra/10 blur-[120px]" />
      <div className="relative mx-auto grid max-w-[1240px] gap-12 px-5 pb-20 pt-16 sm:px-8 md:grid-cols-[1.25fr_1fr] md:items-center md:pb-28 md:pt-24 [&>*]:min-w-0">
        <div>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease: easeOut }} className="eyebrow mb-6">
            A working sample for the Forward Deployed Engineer role
          </motion.p>
          <h1 className="kin text-[clamp(44px,7.4vw,104px)] text-cream">
            {l1.map((w, k) => (
              <motion.span key={k} className="mr-[0.2em] inline-block" initial={{ opacity: 0, y: 28, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, delay: .1 + k * .07, ease: easeOut }}>{w}</motion.span>
            ))}
            <motion.span className="ser mt-2 block text-[0.78em] leading-[1.05] text-terra" initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.1, delay: .55, ease: easeOut }}>
              They never meet the client.
            </motion.span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .85, ease: easeOut }}
            className="mt-7 max-w-[560px] text-[17.5px] leading-relaxed text-stone">
            A governed MCP connector for the PSA, where an MSP's most sensitive client data piles up. Agents search and update tickets. Names, emails and phone numbers reach the model as tokens and come back real. Cards, tax IDs and keys never leave.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1, ease: easeOut }} className="mt-8 flex flex-wrap gap-3">
            <a href="#demo" className="btn bg-cream text-bg hover:bg-white">Try it on a ticket <Arrow className="h-4 w-4" /></a>
            <a href="#build" className="btn border border-line text-cream hover:border-stone">See the code and tests</a>
          </motion.div>
        </div>
        <motion.div style={{ y }}>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay: .4, ease: easeOut }}>
          <Stream />
          <img src="./img/m5.jpg" alt="MSPilot's governed connector diagram, from mspilot.io" className="mt-4 w-full rounded-[14px] border border-line opacity-90" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

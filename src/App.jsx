import { SmoothScroll } from "./motion.jsx";
import Hero from "./Hero.jsx";
import Demo from "./Demo.jsx";
import { Strip, Nav, Marquee, Gap, Build, Role, Final } from "./Sections.jsx";

export default function App() {
  return (
    <>
      <SmoothScroll />
      <Strip />
      <Nav />
      <main id="top">
        <Hero />
        <Marquee />
        <Gap />
        <Demo />
        <Build />
        <Role />
        <Final />
      </main>
    </>
  );
}

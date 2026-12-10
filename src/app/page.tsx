import Cta from "@/components/Cta";
import Features from "@/components/Features";
import Hero from "@/components/Hero";
import Nav from "@/components/Nav";
import Routing from "@/components/Routing";
import Stats from "@/components/Stats";

export default function Home() {
  return (
    <>
      <a
        href="#routing"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-canvas"
      >
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <Routing />
        <Features />
        <Stats />
        <Cta />
      </main>
    </>
  );
}

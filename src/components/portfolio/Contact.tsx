import { Mail, Phone, Download } from "lucide-react";
import { useReveal } from "@/components/portfolio/useReveal";
import { SectionLabel } from "@/components/portfolio/SectionLabel";

export function Contact() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section
      id="contact"
      data-planet="saturn"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="06" label="Contact" />
      <div
        data-reveal
        className="relative overflow-hidden rounded-[2rem] border border-gold/30 glass p-10 md:p-16"
      >
        <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 -bottom-40 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
        <p className="font-mono text-xs uppercase tracking-[0.4em] text-gold">Let's build</p>
        <h2 className="mt-4 font-display text-[clamp(2.4rem,7vw,6rem)] leading-[0.95]">
          Have an idea worth
          <br />
          <span className="italic text-gradient-gold">making real?</span>
        </h2>
        <p className="mt-6 max-w-xl text-muted-foreground">
          I'm open to AI/ML engineering roles, freelance LLM work, and collaborations on
          generative-AI products.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href="mailto:syedbashshar3@gmail.com"
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-medium uppercase tracking-[0.25em] text-noir hover:shadow-gold"
          >
            <Mail className="h-4 w-4" /> syedbashshar3@gmail.com
          </a>
          <a
            href="tel:+919030005842"
            className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-6 py-3 text-xs font-medium uppercase tracking-[0.25em] text-gold hover:bg-gold/10"
          >
            <Phone className="h-4 w-4" /> +91 90300 05842
          </a>
          <a
            href="/resume.pdf"
            download
            className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-6 py-3 text-xs font-medium uppercase tracking-[0.25em] text-gold hover:bg-gold/10"
          >
            <Download className="h-4 w-4" /> Resume
          </a>
        </div>
      </div>
    </section>
  );
}
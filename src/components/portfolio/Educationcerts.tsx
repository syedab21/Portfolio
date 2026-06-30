import { useReveal } from "@/components/portfolio/useReveal";
import { SectionLabel } from "@/components/portfolio/SectionLabel";

export interface CertItem {
  name: string;
  by: string;
}

export function EducationCerts({ certs }: { certs: CertItem[] }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section
      id="education"
      data-planet="jupiter"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="05" label="Education & Certifications" />
      <div className="grid gap-10 lg:grid-cols-2">
        <div data-reveal className="rounded-3xl border border-border glass p-8">
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-gold">Education</span>
          <h3 className="mt-4 font-display text-3xl leading-tight">
            B.E. in Computer Science Engineering
            <span className="block text-xl italic text-muted-foreground">
              Artificial Intelligence & Machine Learning
            </span>
          </h3>
          <div className="mt-6 flex items-baseline justify-between border-t border-border pt-4 font-mono text-sm">
            <span className="text-muted-foreground">Joginpally BR Engineering College</span>
            <span className="text-gold">Oct 2021 — Jun 2025</span>
          </div>
          <div className="mt-2 font-mono text-sm">
            <span className="text-muted-foreground">CGPA</span>{" "}
            <span className="text-gold">7.3 / 10</span>
          </div>
        </div>
        <div data-reveal className="rounded-3xl border border-border glass p-8">
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-gold">
            Certifications
          </span>
          <ul className="mt-4 space-y-3">
            {certs.map((c) => (
              <li
                key={c.name}
                className="flex items-baseline justify-between gap-4 border-b border-border/60 pb-3"
              >
                <span className="font-display text-lg">{c.name}</span>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  {c.by}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
import { useReveal } from "@/components/portfolio/useReveal";
import { SectionLabel } from "@/components/portfolio/SectionLabel";
import {
  Brain,
  Code2,
  Sparkles,
  Database,
  Briefcase,
  GraduationCap,
} from "lucide-react";

const expertise = [
  {
    icon: Brain,
    title: "Artificial Intelligence",
    description:
      "Building practical AI solutions with LLMs, RAG pipelines, prompt engineering and modern AI tooling.",
  },
  {
    icon: Code2,
    title: "Full-Stack Development",
    description:
      "Developing scalable React applications with TypeScript while integrating reliable backend services.",
  },
  {
    icon: Database,
    title: "Machine Learning",
    description:
      "Experience with data preprocessing, model development, evaluation and real-world ML applications.",
  },
];

const details = [
  { label: "Location", value: "India" },
  { label: "Current Role", value: "Junior Software Engineer" },
  { label: "Education", value: "B.E. Computer Science (AI & ML)" },
  { label: "Experience", value: "AI • React • Java" },
  { label: "Specialization", value: "LLMs • RAG • GenAI" },
];

export function About() {
  const ref = useReveal<HTMLDivElement>();

  return (
    <section
      id="about"
      data-planet="mercury"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="01" label="About" />

      <div className="grid gap-20 lg:grid-cols-[1.45fr_0.9fr]">
        {/* LEFT */}
        <div data-reveal>
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/5 px-4 py-2 text-xs uppercase tracking-[0.35em] text-gold">
            <Sparkles className="h-4 w-4" />
            Building Intelligent Experiences
          </div>

          <h2 className="mt-8 font-display text-[clamp(2.6rem,5vw,4.8rem)] leading-[1.05]">
            Engineering{" "}
            <span className="text-gradient-gold italic">
              AI-powered products
            </span>{" "}
            that transform ideas into practical experiences.
          </h2>

          <p className="mt-8 max-w-3xl text-lg leading-9 text-muted-foreground">
            I'm a Computer Science graduate specializing in Artificial
            Intelligence and Machine Learning with a passion for building
            intelligent software that solves meaningful problems. My work bridges
            modern AI with beautiful user experiences, combining engineering,
            design thinking, and product-focused development.
          </p>

          <p className="mt-6 max-w-3xl text-lg leading-9 text-muted-foreground">
            Professionally, I develop React and Java applications while exploring
            Large Language Models, Retrieval-Augmented Generation (RAG), AI
            automation, prompt engineering, and modern developer tooling. I enjoy
            transforming complex AI concepts into products that people genuinely
            enjoy using.
          </p>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {expertise.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  data-reveal
                  className="group rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:border-gold/40 hover:bg-white/[0.05]"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/10 text-gold">
                    <Icon className="h-6 w-6" />
                  </div>

                  <h3 className="mt-5 text-lg font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT */}
        <aside className="space-y-8">
          <div
            data-reveal
            className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 backdrop-blur-xl"
          >
            <div className="mb-8 flex items-center gap-3">
              <Briefcase className="h-5 w-5 text-gold" />
              <h3 className="font-display text-2xl">
                Quick Facts
              </h3>
            </div>

            <div className="space-y-5">
              {details.map((row) => (
                <div
                  key={row.label}
                  className="flex items-start justify-between gap-4 border-b border-white/10 pb-4"
                >
                  <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                    {row.label}
                  </span>

                  <span className="text-right font-medium text-gold">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            data-reveal
            className="rounded-3xl border border-gold/20 bg-gradient-to-br from-gold/10 via-transparent to-transparent p-8"
          >
            <div className="flex items-center gap-3">
              <Brain className="h-5 w-5 text-gold" />
              <h3 className="font-display text-2xl">
                Currently Exploring
              </h3>
            </div>

            <ul className="mt-6 space-y-4 text-muted-foreground">
              <li className="flex items-start gap-3">
                <Sparkles className="mt-1 h-4 w-4 text-gold" />
                AI Agents & Multi-Agent Systems
              </li>

              <li className="flex items-start gap-3">
                <Sparkles className="mt-1 h-4 w-4 text-gold" />
                Advanced RAG Architectures
              </li>

              <li className="flex items-start gap-3">
                <Sparkles className="mt-1 h-4 w-4 text-gold" />
                Three.js Interactive Experiences
              </li>

              <li className="flex items-start gap-3">
                <Sparkles className="mt-1 h-4 w-4 text-gold" />
                AI Product Design & Automation
              </li>
            </ul>
          </div>

          <div
            data-reveal
            className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 backdrop-blur-xl"
          >
            <div className="flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-gold" />
              <h3 className="font-display text-2xl">
                Philosophy
              </h3>
            </div>

            <p className="mt-6 leading-8 text-muted-foreground">
              Great software isn't just intelligent—it should feel effortless.
              My goal is to build products where thoughtful engineering, elegant
              interfaces, and artificial intelligence work together seamlessly.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
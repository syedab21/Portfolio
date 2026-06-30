import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { animate, stagger, createTimeline } from "animejs";
import { useReveal } from "@/components/portfolio/useReveal";
import { useActiveSection } from "@/components/portfolio/useActiveSection";
import { prefersReducedMotion } from "@/components/portfolio/useReducedMotion";

const Scene3D = lazy(() => import("@/components/portfolio/Scene3D"));

function shouldLoad3D(): boolean {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return false;
  if (nav.connection?.effectiveType && /2g/.test(nav.connection.effectiveType)) return false;
  if ((nav.deviceMemory ?? 8) < 4) return false;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (cores <= 4 && window.innerWidth < 768) return false;
  return true;
}

function FallbackOrb() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        className="h-[55vmin] w-[55vmin] rounded-full blur-[2px]"
        style={{
          background:
            "radial-gradient(circle at 35% 30%, #ffe9a8 0%, #c9a84c 35%, #6b4f1a 70%, transparent 78%)",
          boxShadow: "0 0 120px 10px rgba(201,168,76,0.35)",
        }}
      />
    </div>
  );
}
import {
  Github,
  Linkedin,
  Mail,
  Phone,
  ArrowUpRight,
  Download,
  Sparkles,
  Brain,
  Code2,
  Database,
  Cpu,
  Bot,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Syed Abdullah Bashshar — AI & ML Engineer" },
      {
        name: "description",
        content:
          "Portfolio of Syed Abdullah Bashshar — AI & ML engineer crafting LLM systems, RAG pipelines, and intelligent web experiences.",
      },
      { property: "og:title", content: "Syed Abdullah Bashshar — AI & ML Engineer" },
      {
        property: "og:description",
        content: "LLMs · RAG · Generative AI · Full-stack engineering.",
      },
    ],
  }),
  component: Portfolio,
});

/* ---------- DATA ---------- */

const NAV = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

const SKILLS = [
  {
    icon: Brain,
    name: "Generative AI · LLMs",
    level: 92,
    tags: ["LangChain", "RAG", "HuggingFace", "OpenAI"],
  },
  {
    icon: Cpu,
    name: "Machine Learning",
    level: 88,
    tags: ["Scikit-learn", "ARIMA", "NLP", "Naive Bayes"],
  },
  {
    icon: Code2,
    name: "Engineering",
    level: 90,
    tags: ["Python", "Java", "JavaScript", "React", "Django"],
  },
  { icon: Database, name: "Data & Vectors", level: 85, tags: ["Pinecone", "MySQL", "SQLite"] },
  {
    icon: Bot,
    name: "Prompt Engineering",
    level: 90,
    tags: ["DeepLearning.AI", "Chain-of-thought", "Few-shot"],
  },
  { icon: Sparkles, name: "Tooling", level: 86, tags: ["Git", "VS Code", "Jupyter", "Kaggle"] },
];

type Project = {
  title: string;
  blurb: string;
  stack: string[];
  href: string;
  year: string;
  featured?: boolean;
};

const PROJECTS: Project[] = [
  {
    title: "RAG System for Documents",
    blurb:
      "Retrieval-augmented generation over PDFs — chunked, embedded with HuggingFace, served from Pinecone for grounded, accurate answers.",
    stack: ["Python", "RAG", "LangChain", "HF Embeddings", "Pinecone"],
    href: "https://github.com/syedab21",
    year: "2025",
    featured: true,
  },
  {
    title: "Medical Chatbot (LLM)",
    blurb:
      "Conversational medical assistant built on LangChain and Pinecone, surfacing unstructured clinical knowledge through an LLM interface.",
    stack: ["Python", "LangChain", "Pinecone", "HuggingFace"],
    href: "https://github.com/syedab21",
    year: "2025",
  },
  {
    title: "AI Expense Tracker",
    blurb:
      "Personal finance assistant with NLP-driven transaction categorization and a 30-day ARIMA forecast for proactive budgeting.",
    stack: ["Django", "ARIMA", "Random Forest", "SQLite"],
    href: "https://github.com/syedab21",
    year: "2024",
  },
  {
    title: "Custom Website Chatbot",
    blurb:
      "Embeddable LLM guide that helps visitors navigate and query a website — OpenAI base model orchestrated through LangChain.",
    stack: ["Python", "OpenAI", "LangChain", "Pinecone"],
    href: "https://github.com/syedab21",
    year: "2024",
  },
  {
    title: "SMS Spam Detection",
    blurb:
      "Supervised classifier using Multinomial Naive Bayes over count-vectorized text to separate spam from ham messages.",
    stack: ["Python", "scikit-learn", "NumPy", "Matplotlib"],
    href: "https://github.com/syedab21",
    year: "2024",
  },
  {
    title: "Pharmacy College Website",
    blurb:
      "Responsive static site with SEO-friendly markup and Git-based content workflow — improved load time and mobile usability.",
    stack: ["HTML", "CSS", "JavaScript"],
    href: "https://github.com/syedab21",
    year: "2023",
  },
];

const EXPERIENCE = [
  {
    role: "Junior Software Engineer",
    org: "Ameen's Synergy",
    period: "Jul 2025 — Present",
    points: [
      "Build modular, accessible React components from design to production.",
      "Author unit and integration tests across UI states and user flows.",
      "Design Java backend test cases validating functionality and data accuracy.",
    ],
  },
  {
    role: "Machine Learning Trainee",
    org: "Internpe",
    period: "Sep 2024 — Oct 2024",
    points: [
      "Hands-on training in statistics, regression, deep learning, and evaluation.",
      "Built a diabetes prediction model targeting >90% accuracy with supervised learning.",
    ],
  },
  {
    role: "Python Intern",
    org: "Oasis Infobyte",
    period: "Jul 2024 — Aug 2024",
    points: [
      "Shipped small Python projects: BMI calculator, password generator, voice assistant.",
      "Strengthened fundamentals in Python libraries and idiomatic patterns.",
    ],
  },
];

const CERTS = [
  { name: "Artificial Intelligence & Machine Learning", by: "Remarkskill · IIT Hyderabad" },
  { name: "Google AI Essentials", by: "Google" },
  { name: "Prompt Engineering", by: "DeepLearning.AI" },
  { name: "JavaScript & ReactJS", by: "Devtown" },
  { name: "AI Tools", by: "be10x" },
];

/* ---------- UI ---------- */

function Loader({ onDone }: { onDone: () => void }) {
  const barRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReducedMotion()) {
      if (numRef.current) numRef.current.textContent = "100";
      if (barRef.current) barRef.current.style.transform = "scaleX(1)";
      const t = setTimeout(onDone, 150);
      return () => clearTimeout(t);
    }
    const obj = { v: 0 };
    const tl = createTimeline({
      defaults: { ease: "inOut(2)" },
      onComplete: () => {
        animate(rootRef.current!, {
          opacity: [1, 0],
          duration: 600,
          ease: "out(2)",
          onComplete: () => onDone(),
        });
      },
    });
    tl.add(obj, {
      v: 100,
      duration: 1600,
      onUpdate: () => {
        if (numRef.current) numRef.current.textContent = String(Math.round(obj.v)).padStart(3, "0");
        if (barRef.current) barRef.current.style.transform = `scaleX(${obj.v / 100})`;
      },
    });
    return () => {
      tl.pause();
    };
  }, [onDone]);
  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-noir"
    >
      <div className="font-mono text-xs tracking-[0.4em] text-muted-foreground">LOADING</div>
      <div className="mt-6 font-display text-7xl text-gradient-gold">
        <span ref={numRef}>000</span>
      </div>
      <div className="mt-8 h-px w-64 overflow-hidden bg-border">
        <div
          ref={barRef}
          className="h-full origin-left bg-gradient-to-r from-gold to-gold-soft"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <a href="#top" className="group flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 font-display text-gold transition-transform group-hover:rotate-12">
            S
          </span>
          <span className="hidden font-mono text-xs tracking-[0.3em] text-muted-foreground sm:block">
            BASHSHAR / AI · ML
          </span>
        </a>
        <nav className="hidden items-center gap-1 rounded-full glass px-2 py-1.5 md:flex">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className="rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-gold"
            >
              {n.label}
            </a>
          ))}
        </nav>
        <a
          href="/resume.pdf"
          download
          className="hidden items-center gap-2 rounded-full bg-gold px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-noir transition-all hover:shadow-gold md:inline-flex"
        >
          <Download className="h-3.5 w-3.5" /> Resume
        </a>
        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden rounded-full glass p-2"
          aria-label="menu"
        >
          <span className="block h-0.5 w-5 bg-gold" />
          <span className="mt-1 block h-0.5 w-5 bg-gold" />
        </button>
      </div>
      {open && (
        <div className="md:hidden mx-6 rounded-2xl glass p-4">
          <div className="flex flex-col gap-1">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm uppercase tracking-[0.2em] text-muted-foreground hover:bg-secondary hover:text-gold"
              >
                {n.label}
              </a>
            ))}
            <a
              href="/resume.pdf"
              download
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gold px-4 py-2 text-xs uppercase tracking-[0.2em] text-noir"
            >
              <Download className="h-3.5 w-3.5" /> Resume
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

function Hero() {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const hasAnimated = useRef(false); // guards against StrictMode's double-invoke

  useEffect(() => {
    if (!headlineRef.current) return;
    if (hasAnimated.current) return; // effect already ran once (StrictMode dev double-mount)
    hasAnimated.current = true;

    if (prefersReducedMotion()) {
      // Text is already visible by default — nothing to do.
      return;
    }

    // Everything below is progressive enhancement only. If anything in here
    // throws, or anime.js fails to import/run, the headline text rendered
    // by JSX below is still visible because we never hide it up front.
    try {
      const lines = Array.from(headlineRef.current.querySelectorAll<HTMLElement>("[data-line]"));
      const allChars: HTMLElement[] = [];

      lines.forEach((line) => {
        const text = line.textContent ?? "";
        line.innerHTML = text
          .split("")
          .map((c) =>
            c === " "
              ? "<span class='inline-block w-[0.28em]'>&nbsp;</span>"
              : `<span class="inline-block" data-c style="transform:translateY(110%);opacity:0">${c}</span>`,
          )
          .join("");
        allChars.push(...Array.from(line.querySelectorAll<HTMLElement>("[data-c]")));
      });

      if (allChars.length === 0) return;

      animate(allChars, {
        translateY: ["110%", "0%"],
        opacity: [0, 1],
        duration: 1100,
        delay: stagger(22, { start: 200 }),
        ease: "out(4)",
      });

      if (subRef.current) {
        animate(subRef.current.children, {
          opacity: [0, 1],
          translateY: [20, 0],
          duration: 900,
          delay: stagger(120, { start: 900 }),
          ease: "out(3)",
        });
      }
    } catch (err) {
      // Animation library failed for any reason — fall back to the plain,
      // already-visible text instead of leaving it permanently hidden.
      console.error("Hero animation failed, showing static text:", err);
      if (headlineRef.current) {
        headlineRef.current.querySelectorAll<HTMLElement>("[data-c]").forEach((el) => {
          el.style.opacity = "1";
          el.style.transform = "none";
        });
      }
    }
  }, []);

  return (
    <section ref={sectionRef} id="top" className="relative min-h-screen overflow-hidden">
      {/* Radial vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--noir)_85%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 pt-32 pb-20">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.4em] text-gold/80">
          <span className="h-px w-10 bg-gold/60" /> Portfolio · 2026
        </div>
        <h1
          ref={headlineRef}
          className="mt-6 font-display text-[clamp(2.8rem,9vw,8.5rem)] leading-[0.95] tracking-tight"
        >
          {/*
            IMPORTANT: text is rendered plainly here, fully visible, with no
            opacity-0 / clip-text-only-via-JS dependency. The useEffect above
            only *optionally* re-splits it into animated spans. If that
            effect never runs, throws, or anime.js fails silently, this text
            is still on screen exactly as written below — it can never be
            "blank by default" again.
          */}
          <div
            data-line
            className="overflow-hidden bg-gradient-to-b from-white/95 via-white/55 to-white/85 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)]"
            style={{
              WebkitTextStroke: "1px rgba(255,255,255,0.18)",
              filter: "drop-shadow(0 10px 30px rgba(255,255,255,0.08))",
            }}
          >
            Syed Abdullah
          </div>

          <div
            data-line
            className="overflow-hidden italic bg-gradient-to-b from-white/95 via-white/55 to-white/85 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)]"
            style={{
              WebkitTextStroke: "1px rgba(255,255,255,0.18)",
              filter: "drop-shadow(0 10px 30px rgba(255,255,255,0.08))",
            }}
          >
            Bashshar.
          </div>
        </h1>
        <div
          ref={subRef}
          className="mt-10 grid max-w-3xl gap-6 sm:grid-cols-[1fr_auto] sm:items-end"
        >
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            AI &amp; ML engineer building LLM systems, RAG pipelines and generative interfaces. I
            turn unstructured data into useful, grounded software.
          </p>
          <div className="flex items-center gap-3">
            <a
              href="#work"
              className="group inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-xs font-medium uppercase tracking-[0.25em] text-noir transition-all hover:shadow-gold"
            >
              View work
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-3 text-xs font-medium uppercase tracking-[0.25em] text-gold hover:bg-gold/10"
            >
              Contact
            </a>
          </div>
        </div>
      </div>

      {/* Marquee */}
      <div className="relative z-10 overflow-hidden border-y border-gold/15 bg-noir/60 py-4 backdrop-blur">
        <div className="flex animate-[marquee_30s_linear_infinite] gap-12 whitespace-nowrap font-mono text-xs uppercase tracking-[0.4em] text-muted-foreground">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-12">
              <span className="text-gold">●</span> LLMs
              <span>·</span> RAG
              <span>·</span> Prompt Engineering
              <span>·</span> LangChain
              <span>·</span> Pinecone
              <span>·</span> React
              <span>·</span> Django
              <span>·</span> Generative AI
            </div>
          ))}
        </div>
      </div>

      <style>{`@keyframes marquee {0%{transform:translateX(0)}100%{transform:translateX(-50%)}}`}</style>
    </section>
  );
}

function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <div className="mb-12 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.4em] text-gold">
      <span>{index}</span>
      <span className="h-px w-10 bg-gold/40" />
      <span className="text-muted-foreground">{label}</span>
    </div>
  );
}

function About() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section
      id="about"
      data-planet="mercury"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="01" label="About" />
      <div className="grid gap-16 lg:grid-cols-[1.4fr_1fr]">
        <div data-reveal>
          <h2 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.05]">
            A computer-science graduate with a bias for{" "}
            <span className="italic text-gradient-gold">shipping intelligent systems.</span>
          </h2>
          <p data-reveal className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            I specialise in AI and ML with a strong foundation in programming, data analysis, and
            real-world machine-learning applications. My work spans generative AI, LLM-based
            chatbots, retrieval-augmented generation and the web interfaces that bring them to life.
          </p>
          <p data-reveal className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Currently building reliable React + Java systems at Ameen's Synergy while continuing to
            push on LLM tooling and prompt engineering.
          </p>
        </div>
        <aside className="space-y-3">
          {[
            { k: "Based in", v: "India" },
            { k: "Role", v: "Junior Software Engineer" },
            { k: "Degree", v: "B.E. CSE — AI & ML" },
            { k: "CGPA", v: "7.3 / 10" },
            { k: "Focus", v: "LLMs · RAG · GenAI" },
          ].map((row) => (
            <div
              key={row.k}
              data-reveal
              className="flex items-baseline justify-between border-b border-border/60 pb-3 font-mono text-sm"
            >
              <span className="text-muted-foreground uppercase tracking-[0.2em] text-xs">
                {row.k}
              </span>
              <span className="text-gold">{row.v}</span>
            </div>
          ))}
        </aside>
      </div>
    </section>
  );
}

function Skills() {
  const ref = useReveal<HTMLDivElement>();
  const barsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = barsRef.current;
    if (!root) return;
    if (prefersReducedMotion()) {
      root.querySelectorAll<HTMLElement>("[data-bar]").forEach((b) => {
        b.style.width = `${Number(b.dataset.value ?? 0)}%`;
      });
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const bars = root.querySelectorAll<HTMLElement>("[data-bar]");
          bars.forEach((b) => {
            const target = Number(b.dataset.value ?? 0);
            animate(b, {
              width: [`0%`, `${target}%`],
              duration: 1400,
              delay: stagger(90),
              ease: "out(4)",
            });
          });
          io.disconnect();
        });
      },
      { threshold: 0.25 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);
  return (
    <section
      id="skills"
      data-planet="venus"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="02" label="Skills" />
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div data-reveal>
          <h2 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.05]">
            Tools, models &amp; <span className="italic text-gradient-gold">craft.</span>
          </h2>
          <p className="mt-6 max-w-md text-muted-foreground">
            A working stack built around Python, modern ML frameworks, and the web — used to ship
            things, not just prototype them.
          </p>
        </div>
        <div ref={barsRef} className="space-y-7">
          {SKILLS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.name} data-reveal className="group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/30 text-gold transition-colors group-hover:bg-gold group-hover:text-noir">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-display text-xl">{s.name}</span>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{s.level}</span>
                </div>
                <div className="mt-3 h-px w-full bg-border">
                  <div
                    data-bar
                    data-value={s.level}
                    style={{ width: "0%" }}
                    className="h-full bg-gradient-to-r from-gold to-gold-soft"
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {s.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ p, i }: { p: Project; i: number }) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current!;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    animate(el, {
      rotateY: px * 8,
      rotateX: -py * 8,
      duration: 400,
      ease: "out(3)",
    });
  };
  const onLeave = () => {
    animate(cardRef.current!, { rotateX: 0, rotateY: 0, duration: 600, ease: "out(4)" });
  };
  return (
    <a
      ref={cardRef}
      href={p.href}
      target="_blank"
      rel="noreferrer"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      data-reveal
      className={`group relative block overflow-hidden rounded-3xl border border-border glass p-8 transition-shadow hover:shadow-gold ${
        p.featured ? "lg:col-span-2 lg:row-span-2" : ""
      }`}
      style={{ transformStyle: "preserve-3d", perspective: "1200px" }}
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold/10 blur-3xl transition-opacity duration-700 opacity-0 group-hover:opacity-100" />
      <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
        <span>
          {String(i + 1).padStart(2, "0")} · {p.year}
        </span>
        {p.featured && <span className="text-gold">Featured</span>}
      </div>
      <h3
        className={`mt-6 font-display leading-[1.05] ${
          p.featured ? "text-4xl md:text-6xl" : "text-3xl"
        }`}
      >
        {p.title}
      </h3>
      <p className="mt-4 max-w-xl text-muted-foreground">{p.blurb}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {p.stack.map((s) => (
          <span
            key={s}
            className="rounded-full border border-gold/25 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-gold/90"
          >
            {s}
          </span>
        ))}
      </div>
      <div className="mt-8 inline-flex items-center gap-2 text-gold">
        <span className="font-mono text-xs uppercase tracking-[0.3em]">View on GitHub</span>
        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </a>
  );
}

function Work() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section
      id="work"
      data-planet="earth"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="03" label="Selected Work" />
      <div className="mb-12 flex items-end justify-between gap-4" data-reveal>
        <h2 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.05]">
          Things I've <span className="italic text-gradient-gold">built.</span>
        </h2>
        <a
          href="https://github.com/syedab21"
          target="_blank"
          rel="noreferrer"
          className="hidden items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-gold sm:inline-flex"
        >
          All repos <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
      <div className="grid auto-rows-[minmax(0,1fr)] gap-6 md:grid-cols-2 lg:grid-cols-3">
        {PROJECTS.map((p, i) => (
          <ProjectCard key={p.title} p={p} i={i} />
        ))}
      </div>
    </section>
  );
}

function Experience() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section
      id="experience"
      data-planet="mars"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="04" label="Experience" />
      <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
        <h2 data-reveal className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.05]">
          Where I've <span className="italic text-gradient-gold">worked.</span>
        </h2>
        <ol className="relative space-y-10 border-l border-gold/20 pl-8">
          {EXPERIENCE.map((e) => (
            <li key={e.role + e.org} data-reveal className="relative">
              <span className="absolute -left-[37px] top-2 flex h-3 w-3 items-center justify-center">
                <span className="absolute h-3 w-3 rounded-full bg-gold/30" />
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl">
                  {e.role} · <span className="text-gold">{e.org}</span>
                </h3>
                <span className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  {e.period}
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-muted-foreground">
                {e.points.map((pt) => (
                  <li key={pt} className="relative pl-5">
                    <span className="absolute left-0 top-2.5 h-px w-3 bg-gold/50" />
                    {pt}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function EducationCerts() {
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
            {CERTS.map((c) => (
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

function Contact() {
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

function Footer() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-10 md:flex-row md:items-center">
        <div className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
          © 2026 · Syed Abdullah Bashshar
        </div>
        <div className="flex items-center gap-2">
          {[
            { Icon: Github, href: "https://github.com/syedab21", label: "GitHub" },
            {
              Icon: Linkedin,
              href: "https://www.linkedin.com/in/syed-bashshar-788a0131a/",
              label: "LinkedIn",
            },
            { Icon: Mail, href: "mailto:syedbashshar3@gmail.com", label: "Email" },
          ].map(({ Icon, href, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-gold hover:text-gold"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (prefersReducedMotion()) return;
    let mx = 0,
      my = 0,
      rx = 0,
      ry = 0;
    const move = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx - 3}px,${my - 3}px,0)`;
      }
    };
    let raf = 0;
    const tick = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx - 16}px,${ry - 16}px,0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", move);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      <div
        ref={ringRef}
        className="pointer-events-none fixed left-0 top-0 z-[90] h-8 w-8 rounded-full border border-gold/60 mix-blend-difference"
      />
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[90] h-1.5 w-1.5 rounded-full bg-gold"
      />
    </>
  );
}

function SolarBackground() {
  const [enable3D, setEnable3D] = useState(false);
  const activePlanet = useActiveSection();

  useEffect(() => {
    if (!shouldLoad3D()) return;
    const schedule =
      (window as Window & { requestIdleCallback?: (cb: () => void) => number })
        .requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1));
    schedule(() => setEnable3D(true));
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      {enable3D ? (
        <Suspense fallback={<FallbackOrb />}>
          <Scene3D activePlanet={activePlanet} />
        </Suspense>
      ) : (
        <FallbackOrb />
      )}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--noir)_85%)]" />
    </div>
  );
}

function Portfolio() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="relative min-h-screen text-foreground grain">
      {loading && <Loader onDone={() => setLoading(false)} />}
      <SolarBackground />
      <Cursor />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <About />
        <Skills />
        <Work />
        <Experience />
        <EducationCerts />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
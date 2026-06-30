import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Brain, Code2, Database, Cpu, Bot } from "lucide-react";

import { Loader } from "@/components/portfolio/Loader";
import { Nav, type NavItem } from "@/components/portfolio/Nav";
import { Hero } from "@/components/portfolio/Hero";
import { About } from "@/components/portfolio/About";
import { Skills, type SkillItem } from "../components/portfolio/Skills";
import { Work } from "@/components/portfolio/Work";
import type { Project } from "@/components/portfolio/ProjectCard";
import { Experience, type ExperienceItem } from "@/components/portfolio/Experience";
import { EducationCerts, type CertItem } from "@/components/portfolio/EducationCerts";
import { Contact } from "@/components/portfolio/Contact";
import { Footer } from "@/components/portfolio/Footer";
import { Cursor } from "@/components/portfolio/Cursor";
import { SolarBackground } from "@/components/portfolio/SolarBackground";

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

const NAV: NavItem[] = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

const SKILLS: SkillItem[] = [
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

const EXPERIENCE: ExperienceItem[] = [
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

const CERTS: CertItem[] = [
  { name: "Artificial Intelligence & Machine Learning", by: "Remarkskill · IIT Hyderabad" },
  { name: "Google AI Essentials", by: "Google" },
  { name: "Prompt Engineering", by: "DeepLearning.AI" },
  { name: "JavaScript & ReactJS", by: "Devtown" },
  { name: "AI Tools", by: "be10x" },
];

/* ---------- PAGE ---------- */

function Portfolio() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="relative min-h-screen text-foreground grain">
      {loading && <Loader onDone={() => setLoading(false)} />}
      <SolarBackground />
      <Cursor />
      <Nav items={NAV} />
      <main className="relative z-10">
        <Hero />
        <About />
        <Skills skills={SKILLS} />
        <Work projects={PROJECTS} />
        <Experience items={EXPERIENCE} />
        <EducationCerts certs={CERTS} />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
import { Github, Linkedin, Mail } from "lucide-react";

export function Footer() {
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
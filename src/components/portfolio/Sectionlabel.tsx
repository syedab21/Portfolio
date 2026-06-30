export function SectionLabel({ index, label }: { index: string; label: string }) {
    return (
      <div className="mb-12 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.4em] text-gold">
        <span>{index}</span>
        <span className="h-px w-10 bg-gold/40" />
        <span className="text-muted-foreground">{label}</span>
      </div>
    );
  }
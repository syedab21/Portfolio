export function FallbackOrb() {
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
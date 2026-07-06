export function BackgroundFX() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-app-gradient">
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-accent-purple/20 blur-[120px] animate-blob" />
      <div
        className="absolute -right-32 top-40 h-96 w-96 rounded-full bg-accent-cyan/15 blur-[120px] animate-blob"
        style={{ animationDelay: '4s' }}
      />
      <div
        className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-indigo-500/10 blur-[120px] animate-blob"
        style={{ animationDelay: '8s' }}
      />
      <div className="absolute inset-0 bg-noise" />
    </div>
  );
}

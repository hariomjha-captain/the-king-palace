export default function AtmosphericOverlays() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-15 overflow-hidden"
      aria-hidden="true"
    >
      {/* Soft edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 52%, rgba(0, 0, 0, 0.42) 100%)",
        }}
      />

      {/* Subtle film grain overlay (pure SVG turbulence, zero JS loop) */}
      <div className="film-grain absolute inset-0 opacity-[0.045] mix-blend-overlay" />
    </div>
  );
}

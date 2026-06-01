import { Crosshair, Cpu, Move3D } from 'lucide-react';

export default function Hud() {
  return (
    <section className="pointer-events-none absolute left-4 top-4 z-10 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-cyan-300/50 bg-[#06101d]/75 text-cyan-50 shadow-[0_0_28px_rgba(56,189,248,0.28)] backdrop-blur-xl md:left-6 md:top-6">
      <div className="hud-grid px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded border border-fuchsia-300/50 bg-fuchsia-500/10 text-fuchsia-200">
            <Cpu size={20} />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-normal text-white md:text-xl">Avenida Paulista 2075</h1>
            <p className="text-sm text-cyan-100/80">Explore o futuro da cidade.</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-[11px] uppercase text-cyan-100/75">
          <span className="inline-flex items-center gap-1 rounded border border-cyan-300/35 bg-cyan-300/10 px-2 py-1">
            <Move3D size={13} /> WASD
          </span>
          <span className="inline-flex items-center gap-1 rounded border border-cyan-300/35 bg-cyan-300/10 px-2 py-1">
            <Crosshair size={13} /> Mouse
          </span>
        </div>
      </div>
    </section>
  );
}

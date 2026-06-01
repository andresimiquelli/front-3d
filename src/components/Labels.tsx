import { Html } from '@react-three/drei';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Vector3Tuple } from 'three';

export type BuildingInfo = {
  id: string;
  title: string;
  description: string;
  accent: string;
};

type HologramLabelProps = {
  info: BuildingInfo;
  position: Vector3Tuple;
  onClose: () => void;
};

export default function HologramLabel({ info, position, onClose }: HologramLabelProps) {
  return (
    <Html position={position} center distanceFactor={9} occlude>
      <motion.aside
        className="hologram-panel w-72 rounded-lg p-4 text-white"
        initial={{ opacity: 0, y: 14, scale: 0.88 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.92 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <div className="mb-1 h-1 w-16 rounded-full" style={{ background: info.accent }} />
            <h2 className="text-base font-semibold tracking-normal">{info.title}</h2>
          </div>
          <button
            className="pointer-events-auto flex h-8 w-8 shrink-0 items-center justify-center rounded border border-cyan-200/40 bg-cyan-100/10 text-cyan-50 transition hover:bg-cyan-100/20"
            aria-label="Fechar informação"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>
        <p className="text-sm leading-6 text-cyan-50/82">{info.description}</p>
      </motion.aside>
    </Html>
  );
}

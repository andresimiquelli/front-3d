import { AnimatePresence } from 'framer-motion';
import { useMemo, useState } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import type { Vector3Tuple } from 'three';
import HologramLabel, { type BuildingInfo } from './Labels';

type BuildingData = BuildingInfo & {
  position: Vector3Tuple;
  scale: Vector3Tuple;
  labelPosition: Vector3Tuple;
};

const interactiveBuildings: BuildingData[] = [
  {
    id: 'ai',
    title: 'Centro Paulista de IA',
    description: 'Hub de pesquisa e desenvolvimento de inteligência artificial, robótica urbana e computação quântica.',
    accent: '#22d3ee',
    position: [-9, 4.6, -4],
    scale: [3.2, 9.2, 3.4],
    labelPosition: [-9, 11.8, -2.2],
  },
  {
    id: 'aero',
    title: 'Torre AeroMobilidade',
    description: 'Principal estação de veículos aéreos autônomos conectando São Paulo às cidades inteligentes da região.',
    accent: '#d946ef',
    position: [8.5, 6.8, -7],
    scale: [2.8, 13.6, 3.1],
    labelPosition: [8.5, 15.5, -5.2],
  },
  {
    id: 'green',
    title: 'Instituto Verde Paulista',
    description: 'Centro dedicado a energia limpa, agricultura vertical e tecnologias de neutralização de carbono.',
    accent: '#7ddf64',
    position: [11.5, 4.1, 6],
    scale: [4.2, 8.2, 3],
    labelPosition: [11.5, 10.9, 7.8],
  },
];

const fillerBuildings = [
  [-15, 4.5, -14, 3.1, 9, 3.4],
  [-7, 6, -15, 2.6, 12, 3],
  [0, 4.2, -16, 3.6, 8.4, 2.8],
  [15, 5.2, -14, 3.4, 10.4, 3.6],
  [-15, 3.6, 8, 3.1, 7.2, 3.2],
  [-6, 4.9, 11, 2.8, 9.8, 3.2],
  [3, 5.8, 10, 3.6, 11.6, 3.1],
] as const;

function WindowGrid({ scale, accent }: { scale: Vector3Tuple; accent: string }) {
  const windows = useMemo(() => {
    const rows = Math.max(4, Math.floor(scale[1] * 1.25));
    const cols = Math.max(3, Math.floor(scale[0] * 1.6));
    return Array.from({ length: rows * cols }, (_, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      return {
        x: ((col + 0.5) / cols - 0.5) * scale[0] * 0.75,
        y: ((row + 0.7) / rows - 0.5) * scale[1] * 0.86,
        lit: (row + col) % 3 !== 0,
      };
    });
  }, [scale]);

  return (
    <group position={[0, 0, scale[2] / 2 + 0.012]}>
      {windows.map((window, index) => (
        <mesh key={index} position={[window.x, window.y, 0]}>
          <planeGeometry args={[0.24, 0.12]} />
          <meshStandardMaterial
            color={window.lit ? accent : '#071424'}
            emissive={window.lit ? accent : '#02060a'}
            emissiveIntensity={window.lit ? 1.7 : 0.2}
            transparent
            opacity={window.lit ? 0.88 : 0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

function InteractiveBuilding({
  data,
  active,
  hovered,
  setActive,
  setHovered,
}: {
  data: BuildingData;
  active: string | null;
  hovered: string | null;
  setActive: (id: string | null) => void;
  setHovered: (id: string | null) => void;
}) {
  const isHovered = hovered === data.id;
  const isActive = active === data.id;

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(data.id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(null);
    document.body.style.cursor = 'default';
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    setActive(data.id);
  };

  return (
    <group position={data.position}>
      <mesh castShadow receiveShadow onPointerOver={handlePointerOver} onPointerOut={handlePointerOut} onClick={handleClick}>
        <boxGeometry args={data.scale} />
        <meshStandardMaterial
          color={isHovered || isActive ? '#17243d' : '#0b1322'}
          metalness={0.62}
          roughness={0.32}
          emissive={data.accent}
          emissiveIntensity={isHovered || isActive ? 0.62 : 0.16}
        />
      </mesh>
      <WindowGrid scale={data.scale} accent={data.accent} />
      {(isHovered || isActive) && (
        <mesh scale={[data.scale[0] * 1.04, data.scale[1] * 1.015, data.scale[2] * 1.04]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color={data.accent} wireframe transparent opacity={0.42} />
        </mesh>
      )}
      <mesh position={[0, data.scale[1] / 2 + 0.28, 0]}>
        <boxGeometry args={[data.scale[0] * 0.82, 0.18, data.scale[2] * 0.82]} />
        <meshBasicMaterial color={data.accent} transparent opacity={0.85} />
      </mesh>
    </group>
  );
}

function FillerBuilding({ values, index }: { values: (typeof fillerBuildings)[number]; index: number }) {
  const [x, y, z, sx, sy, sz] = values;
  const accent = index % 2 === 0 ? '#38bdf8' : '#a855f7';

  return (
    <group position={[x, y, z]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[sx, sy, sz]} />
        <meshStandardMaterial color="#0c1220" metalness={0.5} roughness={0.38} emissive={accent} emissiveIntensity={0.08} />
      </mesh>
      <WindowGrid scale={[sx, sy, sz]} accent={accent} />
      <mesh position={[0, 0.7, sz / 2 + 0.02]}>
        <planeGeometry args={[sx * 0.72, sy * 0.22]} />
        <meshBasicMaterial color={accent} transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

function MaspFuture() {
  return (
    <group position={[-6, 1.6, 4.2]}>
      <mesh position={[-1.8, 0, 0]} castShadow>
        <boxGeometry args={[0.42, 3.2, 4.5]} />
        <meshStandardMaterial color="#fb2f55" emissive="#fb2f55" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[1.8, 0, 0]} castShadow>
        <boxGeometry args={[0.42, 3.2, 4.5]} />
        <meshStandardMaterial color="#fb2f55" emissive="#fb2f55" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[4.4, 0.34, 4.8]} />
        <meshStandardMaterial color="#fb2f55" emissive="#fb2f55" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[3.8, 1.2, 3.9]} />
        <meshPhysicalMaterial color="#4ddaf7" emissive="#22d3ee" emissiveIntensity={0.25} transparent opacity={0.34} roughness={0.05} transmission={0.25} />
      </mesh>
    </group>
  );
}

export default function Buildings() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const activeBuilding = interactiveBuildings.find((building) => building.id === active);

  return (
    <>
      <MaspFuture />
      {fillerBuildings.map((values, index) => (
        <FillerBuilding key={`${values[0]}-${values[2]}`} values={values} index={index} />
      ))}
      {interactiveBuildings.map((building) => (
        <InteractiveBuilding
          key={building.id}
          data={building}
          active={active}
          hovered={hovered}
          setActive={setActive}
          setHovered={setHovered}
        />
      ))}
      <AnimatePresence>
        {activeBuilding && (
          <HologramLabel
            key={activeBuilding.id}
            info={activeBuilding}
            position={activeBuilding.labelPosition}
            onClose={() => setActive(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

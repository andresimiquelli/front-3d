import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import Scene from './components/Scene';
import Hud from './components/Hud';

export default function App() {
  return (
    <main className="relative h-full w-full bg-[#04040a]">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [11, 8, 17], fov: 52, near: 0.1, far: 240 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
      <Hud />
    </main>
  );
}

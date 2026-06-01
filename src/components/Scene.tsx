import { Environment as DreiEnvironment, Stars } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { Color } from 'three';
import Buildings from './Buildings';
import CameraControls from './Controls';
import FuturisticEnvironment from './Environment';

export default function Scene() {
  return (
    <>
      <color attach="background" args={['#04040f']} />
      <fog attach="fog" args={[new Color('#100b24'), 18, 88]} />
      <ambientLight intensity={0.32} color="#7dd3fc" />
      <directionalLight position={[-10, 18, 7]} intensity={1.1} color="#93c5fd" castShadow />
      <pointLight position={[0, 7, 0]} intensity={2.8} distance={28} color="#d946ef" />
      <pointLight position={[-12, 6, -10]} intensity={1.8} distance={32} color="#22d3ee" />

      <Stars radius={95} depth={40} count={1200} factor={4} saturation={0.65} fade speed={0.7} />
      <DreiEnvironment preset="night" />
      <FuturisticEnvironment />
      <Buildings />
      <CameraControls />

      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.55} intensity={1.4} mipmapBlur />
        <Vignette eskil={false} offset={0.18} darkness={0.62} />
      </EffectComposer>
    </>
  );
}

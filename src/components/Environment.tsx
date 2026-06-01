import { Float, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { AdditiveBlending, Group, Mesh, Vector3Tuple } from 'three';

function Road() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[46, 70]} />
        <meshStandardMaterial color="#050712" roughness={0.72} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 70]} />
        <meshStandardMaterial color="#070a12" roughness={0.58} metalness={0.2} />
      </mesh>
      <mesh position={[-6.2, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, 70]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.72} />
      </mesh>
      <mesh position={[6.2, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, 70]} />
        <meshBasicMaterial color="#d946ef" transparent opacity={0.72} />
      </mesh>
      {Array.from({ length: 18 }, (_, index) => (
        <mesh key={index} position={[0, 0.03, -32 + index * 4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.25, 1.45]} />
          <meshBasicMaterial color="#e0f2fe" transparent opacity={0.55} />
        </mesh>
      ))}
      {[-12.5, 12.5].map((x) => (
        <mesh key={x} position={[x, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6, 70]} />
          <meshStandardMaterial color="#111827" roughness={0.55} metalness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function FlyingVehicle({ position, color, speed }: { position: Vector3Tuple; color: string; speed: number }) {
  const ref = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.x = position[0] + Math.sin(clock.elapsedTime * speed) * 8;
    ref.current.position.z = position[2] + Math.cos(clock.elapsedTime * speed * 0.6) * 2.5;
    ref.current.rotation.y = Math.sin(clock.elapsedTime * speed) * 0.25;
  });

  return (
    <group ref={ref} position={position}>
      <mesh>
        <boxGeometry args={[1.4, 0.22, 0.55]} />
        <meshStandardMaterial color="#101827" metalness={0.7} roughness={0.25} emissive={color} emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[-0.88, 0, 0]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0.88, 0, 0]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function Drone({ position, index }: { position: Vector3Tuple; index: number }) {
  const ref = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime + index;
    ref.current.position.y = position[1] + Math.sin(t * 1.7) * 0.35;
    ref.current.rotation.y = t * 0.8;
  });

  return (
    <group ref={ref} position={position}>
      <mesh>
        <boxGeometry args={[0.38, 0.16, 0.38]} />
        <meshStandardMaterial color="#172033" emissive="#60a5fa" emissiveIntensity={0.4} />
      </mesh>
      {[[-0.4, 0, -0.4], [0.4, 0, -0.4], [-0.4, 0, 0.4], [0.4, 0, 0.4]].map((rotor, rotorIndex) => (
        <mesh key={rotorIndex} position={rotor as Vector3Tuple} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.12, 0.015, 8, 16]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function AnimatedBillboard({ position, color, text }: { position: Vector3Tuple; color: string; text: string }) {
  const mesh = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const material = mesh.current.material;
    if ('opacity' in material) {
      material.opacity = 0.52 + Math.sin(clock.elapsedTime * 2.2 + position[0]) * 0.16;
    }
  });

  return (
    <Float speed={1.2} rotationIntensity={0.04} floatIntensity={0.35}>
      <group position={position}>
        <mesh ref={mesh}>
          <planeGeometry args={[4.8, 1.8]} />
          <meshBasicMaterial color={color} transparent opacity={0.65} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
        <Text position={[0, 0, 0.03]} fontSize={0.32} color="#f8fbff" anchorX="center" anchorY="middle" maxWidth={4}>
          {text}
        </Text>
      </group>
    </Float>
  );
}

function VolumetricMist() {
  const particles = useMemo(
    () =>
      Array.from({ length: 22 }, (_, index) => ({
        position: [Math.sin(index * 1.9) * 18, 0.8 + (index % 5) * 0.45, -28 + index * 2.7] as Vector3Tuple,
        scale: 3.5 + (index % 4) * 1.4,
      })),
    [],
  );

  return (
    <group>
      {particles.map((particle, index) => (
        <mesh key={index} position={particle.position} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[particle.scale, particle.scale]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0.035} depthWrite={false} blending={AdditiveBlending} />
        </mesh>
      ))}
    </group>
  );
}

export default function FuturisticEnvironment() {
  return (
    <>
      <Road />
      <VolumetricMist />
      <FlyingVehicle position={[-11, 12, -24]} color="#22d3ee" speed={0.7} />
      <FlyingVehicle position={[13, 15, -18]} color="#d946ef" speed={0.55} />
      <FlyingVehicle position={[4, 10, 17]} color="#8b5cf6" speed={0.85} />
      {[
        [-7, 13, -11],
        [5, 16, -14],
        [15, 11, 4],
        [-14, 9, 9],
      ].map((position, index) => (
        <Drone key={index} position={position as Vector3Tuple} index={index} />
      ))}
      <AnimatedBillboard position={[-13.4, 8.2, -6]} color="#22d3ee" text="NEON DATA" />
      <AnimatedBillboard position={[14.1, 10.2, -4]} color="#d946ef" text="AERO SP 2075" />
      <AnimatedBillboard position={[2.5, 12.6, -19]} color="#7c3aed" text="MASP HOLO ARTE" />
    </>
  );
}

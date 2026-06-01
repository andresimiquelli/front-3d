import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { Group, Vector3 } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

const bounds = {
  x: [-18, 18],
  z: [-26, 22],
};

export default function CameraControls() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const keys = useRef(new Set<string>());
  const { camera } = useThree();
  const scratch = useRef(new Vector3());
  const forward = useRef(new Vector3());
  const right = useRef(new Vector3());
  const rig = useRef<Group>(null);

  useEffect(() => {
    const down = (event: KeyboardEvent) => keys.current.add(event.key.toLowerCase());
    const up = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const speed = 11 * delta;
    forward.current.set(0, 0, -1).applyQuaternion(camera.quaternion);
    forward.current.y = 0;
    forward.current.normalize();
    right.current.crossVectors(forward.current, camera.up).normalize();
    scratch.current.set(0, 0, 0);

    if (keys.current.has('w') || keys.current.has('arrowup')) scratch.current.add(forward.current);
    if (keys.current.has('s') || keys.current.has('arrowdown')) scratch.current.sub(forward.current);
    if (keys.current.has('a') || keys.current.has('arrowleft')) scratch.current.add(right.current);
    if (keys.current.has('d') || keys.current.has('arrowright')) scratch.current.sub(right.current);

    if (scratch.current.lengthSq() > 0) {
      scratch.current.normalize().multiplyScalar(speed);
      controls.target.add(scratch.current);
      camera.position.add(scratch.current);
    }

    controls.target.x = Math.min(bounds.x[1], Math.max(bounds.x[0], controls.target.x));
    controls.target.z = Math.min(bounds.z[1], Math.max(bounds.z[0], controls.target.z));
    camera.position.x = Math.min(bounds.x[1] + 14, Math.max(bounds.x[0] - 14, camera.position.x));
    camera.position.z = Math.min(bounds.z[1] + 14, Math.max(bounds.z[0] - 14, camera.position.z));
    controls.update();
  });

  return (
    <group ref={rig}>
      <OrbitControls
        ref={controlsRef}
        target={[0, 2.5, 0]}
        enableDamping
        dampingFactor={0.075}
        minDistance={6}
        maxDistance={35}
        maxPolarAngle={Math.PI * 0.48}
        minPolarAngle={Math.PI * 0.16}
        screenSpacePanning={false}
      />
    </group>
  );
}

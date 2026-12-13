import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

const MADEIRA = { color: "#6b3d22", roughness: 0.45, metalness: 0.05 };
const OURO = { color: "#c9a55c", metalness: 0.85, roughness: 0.3 };

export function MetronomoDeMadeira() {
  const pendulo = useRef(null);

  useFrame(({ clock }) => {
    if (pendulo.current) pendulo.current.rotation.z = Math.sin(clock.elapsedTime * Math.PI * 1.2) * 0.45;
  });

  return (
    <group position={[0, -0.15, 0]}>
      <mesh rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.05, 2.4, 4]} />
        <meshStandardMaterial {...MADEIRA} />
      </mesh>
      <mesh position={[0, -1.3, 0]}>
        <boxGeometry args={[1.7, 0.22, 1.7]} />
        <meshStandardMaterial {...MADEIRA} />
      </mesh>
      <group ref={pendulo} position={[0, -0.75, 0.62]}>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.7, 10]} />
          <meshStandardMaterial {...OURO} />
        </mesh>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[0.22, 0.16, 0.1]} />
          <meshStandardMaterial {...OURO} />
        </mesh>
      </group>
    </group>
  );
}

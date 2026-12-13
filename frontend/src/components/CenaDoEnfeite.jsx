import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Colcheias } from "@/components/Colcheias";
import { Diapasao } from "@/components/Diapasao";
import { MetronomoDeMadeira } from "@/components/MetronomoDeMadeira";

const FORMAS = { colcheias: Colcheias, diapasao: Diapasao, metronomo: MetronomoDeMadeira };

function prepararAmbiente({ gl, scene }) {
  const gerador = new THREE.PMREMGenerator(gl);
  scene.environment = gerador.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;
  gerador.dispose();
}

function Flutuar({ children }) {
  const grupo = useRef(null);
  useFrame(({ clock, pointer }) => {
    if (!grupo.current) return;
    const t = clock.elapsedTime;
    grupo.current.rotation.y = Math.sin(t * 0.5) * 0.6 + pointer.x * 0.3;
    grupo.current.rotation.x = 0.12 - pointer.y * 0.15;
    grupo.current.position.y = Math.sin(t * 1.1) * 0.08;
  });
  return <group ref={grupo}>{children}</group>;
}

export function CenaDoEnfeite({ forma, ativo }) {
  const Forma = FORMAS[forma] ?? Colcheias;
  return (
    <Canvas dpr={[1, 1.5]} frameloop={ativo ? "always" : "never"} camera={{ fov: 30, position: [0, 0, 5.8] }} gl={{ alpha: true, antialias: true }} onCreated={prepararAmbiente}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 5]} intensity={2} color="#ffe9c4" />
      <Flutuar>
        <Forma />
      </Flutuar>
    </Canvas>
  );
}

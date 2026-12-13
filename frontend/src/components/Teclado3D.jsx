import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { tocarNota } from "@/lib/som";

const BRANCAS = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23];
const PRETAS = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];
const LARGURA = 1;
const FOLGA = 0.06;
const TOTAL = BRANCAS.length * LARGURA;

function suavizar(t) {
  return 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 4;
}

function Tecla({ preta, x, semitom, atraso }) {
  const malha = useRef(null);
  const [apertada, setApertada] = useState(false);
  const altura = preta ? 0.5 : 0.45;
  const comprimento = preta ? 2.9 : 4.6;
  const largura = preta ? 0.52 : LARGURA - FOLGA;
  const repousoY = preta ? 0.42 : 0;
  const z = preta ? -0.85 : 0;

  useFrame(({ clock }) => {
    if (!malha.current) return;
    const progresso = preta ? suavizar((clock.elapsedTime - atraso) / 1.4) : 1;
    const alvoRotacao = apertada ? 0.07 : 0;
    malha.current.position.y = repousoY + (1 - progresso) * 4;
    malha.current.rotation.x += (alvoRotacao - malha.current.rotation.x) * 0.3;
  });

  function apertar(evento) {
    evento.stopPropagation();
    setApertada(true);
    tocarNota(semitom);
  }

  return (
    <mesh
      ref={malha}
      position={[x, repousoY, z]}
      onPointerDown={apertar}
      onPointerUp={() => setApertada(false)}
      onPointerOut={() => setApertada(false)}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerLeave={() => (document.body.style.cursor = "")}
    >
      <boxGeometry args={[largura, altura, comprimento]} />
      <meshStandardMaterial
        color={preta ? "#151412" : "#fbf8f1"}
        emissive={preta ? "#000000" : "#f4efe4"}
        emissiveIntensity={preta ? 0 : 0.22}
        roughness={preta ? 0.28 : 0.4}
        metalness={preta ? 0.15 : 0}
      />
    </mesh>
  );
}

function Enquadramento() {
  const { camera, size } = useThree();
  useMemo(() => {
    const aspecto = size.width / size.height;
    const meiaAbertura = (camera.fov * Math.PI) / 360;
    const folga = aspecto < 2.6 ? 1.4 : 1.15;
    const distancia = (TOTAL / 2 / (Math.tan(meiaAbertura) * aspecto)) * folga;
    camera.position.set(0, distancia * 0.62, distancia * 0.82);
    camera.lookAt(0, -0.2, -0.3);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function Piano() {
  const grupo = useRef(null);

  useFrame(({ pointer }) => {
    if (!grupo.current) return;
    grupo.current.rotation.y += (pointer.x * 0.08 - grupo.current.rotation.y) * 0.05;
    grupo.current.rotation.x += (-pointer.y * 0.04 - grupo.current.rotation.x) * 0.05;
  });

  const inicio = -TOTAL / 2 + LARGURA / 2;

  return (
    <group ref={grupo}>
      {BRANCAS.map((semitom, i) => (
        <Tecla key={`b${i}`} x={inicio + i * LARGURA} semitom={semitom} />
      ))}
      {PRETAS.map((depoisDe, ordem) => (
        <Tecla key={`p${depoisDe}`} preta x={inicio + depoisDe * LARGURA + LARGURA / 2} semitom={BRANCAS[depoisDe] + 1} atraso={0.4 + ordem * 0.22} />
      ))}
      <mesh position={[0, 0.05, -2.45]}>
        <boxGeometry args={[TOTAL + 0.2, 0.55, 0.12]} />
        <meshStandardMaterial color="#a8843f" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, -0.32, -0.2]}>
        <boxGeometry args={[TOTAL + 0.5, 0.18, 5.2]} />
        <meshStandardMaterial color="#1b1a17" roughness={0.6} />
      </mesh>
    </group>
  );
}

export default function Teclado3D() {
  return (
    <Canvas dpr={[1, 2]} camera={{ fov: 30 }} gl={{ alpha: true, antialias: true }} aria-label="teclado de piano em 3d: toque nas teclas para ouvir">
      <Enquadramento />
      <hemisphereLight args={["#fff8ec", "#5a5246", 1.7]} />
      <directionalLight position={[3, 9, 7]} intensity={2.2} />
      <directionalLight position={[-6, 3, -4]} intensity={0.4} color="#c9a55c" />
      <Piano />
    </Canvas>
  );
}

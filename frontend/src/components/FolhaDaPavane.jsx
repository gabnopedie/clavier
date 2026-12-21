import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useModoEscuro } from "@/lib/modoEscuro";
import pavaneClara from "@/assets/pavane-clara.webp";
import pavaneEscura from "@/assets/pavane-escura.webp";

const PROPORCAO = 1400 / 1244;
const MARGEM = 1.12;

function carregarPapel(imagem, gl) {
  const textura = new THREE.TextureLoader().load(imagem, (pronta) => gl.initTexture(pronta));
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  textura.wrapT = THREE.RepeatWrapping;
  return textura;
}

function Folha({ rolagem }) {
  const malha = useRef(null);
  const { viewport, clock, gl } = useThree();
  const escuro = useModoEscuro();
  const papeis = useMemo(() => ({ claro: carregarPapel(pavaneClara, gl), escuro: carregarPapel(pavaneEscura, gl) }), [gl]);
  const textura = escuro ? papeis.escuro : papeis.claro;
  const geometria = useMemo(() => new THREE.PlaneGeometry(1, 1, 40, 40), []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ map: papeis.claro, roughness: 0.95, transparent: true, opacity: 0 }), [papeis]);

  useEffect(
    () => () => {
      geometria.dispose();
      material.dispose();
      papeis.claro.dispose();
      papeis.escuro.dispose();
    },
    [geometria, material, papeis],
  );

  useFrame(({ pointer }, delta) => {
    if (!malha.current) return;
    const t = clock.elapsedTime;
    const entrada = 1 - (1 - Math.min(t / 1.8, 1)) ** 3;
    const largura = Math.max(viewport.width, viewport.height * PROPORCAO) * MARGEM;
    const altura = largura / PROPORCAO;
    const folha = malha.current;

    folha.scale.set(largura, altura, 1);
    folha.position.x = (largura - viewport.width) / 2 - viewport.width * 0.04;
    folha.position.y = viewport.height / 2 - altura / 2 + viewport.height * 0.05 + (1 - entrada) * 0.6 + rolagem.current * 0.3;
    folha.rotation.x = pointer.y * 0.03;
    folha.rotation.y = pointer.x * 0.04;
    folha.material.opacity = entrada;
    const subida = (papeis.claro.offset.y - delta * 0.008 + 1) % 1;
    papeis.claro.offset.y = subida;
    papeis.escuro.offset.y = subida;
    folha.material.map = textura;

    const posicoes = folha.geometry.attributes.position;
    for (let i = 0; i < posicoes.count; i++) {
      const x = posicoes.getX(i) * largura;
      const y = posicoes.getY(i) * altura;
      posicoes.setZ(i, Math.sin(x * 0.5 + t * 0.5) * 0.1 + Math.sin(y * 0.7 + t * 0.35) * 0.07);
    }
    posicoes.needsUpdate = true;
    folha.geometry.computeVertexNormals();
  });

  return <mesh ref={malha} geometry={geometria} material={material} />;
}

function Desempenho({ onPesado }) {
  const amostra = useRef({ quadros: 0, tempo: 0, decidido: false });
  useFrame(({ clock }, delta) => {
    const a = amostra.current;
    if (a.decidido || clock.elapsedTime < 1) return;
    a.quadros++;
    a.tempo += delta;
    if (a.quadros < 90) return;
    a.decidido = true;
    if (a.quadros / a.tempo < 22) onPesado();
  });
  return null;
}

export function FolhaDaPavane({ rolagem, ativo, onPesado }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={ativo ? "always" : "never"}
      camera={{ fov: 30, position: [0, 0, 10] }}
      gl={{ alpha: true, antialias: true }}
      aria-label="início da pavane pour une infante défunte, de maurice ravel, na edição de 1900"
    >
      <Desempenho onPesado={onPesado} />
      <ambientLight intensity={1.1} color="#fff4e2" />
      <directionalLight position={[-6, 4, 5]} intensity={1.2} color="#ffe9c4" />
      <Folha rolagem={rolagem} />
    </Canvas>
  );
}

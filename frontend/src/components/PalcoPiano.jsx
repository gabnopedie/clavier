import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { tocarNota } from "@/lib/som";

const PRIMEIRA = 21;
const ULTIMA = 108;
const CENTRO = 72;
const PRETAS = new Set([1, 3, 6, 8, 10]);
const BRANCA = { largura: 0.94, altura: 0.7, comprimento: 6 };
const PRETA = { largura: 0.56, altura: 0.62, comprimento: 3.9 };
const FUNDO = -3;
const LARGURA_TOTAL = 54;

const MINUETO = [
  [74, 2],
  [67, 1],
  [69, 1],
  [71, 1],
  [72, 1],
  [74, 2],
  [67, 2],
  [67, 2],
  [76, 2],
  [72, 1],
  [74, 1],
  [76, 1],
  [78, 1],
  [79, 2],
  [67, 2],
  [67, 2],
  [72, 2],
  [74, 1],
  [72, 1],
  [71, 1],
  [69, 1],
  [71, 2],
  [72, 1],
  [71, 1],
  [69, 1],
  [67, 1],
  [66, 2],
  [67, 1],
  [69, 1],
  [71, 1],
  [67, 1],
  [69, 6],
];
const BAIXO = [
  [55, 6],
  [59, 6],
  [60, 6],
  [59, 6],
  [57, 6],
  [55, 6],
  [50, 6],
  [55, 6],
];
const COLCHEIA = 0.3;
const PAUSA = 2.4;
const INICIO_MUSICA = 3.4;

function montarTeclas() {
  const teclas = [];
  let brancas = 0;
  for (let midi = PRIMEIRA; midi <= ULTIMA; midi++) {
    const preta = PRETAS.has(midi % 12);
    teclas.push({ midi, preta, x: preta ? brancas - 0.5 : brancas });
    if (!preta) brancas++;
  }
  const centro = teclas.find((t) => t.midi === CENTRO).x;
  return teclas.map((t) => ({ ...t, x: t.x - centro }));
}

function montarPartitura() {
  const eventos = [];
  for (const voz of [MINUETO, BAIXO]) {
    let tempo = 0;
    for (const [midi, colcheias] of voz) {
      eventos.push({ midi, inicio: tempo, fim: tempo + colcheias * COLCHEIA * 0.88 });
      tempo += colcheias * COLCHEIA;
    }
  }
  const duracao = Math.max(...eventos.map((e) => e.fim)) + PAUSA;
  return { eventos: eventos.sort((a, b) => a.inicio - b.inicio), duracao };
}

function geometriaDaTecla({ largura, altura, comprimento }, chanfro) {
  const meia = largura / 2 - chanfro;
  const forma = new THREE.Shape();
  forma.moveTo(-meia, chanfro);
  forma.lineTo(meia, chanfro);
  forma.lineTo(meia, altura - chanfro);
  forma.lineTo(-meia, altura - chanfro);
  forma.closePath();
  const geometria = new THREE.ExtrudeGeometry(forma, {
    depth: comprimento - chanfro * 2,
    bevelEnabled: true,
    bevelThickness: chanfro,
    bevelSize: chanfro,
    bevelSegments: 3,
  });
  geometria.translate(0, -altura / 2, chanfro);
  return geometria;
}

function prepararAmbiente({ gl, scene }) {
  const gerador = new THREE.PMREMGenerator(gl);
  scene.environment = gerador.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.2;
  gerador.dispose();
}

function corDoFundo() {
  return getComputedStyle(document.documentElement).getPropertyValue("--marfim").trim() || "#f5f0e6";
}

function Neblina() {
  const [cor, setCor] = useState(corDoFundo);
  useEffect(() => {
    const esquema = window.matchMedia("(prefers-color-scheme: dark)");
    const trocar = () => setCor(corDoFundo());
    esquema.addEventListener("change", trocar);
    return () => esquema.removeEventListener("change", trocar);
  }, []);
  return <fog attach="fog" args={[cor, 18, 42]} />;
}

function Camera({ rolagem }) {
  const { camera, size, clock } = useThree();
  const alvo = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ pointer }) => {
    const aspecto = size.width / size.height;
    const recuo = aspecto < 1 ? 1.5 : aspecto < 1.6 ? 1.18 : 1;
    const entrada = 1 - (1 - Math.min(clock.elapsedTime / 3.2, 1)) ** 3;
    const r = rolagem.current;
    const x = THREE.MathUtils.lerp(-9, -1.5, entrada) + pointer.x * 0.8 + r * 2;
    const y = THREE.MathUtils.lerp(13, 7.2, entrada) * recuo - pointer.y * 0.35 + r * 2.5;
    const z = THREE.MathUtils.lerp(26, 14, entrada) * recuo - r * 2;
    camera.position.lerp(alvo.set(x, y, z), 0.08);
    camera.lookAt(1 + r, -0.2, -1.2);
  });
  return null;
}

function Desempenho({ onLento, onPesado }) {
  const amostra = useRef({ quadros: 0, tempo: 0, decidido: false });
  useFrame(({ clock }, delta) => {
    const a = amostra.current;
    if (a.decidido || clock.elapsedTime < 1) return;
    a.quadros++;
    a.tempo += delta;
    if (a.quadros < 90) return;
    a.decidido = true;
    const fps = a.quadros / a.tempo;
    if (fps < 22) onPesado();
    else if (fps < 45) onLento();
  });
  return null;
}

function Teclas() {
  const teclas = useMemo(() => montarTeclas(), []);
  const partitura = useMemo(() => montarPartitura(), []);
  const malhas = useRef([]);
  const apertadas = useRef(new Set());
  const tocadas = useRef(new Set());
  const ciclo = useRef(-1);

  const geometrias = useMemo(() => ({ branca: geometriaDaTecla(BRANCA, 0.06), preta: geometriaDaTecla(PRETA, 0.05) }), []);
  const materiais = useMemo(
    () => ({
      branca: new THREE.MeshPhysicalMaterial({ color: "#f3ecdd", roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
      preta: new THREE.MeshPhysicalMaterial({ color: "#0c0b0a", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }),
    }),
    [],
  );

  useEffect(
    () => () => {
      Object.values(geometrias).forEach((g) => g.dispose());
      Object.values(materiais).forEach((m) => m.dispose());
    },
    [geometrias, materiais],
  );

  useFrame(({ clock }) => {
    const agora = clock.elapsedTime - INICIO_MUSICA;
    const tocando = new Set();
    if (agora > 0) {
      const volta = Math.floor(agora / partitura.duracao);
      const t = agora % partitura.duracao;
      if (volta !== ciclo.current) {
        ciclo.current = volta;
        tocadas.current.clear();
      }
      partitura.eventos.forEach((evento, i) => {
        if (t < evento.inicio || t > evento.fim) return;
        tocando.add(evento.midi);
        if (tocadas.current.has(i)) return;
        tocadas.current.add(i);
      });
    }

    teclas.forEach((tecla, i) => {
      const malha = malhas.current[i];
      if (!malha) return;
      const alvo = tocando.has(tecla.midi) || apertadas.current.has(tecla.midi) ? 0.065 : 0;
      malha.rotation.x += (alvo - malha.rotation.x) * (alvo > malha.rotation.x ? 0.55 : 0.2);
    });
  });

  function apertar(evento, tecla) {
    evento.stopPropagation();
    apertadas.current.add(tecla.midi);
    tocarNota(tecla.midi - 60, 0, 0.85);
  }

  function soltar(tecla) {
    apertadas.current.delete(tecla.midi);
  }

  return teclas.map((tecla, i) => (
    <mesh
      key={tecla.midi}
      ref={(m) => (malhas.current[i] = m)}
      geometry={tecla.preta ? geometrias.preta : geometrias.branca}
      material={tecla.preta ? materiais.preta : materiais.branca}
      position={[tecla.x, tecla.preta ? BRANCA.altura / 2 + PRETA.altura / 2 - 0.05 : 0, FUNDO]}
      onPointerDown={(e) => apertar(e, tecla)}
      onPointerUp={() => soltar(tecla)}
      onPointerOut={() => soltar(tecla)}
    />
  ));
}

function criarMadeira() {
  const tela = document.createElement("canvas");
  tela.width = 1024;
  tela.height = 128;
  const ctx = tela.getContext("2d");
  ctx.fillStyle = "#6b3d22";
  ctx.fillRect(0, 0, tela.width, tela.height);
  let semente = 7;
  const sortear = () => {
    semente = (semente * 9301 + 49297) % 233280;
    return semente / 233280;
  };
  for (let i = 0; i < 90; i++) {
    const y = sortear() * tela.height;
    const onda = 2 + sortear() * 6;
    ctx.strokeStyle = sortear() > 0.5 ? "rgba(40, 20, 10, 0.35)" : "rgba(150, 95, 55, 0.25)";
    ctx.lineWidth = 0.6 + sortear() * 2.2;
    ctx.beginPath();
    for (let x = 0; x <= tela.width; x += 16) {
      const desvio = Math.sin(x / (60 + i * 3) + i) * onda;
      if (x === 0) ctx.moveTo(x, y + desvio);
      else ctx.lineTo(x, y + desvio);
    }
    ctx.stroke();
  }
  const textura = new THREE.CanvasTexture(tela);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.set(4, 1);
  textura.anisotropy = 4;
  return new THREE.MeshPhysicalMaterial({ map: textura, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.3 });
}

function Piano() {
  const madeira = useMemo(() => criarMadeira(), []);

  useEffect(
    () => () => {
      madeira.map.dispose();
      madeira.dispose();
    },
    [madeira],
  );
  const ouro = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b8913f", roughness: 0.35, metalness: 0.85 }), []);

  return (
    <group onPointerOver={() => (document.body.style.cursor = "pointer")} onPointerLeave={() => (document.body.style.cursor = "")}>
      <Teclas />
      <mesh position={[0, -0.75, FUNDO + 3]} material={madeira}>
        <boxGeometry args={[LARGURA_TOTAL, 0.7, 7.4]} />
      </mesh>
      <mesh position={[0, -0.2, FUNDO + BRANCA.comprimento + 0.35]} material={madeira}>
        <boxGeometry args={[LARGURA_TOTAL, 0.9, 0.5]} />
      </mesh>
      <mesh position={[0, 0.12, FUNDO + BRANCA.comprimento + 0.61]} material={ouro}>
        <boxGeometry args={[LARGURA_TOTAL, 0.025, 0.02]} />
      </mesh>
      <mesh position={[0, 0.02, FUNDO - 0.12]}>
        <boxGeometry args={[LARGURA_TOTAL, 0.16, 0.22]} />
        <meshStandardMaterial color="#5c1a1d" roughness={1} />
      </mesh>
      <mesh position={[0, 1.15, FUNDO - 0.65]} rotation={[-0.32, 0, 0]} material={madeira}>
        <boxGeometry args={[LARGURA_TOTAL, 2.6, 0.18]} />
      </mesh>
      <mesh position={[0, 0.72, FUNDO - 0.44]} rotation={[-0.32, 0, 0]} material={ouro}>
        <boxGeometry args={[LARGURA_TOTAL, 0.03, 0.02]} />
      </mesh>
    </group>
  );
}

export function PalcoPiano({ rolagem, ativo, dpr, onLento, onPesado }) {
  return (
    <Canvas
      dpr={dpr}
      frameloop={ativo ? "always" : "never"}
      camera={{ fov: 30, position: [-9, 13, 26], near: 0.5, far: 80 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      onCreated={prepararAmbiente}
      aria-label="piano em 3d tocando o minueto em sol maior: toque nas teclas para ouvir"
    >
      <Neblina />
      <Camera rolagem={rolagem} />
      <Desempenho onLento={onLento} onPesado={onPesado} />
      <ambientLight intensity={0.12} />
      <spotLight position={[-3, 16, 14]} angle={0.55} penumbra={0.9} intensity={520} color="#ffe6bd" />
      <spotLight position={[-18, 6, 2]} angle={0.4} penumbra={1} intensity={90} color="#c9a55c" />
      <directionalLight position={[8, 6, -6]} intensity={0.9} color="#c9a55c" />
      <Piano />
    </Canvas>
  );
}

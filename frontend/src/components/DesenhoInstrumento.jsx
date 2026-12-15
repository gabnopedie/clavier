import { ClaveDeSol } from "@/components/ClaveDeSol";

function Piano() {
  return (
    <>
      <rect x="10" y="34" width="100" height="56" rx="4" />
      <path d="M10 52 H110" />
      {[22.5, 35, 47.5, 60, 72.5, 85, 97.5].map((x) => (
        <path key={x} d={`M${x} 52 V90`} />
      ))}
      {[18, 30, 55, 67.5, 80, 105].map((x) => (
        <rect key={x} x={x - 3} y="52" width="6" height="22" fill="currentColor" />
      ))}
      <path d="M20 90 V104 M100 90 V104" />
    </>
  );
}

function Violao() {
  return (
    <>
      <path d="M60 52 C46 50 40 60 44 70 C36 74 32 84 36 94 C42 108 78 108 84 94 C88 84 84 74 76 70 C80 60 74 50 60 52 Z" />
      <circle cx="60" cy="80" r="7" />
      <path d="M56 52 V14 H64 V52" />
      <rect x="53" y="6" width="14" height="10" rx="2" />
      <path d="M52 96 H68" />
      <path d="M58 16 V96 M62 16 V96" strokeWidth="0.8" />
    </>
  );
}

function Violino() {
  return (
    <>
      <path d="M60 46 C50 44 44 50 46 58 C46 62 50 64 50 68 C50 72 44 74 44 82 C44 96 52 104 60 104 C68 104 76 96 76 82 C76 74 70 72 70 68 C70 64 74 62 74 58 C76 50 70 44 60 44 Z" />
      <path d="M57 46 V18 H63 V46" />
      <path d="M57 18 C52 18 52 10 57 10 C62 10 63 14 60 16" />
      <path d="M52 70 C54 74 52 80 54 84 M68 70 C66 74 68 80 66 84" />
      <path d="M54 88 H66" />
      <path d="M86 20 L34 110" strokeWidth="1.2" />
    </>
  );
}

function Flauta() {
  return (
    <>
      <path d="M14 92 L104 26 L108 32 L18 98 Z" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={36 + i * 11} cy={81 - i * 8} r="2.4" fill="currentColor" />
      ))}
      <path d="M96 32 L100 38" />
    </>
  );
}

function Saxofone() {
  return (
    <>
      <path d="M46 10 L54 12 L54 70 C54 92 70 98 80 88 L86 76 L98 80 L90 96 C78 114 42 108 42 74 L42 14 Z" />
      <path d="M46 10 L40 4" />
      {[26, 38, 50, 62].map((y) => (
        <circle key={y} cx="48" cy={y} r="2.6" fill="currentColor" />
      ))}
      <path d="M84 78 C90 70 98 72 98 80" />
    </>
  );
}

function Trompete() {
  return (
    <>
      <path d="M12 56 H74 M12 66 H74" />
      <path d="M74 56 L104 42 V80 L74 66" />
      <rect x="30" y="66" width="40" height="18" rx="9" />
      {[38, 48, 58].map((x) => (
        <path key={x} d={`M${x} 56 V44 M${x - 3} 44 H${x + 3}`} />
      ))}
      <path d="M12 52 V70" />
    </>
  );
}

function Voz() {
  return (
    <>
      <rect x="46" y="10" width="28" height="46" rx="14" />
      {[22, 30, 38].map((y) => (
        <path key={y} d={`M48 ${y} H72`} strokeWidth="0.8" />
      ))}
      <path d="M38 44 C38 62 82 62 82 44" />
      <path d="M60 60 V96 M44 100 H76" />
      <path d="M90 22 C96 28 96 38 90 44 M98 16 C108 26 108 40 98 50" strokeWidth="1.4" />
    </>
  );
}

function Bateria() {
  return (
    <>
      <circle cx="60" cy="80" r="24" />
      <circle cx="60" cy="80" r="6" />
      <ellipse cx="26" cy="64" rx="14" ry="5" />
      <path d="M12 64 V78 C12 84 40 84 40 78 V64" />
      <ellipse cx="94" cy="62" rx="12" ry="4.5" />
      <path d="M82 62 V74 C82 80 106 80 106 74 V62" />
      <path d="M8 36 H40 M24 36 V58" />
      <path d="M84 30 H112 M98 30 V58" />
      <path d="M44 24 L70 52 M76 20 L58 50" strokeWidth="1.4" />
    </>
  );
}

const DESENHOS = {
  piano: Piano,
  orgao: Piano,
  acordeom: Piano,
  violao: Violao,
  violino: Violino,
  violoncelo: Violino,
  baixo: Violino,
  flauta: Flauta,
  saxofone: Saxofone,
  trompete: Trompete,
  voz: Voz,
  bateria: Bateria,
};

export function DesenhoInstrumento({ chave, className }) {
  const Desenho = DESENHOS[chave];
  if (!Desenho) return <ClaveDeSol className={className} />;
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Desenho />
    </svg>
  );
}

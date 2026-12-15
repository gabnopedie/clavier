const LINHAS = [14, 22, 30, 38, 46];
const BANDEIROLAS = { eighth: 1, "16th": 2, "32nd": 3, "64th": 4 };

function Pauta({ ate = 80 }) {
  return (
    <g opacity="0.35" strokeWidth="1">
      {LINHAS.map((y) => (
        <line key={y} x1="2" y1={y} x2={ate} y2={y} />
      ))}
    </g>
  );
}

function Nota({ x, y = 34, figura = "quarter", haste = true }) {
  const vazada = figura === "whole" || figura === "half";
  const bandeirolas = BANDEIROLAS[figura] ?? 0;
  return (
    <g>
      <ellipse
        cx={x}
        cy={y}
        rx={figura === "whole" ? 6.2 : 5.2}
        ry="3.8"
        transform={`rotate(-20 ${x} ${y})`}
        fill={vazada ? "none" : "currentColor"}
        strokeWidth={vazada ? 2 : 0}
      />
      {haste && figura !== "whole" && <line x1={x + 4.8} y1={y - 1} x2={x + 4.8} y2={y - 27} strokeWidth="1.6" />}
      {Array.from({ length: bandeirolas }, (_, i) => (
        <path key={i} d={`M${x + 4.8} ${y - 27 + i * 5} q7 5 6 13`} fill="none" strokeWidth="1.8" />
      ))}
    </g>
  );
}

function Texto({ children, x = 40, y = 38, tamanho = 22, negrito = false }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={tamanho} fontFamily="Cormorant Garamond, Georgia, serif" fontStyle="italic" fontWeight={negrito ? 700 : 500} fill="currentColor" stroke="none">
      {children}
    </text>
  );
}

const SINAIS = {
  ligaduras: () => (
    <>
      <Pauta />
      <Nota x={24} y={38} />
      <Nota x={52} y={30} />
      <path d="M22 44 Q40 56 58 40" fill="none" strokeWidth="1.6" />
    </>
  ),
  prolongamentos: () => (
    <>
      <Pauta />
      <Nota x={24} />
      <Nota x={52} />
      <path d="M26 40 Q40 48 52 40" fill="none" strokeWidth="1.6" />
    </>
  ),
  pontos: () => (
    <>
      <Pauta />
      <Nota x={34} y={30} figura="half" />
      <circle cx="46" cy="26" r="2.2" fill="currentColor" stroke="none" />
    </>
  ),
  staccatos: () => (
    <>
      <Pauta />
      <Nota x={36} />
      <circle cx="36" cy="44" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  tenutos: () => (
    <>
      <Pauta />
      <Nota x={36} />
      <line x1="30" y1="44" x2="42" y2="44" strokeWidth="2" />
    </>
  ),
  acentos: () => (
    <>
      <Pauta />
      <Nota x={36} />
      <path d="M29 44 L43 48 L29 52" fill="none" strokeWidth="1.8" />
    </>
  ),
  fermatas: () => (
    <>
      <Pauta />
      <Nota x={36} y={38} haste={false} />
      <path d="M26 10 Q37 -2 48 10" fill="none" strokeWidth="2" />
      <circle cx="37" cy="8" r="1.8" fill="currentColor" stroke="none" />
    </>
  ),
  arpejos: () => (
    <>
      <Pauta />
      <path d="M26 46 q-3 -2 0 -4 q3 -2 0 -4 q-3 -2 0 -4 q3 -2 0 -4 q-3 -2 0 -4 q3 -2 0 -4" fill="none" strokeWidth="1.4" />
      <Nota x={40} y={42} haste={false} />
      <Nota x={40} y={34} haste={false} />
      <Nota x={40} y={26} />
    </>
  ),
  quialteras: () => (
    <>
      <Pauta />
      {[22, 38, 54].map((x) => (
        <Nota key={x} x={x} haste={false} />
      ))}
      {[22, 38, 54].map((x) => (
        <line key={x} x1={x + 4.8} y1="33" x2={x + 4.8} y2="10" strokeWidth="1.6" />
      ))}
      <line x1="26.8" y1="10" x2="58.8" y2="10" strokeWidth="3.5" />
      <Texto x={43} y={7} tamanho={11} negrito>3</Texto>
    </>
  ),
  trinados: () => (
    <>
      <Pauta />
      <Nota x={28} y={42} />
      <Texto x={30} y={9} tamanho={14} negrito>tr</Texto>
      <path d="M40 5 q2 -3 4 0 q2 3 4 0 q2 -3 4 0 q2 3 4 0 q2 -3 4 0" fill="none" strokeWidth="1.4" />
    </>
  ),
  mordentes: () => (
    <>
      <Pauta />
      <Nota x={36} y={42} />
      <path d="M28 6 L32 1 L36 8 L40 1 L44 8 L48 3" fill="none" strokeWidth="1.8" />
      <line x1="38" y1="0" x2="38" y2="10" strokeWidth="1.4" />
    </>
  ),
  grupetos: () => (
    <>
      <Pauta />
      <Nota x={36} y={42} />
      <path d="M26 6 C26 0 32 0 34 5 C36 10 42 10 46 5 C48 0 42 -1 41 3" fill="none" strokeWidth="1.8" />
    </>
  ),
  pedais: () => (
    <>
      <Texto x={22} y={38} tamanho={22} negrito>Ped.</Texto>
      <Texto x={62} y={40} tamanho={26} negrito>*</Texto>
      <line x1="8" y1="50" x2="72" y2="50" strokeWidth="1" opacity="0.4" strokeDasharray="2 3" />
    </>
  ),
  crescendos: () => <path d="M70 18 L10 30 L70 42" fill="none" strokeWidth="2" />,
  diminuendos: () => <path d="M10 18 L70 30 L10 42" fill="none" strokeWidth="2" />,
  ritornelos: () => (
    <>
      <Pauta ate={60} />
      <line x1="54" y1="14" x2="54" y2="46" strokeWidth="1.4" />
      <line x1="60" y1="14" x2="60" y2="46" strokeWidth="4" />
      <circle cx="47" cy="26" r="2.3" fill="currentColor" stroke="none" />
      <circle cx="47" cy="34" r="2.3" fill="currentColor" stroke="none" />
    </>
  ),
  casas: () => (
    <>
      <Pauta />
      <path d="M6 12 V4 H38" fill="none" strokeWidth="1.4" />
      <path d="M44 12 V4 H78" fill="none" strokeWidth="1.4" />
      <Texto x={13} y={12} tamanho={11} negrito>1.</Texto>
      <Texto x={51} y={12} tamanho={11} negrito>2.</Texto>
      <Nota x={24} y={38} />
      <Nota x={62} y={34} />
    </>
  ),
  segnos: () => (
    <>
      <path d="M50 16 C40 10 28 14 30 22 C32 30 50 30 50 38 C50 46 36 48 30 42" fill="none" strokeWidth="3" />
      <line x1="26" y1="48" x2="54" y2="12" strokeWidth="1.6" />
      <circle cx="28" cy="24" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="52" cy="36" r="2.4" fill="currentColor" stroke="none" />
    </>
  ),
  codas: () => (
    <>
      <ellipse cx="40" cy="30" rx="11" ry="14" fill="none" strokeWidth="3" />
      <line x1="40" y1="8" x2="40" y2="52" strokeWidth="1.6" />
      <line x1="22" y1="30" x2="58" y2="30" strokeWidth="1.6" />
    </>
  ),
};

export function DesenhoFigura({ figura, className }) {
  return (
    <svg viewBox="0 0 80 60" className={className} stroke="currentColor" fill="none" aria-hidden="true">
      <Pauta />
      <Nota x={40} y={figura === "whole" ? 30 : 38} figura={figura} />
    </svg>
  );
}

export function DesenhoSinal({ item, className }) {
  const Desenho = SINAIS[item.chave];
  return (
    <svg viewBox="0 0 80 60" className={className} stroke="currentColor" fill="none" aria-hidden="true">
      {Desenho && <Desenho />}
      {item.chave === "dinamica" && (
        <Texto y={40} tamanho={item.sinal.length > 2 ? 26 : 32} negrito>
          {item.sinal}
        </Texto>
      )}
      {item.chave === "palavra" && (
        <Texto y={36} tamanho={item.termo.length > 9 ? 14 : 18}>
          {item.termo}
        </Texto>
      )}
    </svg>
  );
}

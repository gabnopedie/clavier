import teclado from "@/assets/instrumentos/musical-keyboard.svg";
import acordeom from "@/assets/instrumentos/accordion.svg";
import violao from "@/assets/instrumentos/guitar.svg";
import violino from "@/assets/instrumentos/violin.svg";
import flauta from "@/assets/instrumentos/flute.svg";
import saxofone from "@/assets/instrumentos/saxophone.svg";
import trompete from "@/assets/instrumentos/trumpet.svg";
import microfone from "@/assets/instrumentos/microphone.svg";
import bateria from "@/assets/instrumentos/drum.svg";
import partitura from "@/assets/instrumentos/musical-score.svg";

const DESENHOS = {
  piano: teclado,
  orgao: teclado,
  acordeom,
  violao,
  violino,
  violoncelo: violino,
  baixo: violino,
  flauta,
  saxofone,
  trompete,
  voz: microfone,
  bateria,
};

export function DesenhoInstrumento({ chave, className }) {
  return <img src={DESENHOS[chave] || partitura} alt="" aria-hidden="true" className={className} />;
}

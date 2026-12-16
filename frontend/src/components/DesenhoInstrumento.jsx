import accordion from "@/assets/instrumentos/accordion.svg";
import bagpipes from "@/assets/instrumentos/bagpipes.svg";
import banjo from "@/assets/instrumentos/banjo.svg";
import bassoon from "@/assets/instrumentos/bassoon.svg";
import clarinet from "@/assets/instrumentos/clarinet.svg";
import drum from "@/assets/instrumentos/drum.svg";
import drumKit from "@/assets/instrumentos/drum-kit.svg";
import flute from "@/assets/instrumentos/flute.svg";
import frenchHorn from "@/assets/instrumentos/french-horn.svg";
import gong from "@/assets/instrumentos/gong.svg";
import grandPiano from "@/assets/instrumentos/grand-piano.svg";
import guitar from "@/assets/instrumentos/guitar.svg";
import guitarBassHead from "@/assets/instrumentos/guitar-bass-head.svg";
import harp from "@/assets/instrumentos/harp.svg";
import lyre from "@/assets/instrumentos/lyre.svg";
import maracas from "@/assets/instrumentos/maracas.svg";
import musicalKeyboard from "@/assets/instrumentos/musical-keyboard.svg";
import musicalScore from "@/assets/instrumentos/musical-score.svg";
import ocarina from "@/assets/instrumentos/ocarina.svg";
import panFlute from "@/assets/instrumentos/pan-flute.svg";
import pipeOrgan from "@/assets/instrumentos/pipe-organ.svg";
import ringingBell from "@/assets/instrumentos/ringing-bell.svg";
import saxophone from "@/assets/instrumentos/saxophone.svg";
import oldMicrophone from "@/assets/instrumentos/old-microphone.svg";
import tambourine from "@/assets/instrumentos/tambourine.svg";
import trombone from "@/assets/instrumentos/trombone.svg";
import trumpet from "@/assets/instrumentos/trumpet.svg";
import tuba from "@/assets/instrumentos/tuba.svg";
import violin from "@/assets/instrumentos/violin.svg";
import whistle from "@/assets/instrumentos/whistle.svg";
import xylophone from "@/assets/instrumentos/xylophone.svg";

const DESENHOS = {
  piano: grandPiano,
  orgao: pipeOrgan,
  cravo: grandPiano,
  teclado: musicalKeyboard,
  acordeom: accordion,
  violao: guitar,
  "baixo-eletrico": guitarBassHead,
  violino: violin,
  violoncelo: violin,
  baixo: violin,
  harpa: harp,
  lira: lyre,
  banjo: banjo,
  flauta: flute,
  "flauta-de-pa": panFlute,
  ocarina: ocarina,
  apito: whistle,
  clarinete: clarinet,
  fagote: bassoon,
  saxofone: saxophone,
  trompete: trumpet,
  trompa: frenchHorn,
  trombone: trombone,
  tuba: tuba,
  "gaita-de-foles": bagpipes,
  bateria: drumKit,
  tambor: drum,
  pandeiro: tambourine,
  maracas: maracas,
  xilofone: xylophone,
  sinos: ringingBell,
  gongo: gong,
  voz: oldMicrophone,
};

export function DesenhoInstrumento({ chave, className }) {
  const desenho = DESENHOS[chave] || musicalScore;
  const mascara = `url("${desenho}") center / contain no-repeat`;
  return <span aria-hidden="true" className={className} style={{ backgroundColor: "currentColor", mask: mascara, WebkitMask: mascara }} />;
}

let contexto = null;
let saida = null;
let estalo = null;
let silencio = null;

const ARQUIVO_MUDO = "data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA";

const INARMONICIDADE = 0.00035;
const PARCIAIS = 9;

function criarSala(ctx) {
  const duracao = 2.6;
  const amostras = Math.floor(ctx.sampleRate * duracao);
  const resposta = ctx.createBuffer(2, amostras, ctx.sampleRate);
  for (let canal = 0; canal < 2; canal++) {
    const dados = resposta.getChannelData(canal);
    let anterior = 0;
    for (let i = 0; i < amostras; i++) {
      const t = i / ctx.sampleRate;
      const ruido = Math.random() * 2 - 1;
      anterior = anterior * 0.6 + ruido * 0.4;
      const entrada = t < 0.012 ? t / 0.012 : 1;
      dados[i] = anterior * entrada * Math.exp(-t * 2.6);
    }
  }
  const sala = ctx.createConvolver();
  sala.buffer = resposta;
  return sala;
}

function prepararAudio() {
  if (contexto) return;
  contexto = new AudioContext();

  const compressor = contexto.createDynamicsCompressor();
  compressor.threshold.value = -16;
  compressor.ratio.value = 3;
  compressor.connect(contexto.destination);

  const seco = contexto.createGain();
  seco.gain.value = 0.8;
  seco.connect(compressor);

  const sala = criarSala(contexto);
  const molhado = contexto.createGain();
  molhado.gain.value = 0.32;
  sala.connect(molhado);
  molhado.connect(compressor);

  saida = contexto.createGain();
  saida.connect(seco);
  saida.connect(sala);
}

export function destravarAudio() {
  if (navigator.audioSession) navigator.audioSession.type = "playback";
  prepararAudio();
  if (contexto.state !== "running") contexto.resume();

  const vazio = contexto.createBufferSource();
  vazio.buffer = contexto.createBuffer(1, 1, contexto.sampleRate);
  vazio.connect(contexto.destination);
  vazio.start();

  if (!silencio) silencio = new Audio(ARQUIVO_MUDO);
  silencio.play().catch(() => {});
}

function martelo(inicio, frequencia, destino) {
  const tamanho = Math.floor(contexto.sampleRate * 0.03);
  const ruido = contexto.createBuffer(1, tamanho, contexto.sampleRate);
  const dados = ruido.getChannelData(0);
  for (let i = 0; i < tamanho; i++) dados[i] = (Math.random() * 2 - 1) * (1 - i / tamanho) ** 3;

  const fonte = contexto.createBufferSource();
  fonte.buffer = ruido;
  const filtro = contexto.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.value = Math.min(frequencia * 3, 5000);
  filtro.Q.value = 1.2;
  const volume = contexto.createGain();
  volume.gain.value = 0.18;

  fonte.connect(filtro);
  filtro.connect(volume);
  volume.connect(destino);
  fonte.start(inicio);
}

export function tocarNota(semitom, atraso = 0, forca = 0.8) {
  window.dispatchEvent(new Event("clavier:atividade"));
  prepararAudio();
  if (contexto.state !== "running") contexto.resume();

  const inicio = contexto.currentTime + atraso;
  const frequencia = 261.63 * 2 ** (semitom / 12);
  const sustentacao = 4.5 * Math.sqrt(261.63 / frequencia);
  const fim = inicio + sustentacao + 0.2;

  const brilho = contexto.createBiquadFilter();
  brilho.type = "lowpass";
  brilho.Q.value = 0.4;
  brilho.frequency.setValueAtTime(Math.min(frequencia * (6 + forca * 8), 12000), inicio);
  brilho.frequency.exponentialRampToValueAtTime(Math.max(frequencia * 2.2, 400), inicio + 0.9);
  brilho.connect(saida);

  for (let n = 1; n <= PARCIAIS; n++) {
    const parcial = frequencia * n * Math.sqrt(1 + INARMONICIDADE * n * n);
    if (parcial > 14000) break;
    const amplitude = (forca * 0.16) / n ** 1.25;
    const queda = sustentacao / n ** 0.6;

    for (const desafinacao of [-0.7, 0.7]) {
      const oscilador = contexto.createOscillator();
      oscilador.type = "sine";
      oscilador.frequency.value = parcial;
      oscilador.detune.value = desafinacao;

      const envelope = contexto.createGain();
      envelope.gain.setValueAtTime(0.0001, inicio);
      envelope.gain.exponentialRampToValueAtTime(amplitude, inicio + 0.005);
      envelope.gain.exponentialRampToValueAtTime(amplitude * 0.35, inicio + 0.08 + 0.15 / n);
      envelope.gain.exponentialRampToValueAtTime(0.0001, inicio + queda);

      oscilador.connect(envelope);
      envelope.connect(brilho);
      oscilador.start(inicio);
      oscilador.stop(Math.min(fim, inicio + queda + 0.05));
    }
  }

  martelo(inicio, frequencia, brilho);
}

export function relogioDoAudio() {
  prepararAudio();
  if (contexto.state !== "running") contexto.resume();
  return contexto.currentTime;
}

function batidaDeMadeira(inicio, frequencia, volume) {
  if (!estalo) {
    const tamanho = Math.floor(contexto.sampleRate * 0.04);
    estalo = contexto.createBuffer(1, tamanho, contexto.sampleRate);
    const dados = estalo.getChannelData(0);
    let semente = 11;
    for (let i = 0; i < tamanho; i++) {
      semente = (semente * 9301 + 49297) % 233280;
      dados[i] = ((semente / 233280) * 2 - 1) * Math.exp(-i / (contexto.sampleRate * 0.0025));
    }
  }

  const fonte = contexto.createBufferSource();
  fonte.buffer = estalo;

  const corpo = contexto.createBiquadFilter();
  corpo.type = "bandpass";
  corpo.frequency.value = frequencia;
  corpo.Q.value = 9;

  const caixa = contexto.createBiquadFilter();
  caixa.type = "bandpass";
  caixa.frequency.value = frequencia * 0.38;
  caixa.Q.value = 4;

  const ganho = contexto.createGain();
  ganho.gain.value = volume;

  fonte.connect(corpo);
  fonte.connect(caixa);
  corpo.connect(ganho);
  caixa.connect(ganho);
  ganho.connect(saida);
  fonte.start(inicio);
}

function sininho(inicio) {
  for (const [frequencia, volume, queda] of [
    [2637, 0.07, 0.9],
    [2637 * 2.76, 0.025, 0.4],
    [2637 * 5.4, 0.012, 0.2],
  ]) {
    const oscilador = contexto.createOscillator();
    oscilador.frequency.value = frequencia;
    const envelope = contexto.createGain();
    envelope.gain.setValueAtTime(0.0001, inicio);
    envelope.gain.exponentialRampToValueAtTime(volume, inicio + 0.003);
    envelope.gain.exponentialRampToValueAtTime(0.0001, inicio + queda);
    oscilador.connect(envelope);
    envelope.connect(saida);
    oscilador.start(inicio);
    oscilador.stop(inicio + queda + 0.05);
  }
}

export function tocarEstalo(quando, acento, tic) {
  window.dispatchEvent(new Event("clavier:atividade"));
  prepararAudio();
  const frequencia = tic ? 2450 : 2050;
  const volume = acento === "forte" ? 7 : acento === "medio" ? 5 : 3.6;
  batidaDeMadeira(quando, frequencia, volume);
  if (acento === "forte") sininho(quando);
}

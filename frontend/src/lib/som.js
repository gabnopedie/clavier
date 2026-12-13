let contexto = null;

export function tocarNota(semitom, atraso = 0) {
  contexto ??= new AudioContext();
  if (contexto.state === "suspended") contexto.resume();
  const inicio = contexto.currentTime + atraso;
  const frequencia = 261.63 * 2 ** (semitom / 12);
  const volume = contexto.createGain();
  volume.gain.setValueAtTime(0.0001, inicio);
  volume.gain.exponentialRampToValueAtTime(0.35, inicio + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.9);
  volume.connect(contexto.destination);
  for (const [tipo, multiplo] of [["triangle", 1], ["sine", 2]]) {
    const oscilador = contexto.createOscillator();
    oscilador.type = tipo;
    oscilador.frequency.value = frequencia * multiplo;
    oscilador.connect(volume);
    oscilador.start(inicio);
    oscilador.stop(inicio + 1);
  }
}

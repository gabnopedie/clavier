const LETRAS = ["dó", "ré", "mi", "fá", "sol", "lá", "si"];
const NATURAIS = [0, 2, 4, 5, 7, 9, 11];
const MAIOR = [0, 2, 4, 5, 7, 9, 11, 12];
const MENOR_HARMONICA = [0, 2, 3, 5, 7, 8, 11, 12];
const ACIDENTES = { "-2": "𝄫", "-1": "♭", 0: "", 1: "♯", 2: "𝄪" };

export function montarEscala(tonalidade) {
  const menor = tonalidade.nome.includes("menor");
  const tonicaMaior = ((((tonalidade.quintasDoTom ?? tonalidade.quintas) * 7) % 12) + 12) % 12;
  const tonica = menor ? (tonicaMaior + 9) % 12 : tonicaMaior;
  const letraInicial = LETRAS.indexOf(tonalidade.nome.split(" ")[0]);
  const intervalos = menor ? MENOR_HARMONICA : MAIOR;

  const notas = intervalos.map((intervalo, grau) => {
    const semitom = tonica + intervalo;
    const letra = (letraInicial + grau) % 7;
    const diferenca = ((((semitom % 12) - NATURAIS[letra]) % 12) + 18) % 12 - 6;
    return { semitom, nome: `${LETRAS[letra]}${ACIDENTES[diferenca] ?? ""}` };
  });

  return { notas, tipo: menor ? "escala menor harmônica" : "escala maior" };
}

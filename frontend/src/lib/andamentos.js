const ANDAMENTOS = [
  { nome: "grave", ate: 45, sentido: "lento e solene" },
  { nome: "largo", ate: 53, sentido: "lento e amplo" },
  { nome: "lento", ate: 60, sentido: "devagar" },
  { nome: "adagio", ate: 76, sentido: "devagar, à vontade" },
  { nome: "andante", ate: 108, sentido: "no passo de quem caminha" },
  { nome: "moderato", ate: 114, sentido: "moderado" },
  { nome: "allegretto", ate: 120, sentido: "um pouco alegre" },
  { nome: "allegro", ate: 156, sentido: "rápido e alegre" },
  { nome: "vivace", ate: 176, sentido: "vivo" },
  { nome: "presto", ate: 200, sentido: "muito rápido" },
  { nome: "prestissimo", ate: Infinity, sentido: "o mais rápido possível" },
];

export function nomeDoAndamento(bpm) {
  return ANDAMENTOS.find((andamento) => bpm < andamento.ate);
}

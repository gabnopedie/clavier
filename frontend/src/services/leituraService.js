import { api } from "./api";

const INTERVALO = 2000;
const FALHAS_SEGUIDAS = 5;

async function iniciar(endereco, arquivo, peca) {
  const formulario = new FormData();
  if (peca?.trim()) formulario.append("peca", peca.trim());
  formulario.append("partitura", arquivo);
  const resposta = await api.post(endereco, formulario);
  return resposta.data.chave;
}

async function acompanhar(chave, aoAvancar) {
  let falhas = 0;
  for (;;) {
    let leitura = null;
    try {
      leitura = (await api.get(`/leituras/${chave}`)).data;
      falhas = 0;
    } catch (erro) {
      falhas += 1;
      if (erro.response?.status === 404 || falhas >= FALHAS_SEGUIDAS) throw erro;
    }
    if (leitura?.situacao === "pronta") return leitura;
    if (leitura?.situacao === "erro") throw { response: { data: leitura } };
    if (leitura) aoAvancar?.(leitura);
    window.dispatchEvent(new Event("clavier:atividade"));
    await new Promise((continuar) => setTimeout(continuar, INTERVALO));
  }
}

export async function enviarPartitura(arquivo, aoAvancar, peca) {
  const leitura = await acompanhar(await iniciar("/leituras", arquivo, peca), aoAvancar);
  return { id: leitura.analiseId };
}

export async function fazerPrevia(arquivo, aoAvancar, peca) {
  const leitura = await acompanhar(await iniciar("/leituras/previa", arquivo, peca), aoAvancar);
  return leitura.previa;
}

export function descreverProgresso(leitura) {
  if (!leitura?.paginas) return "lendo a partitura…";
  if (leitura.pagina >= leitura.paginas) return "terminando a análise…";
  if (leitura.paginas === 1) return "lendo a página…";
  return leitura.pagina === 0 ? `lendo ${leitura.paginas} páginas…` : `${leitura.pagina} de ${leitura.paginas} páginas lidas…`;
}

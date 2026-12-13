export function suportaWebgl() {
  try {
    const tela = document.createElement("canvas");
    return Boolean(tela.getContext("webgl2") || tela.getContext("webgl"));
  } catch {
    return false;
  }
}

export function prefereMenosMovimento() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function aparelhoFraco() {
  const memoria = navigator.deviceMemory ?? 8;
  const nucleos = navigator.hardwareConcurrency ?? 8;
  return memoria <= 2 || nucleos <= 2;
}

export function podeUsar3d() {
  return suportaWebgl() && !prefereMenosMovimento() && !aparelhoFraco();
}

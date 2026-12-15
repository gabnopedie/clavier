let pedido = null;

window.addEventListener("beforeinstallprompt", (evento) => {
  evento.preventDefault();
  pedido = evento;
  window.dispatchEvent(new Event("clavier:pode-instalar"));
});

window.addEventListener("appinstalled", () => {
  pedido = null;
});

export function pedidoDeInstalacao() {
  return pedido;
}

export function jaInstalado() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

export function ehIphone() {
  const agente = window.navigator.userAgent;
  return /iphone|ipad|ipod/i.test(agente) || (agente.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

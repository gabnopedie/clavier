import { useSyncExternalStore } from "react";

const consulta = window.matchMedia("(prefers-color-scheme: dark)");

function acompanhar(avisar) {
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

export function useModoEscuro() {
  return useSyncExternalStore(acompanhar, () => consulta.matches);
}

import { Route, Routes } from "react-router-dom";
import { EnviarPartitura } from "@/pages/EnviarPartitura";
import { ResultadoAnalise } from "@/pages/ResultadoAnalise";
import { NaoEncontrada } from "@/pages/NaoEncontrada";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<EnviarPartitura />} />
      <Route path="/analises/:id" element={<ResultadoAnalise />} />
      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  );
}

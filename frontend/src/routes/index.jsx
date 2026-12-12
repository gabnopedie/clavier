import { Route, Routes } from "react-router-dom";
import { BuscarPartituras } from "@/pages/BuscarPartituras";
import { VisualizarPartitura } from "@/pages/VisualizarPartitura";
import { NaoEncontrada } from "@/pages/NaoEncontrada";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<BuscarPartituras />} />
      <Route path="/partituras/:id" element={<VisualizarPartitura />} />
      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  );
}

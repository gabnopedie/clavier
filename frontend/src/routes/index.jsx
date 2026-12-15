import { Route, Routes } from "react-router-dom";
import { RotaProtegida } from "@/components/RotaProtegida";
import { BoasVindas } from "@/pages/BoasVindas";
import { Entrar } from "@/pages/Entrar";
import { Cadastrar } from "@/pages/Cadastrar";
import { EsqueciSenha } from "@/pages/EsqueciSenha";
import { EnviarPartitura } from "@/pages/EnviarPartitura";
import { ResultadoAnalise } from "@/pages/ResultadoAnalise";
import { PainelProfessor } from "@/pages/PainelProfessor";
import { MeuRepertorio } from "@/pages/MeuRepertorio";
import { NaoEncontrada } from "@/pages/NaoEncontrada";
import { Perfil } from "@/pages/Perfil";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/boas-vindas" element={<BoasVindas />} />
      <Route path="/entrar/:perfil" element={<Entrar />} />
      <Route path="/cadastro/:perfil" element={<Cadastrar />} />
      <Route path="/esqueci-senha" element={<EsqueciSenha />} />
      <Route path="/" element={<RotaProtegida><EnviarPartitura /></RotaProtegida>} />
      <Route path="/analises/:id" element={<RotaProtegida><ResultadoAnalise /></RotaProtegida>} />
      <Route path="/turma" element={<RotaProtegida perfil="professor"><PainelProfessor /></RotaProtegida>} />
      <Route path="/repertorio" element={<RotaProtegida perfil="aluno"><MeuRepertorio /></RotaProtegida>} />
      <Route path="/perfil" element={<RotaProtegida><Perfil /></RotaProtegida>} />
      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  );
}

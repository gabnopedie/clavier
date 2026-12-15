import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { consultas } from "@/lib/consultas";
import { Menu } from "@/components/Menu";
import { Aviso } from "@/components/Aviso";
import { FundoPartitura } from "@/components/FundoPartitura";
import { AppRoutes } from "@/routes";
import { AutenticacaoProvider } from "@/contexts/AutenticacaoContext";
import { GuardarPrevia } from "@/components/GuardarPrevia";
import { ConviteInstalar } from "@/components/ConviteInstalar";

export default function App() {
  return (
    <QueryClientProvider client={consultas}>
      <AutenticacaoProvider>
        <BrowserRouter>
          <FundoPartitura />
          <Menu />
          <main className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12 pt-6 pb-12 lg:pt-10">
            <AppRoutes />
          </main>
          <Aviso />
          <GuardarPrevia />
          <ConviteInstalar />
        </BrowserRouter>
      </AutenticacaoProvider>
    </QueryClientProvider>
  );
}

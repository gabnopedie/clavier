import { BrowserRouter } from "react-router-dom";
import { Menu } from "@/components/Menu";
import { Aviso } from "@/components/Aviso";
import { AppRoutes } from "@/routes";
import { AutenticacaoProvider } from "@/contexts/AutenticacaoContext";

export default function App() {
  return (
    <AutenticacaoProvider>
      <BrowserRouter>
        <Menu />
        <main className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12 pt-6 pb-12 lg:pt-10">
          <AppRoutes />
        </main>
        <Aviso />
      </BrowserRouter>
    </AutenticacaoProvider>
  );
}

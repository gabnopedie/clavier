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
        <main className="mx-auto w-full max-w-2xl px-5 pt-6 pb-10">
          <AppRoutes />
        </main>
        <Aviso />
      </BrowserRouter>
    </AutenticacaoProvider>
  );
}

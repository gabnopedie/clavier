import { BrowserRouter } from "react-router-dom";
import { Menu } from "@/components/Menu";
import { AppRoutes } from "@/routes";

export default function App() {
  return (
    <BrowserRouter>
      <Menu />
      <main className="mx-auto w-full max-w-2xl px-5 pt-6 pb-16">
        <AppRoutes />
      </main>
    </BrowserRouter>
  );
}

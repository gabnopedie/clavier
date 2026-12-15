import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { ehIphone, jaInstalado, pedidoDeInstalacao } from "@/lib/instalacao";

const JA_MOSTRADO = "clavier.convite-instalar";

export function ConviteInstalar() {
  const { usuario } = useAutenticacao();
  const [visivel, setVisivel] = useState(false);
  const [jeito, setJeito] = useState(null);

  useEffect(() => {
    if (!usuario || jaInstalado() || localStorage.getItem(JA_MOSTRADO)) return;

    function mostrar(qual) {
      setJeito(qual);
      setVisivel(true);
    }

    const espera = setTimeout(() => {
      if (pedidoDeInstalacao()) mostrar("botao");
      else if (ehIphone()) mostrar("iphone");
    }, 2500);

    function chegouPedido() {
      clearTimeout(espera);
      setTimeout(() => mostrar("botao"), 2500);
    }

    window.addEventListener("clavier:pode-instalar", chegouPedido);
    return () => {
      clearTimeout(espera);
      window.removeEventListener("clavier:pode-instalar", chegouPedido);
    };
  }, [usuario]);

  function fechar() {
    localStorage.setItem(JA_MOSTRADO, "sim");
    setVisivel(false);
  }

  async function instalar() {
    const pedido = pedidoDeInstalacao();
    if (pedido) {
      pedido.prompt();
      await pedido.userChoice.catch(() => null);
    }
    fechar();
  }

  return (
    <AnimatePresence>
      {visivel && (
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-md space-y-3 rounded-3xl border border-ouro/40 bg-papel p-5 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <img src="/pwa-192x192.png" alt="" className="size-12 rounded-xl" />
            <div className="flex-1">
              <p className="font-heading text-2xl text-ebano italic">leve o clavier no bolso</p>
              <p className="text-sm text-muted-foreground">instale o app na tela inicial: abre mais rápido e em tela cheia, como um aplicativo.</p>
            </div>
          </div>

          {jeito === "iphone" && (
            <ol className="space-y-1 rounded-2xl bg-ebano/5 p-4 text-sm text-ebano">
              <li>1. toque no botão compartilhar <span className="inline-block rounded border border-border px-1">⬆︎</span> do safari;</li>
              <li>2. escolha <strong>adicionar à tela de início</strong>;</li>
              <li>3. toque em <strong>adicionar</strong>. pronto!</li>
            </ol>
          )}

          <div className="flex gap-3">
            {jeito === "botao" && (
              <button type="button" onClick={instalar} className="flutuante flex-1 rounded-xl bg-ebano px-4 py-2.5 font-heading text-lg text-marfim italic">
                instalar
              </button>
            )}
            <button type="button" onClick={fechar} className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm text-ebano">
              {jeito === "iphone" ? "entendi" : "agora não"}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

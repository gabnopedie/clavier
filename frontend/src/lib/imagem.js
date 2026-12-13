export function reduzirImagem(arquivo, tamanho = 256) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo);
    const imagem = new Image();
    imagem.onload = () => {
      const lado = Math.min(imagem.width, imagem.height);
      const tela = document.createElement("canvas");
      tela.width = tamanho;
      tela.height = tamanho;
      tela.getContext("2d").drawImage(imagem, (imagem.width - lado) / 2, (imagem.height - lado) / 2, lado, lado, 0, 0, tamanho, tamanho);
      URL.revokeObjectURL(url);
      resolve(tela.toDataURL("image/jpeg", 0.85));
    };
    imagem.onerror = () => reject(new Error("não consegui abrir esta imagem"));
    imagem.src = url;
  });
}

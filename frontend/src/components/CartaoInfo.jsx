export function CartaoInfo({ titulo, valor, detalhe }) {
  return (
    <div className="superficie rounded-2xl p-4">
      <dt className="text-xs text-muted-foreground">{titulo}</dt>
      <dd className="mt-1 font-heading text-2xl leading-tight text-ebano">{valor}</dd>
      {detalhe && <dd className="mt-1 text-xs text-muted-foreground">{detalhe}</dd>}
    </div>
  );
}

export function Fonte({ children }) {
  if (!children) return null;
  return <span className="mt-1.5 block font-sans text-xs leading-snug text-muted-foreground not-italic">fonte: {children}</span>;
}

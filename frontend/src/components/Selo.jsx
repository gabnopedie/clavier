import { cn } from "@/lib/utils";

export function Selo({ children, className }) {
  return <span className={cn("superficie inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-ebano", className)}>{children}</span>;
}

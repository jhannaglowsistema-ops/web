import { config } from "@/config";

export function formatCLP(amount: number): string {
  const formatted = Math.round(amount).toLocaleString("es-CL");
  return `${config.currencySymbol}${formatted}`;
}

export function parseCLP(value: string): number {
  const cleaned = value.replace(/[^\d]/g, "");
  return parseInt(cleaned, 10) || 0;
}

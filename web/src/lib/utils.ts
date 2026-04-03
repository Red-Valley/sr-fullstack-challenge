import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function relativeTime(dateStr: string): string {
  const now = Date.now();
  const date = new Date(dateStr).getTime();
  const diff = now - date;

  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  return new Date(dateStr).toLocaleDateString();
}

export const priorityConfig = {
  low: { label: "Low", color: "bg-slate-500", text: "text-slate-400", border: "border-slate-500/30" },
  medium: { label: "Medium", color: "bg-blue-500", text: "text-blue-400", border: "border-blue-500/30" },
  high: { label: "High", color: "bg-amber-500", text: "text-amber-400", border: "border-amber-500/30" },
  critical: { label: "Critical", color: "bg-rose-500", text: "text-rose-400", border: "border-rose-500/30" },
} as const;

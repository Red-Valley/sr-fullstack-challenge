"use client";

import { cn } from "@/lib/utils";

interface Props {
  isConnected: boolean;
}

export default function ConnectionStatus({ isConnected }: Props) {
  return (
    <div className="flex items-center gap-2">
      <span className="relative flex h-2.5 w-2.5">
        {isConnected && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        )}
        <span
          className={cn(
            "relative inline-flex h-2.5 w-2.5 rounded-full",
            isConnected ? "bg-emerald-500" : "bg-rose-500",
          )}
        />
      </span>
      <span className={cn("text-xs font-medium", isConnected ? "text-emerald-400" : "text-rose-400")}>
        {isConnected ? "Connected" : "Disconnected"}
      </span>
    </div>
  );
}

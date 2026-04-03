"use client";

import { cn } from "@/lib/utils";
import { Hash, Radio, Plus } from "lucide-react";
import { useState, useMemo } from "react";

interface ChannelItem {
  id: string;
  name: string;
  notificationCount: number;
}

interface Props {
  channels: ChannelItem[];
  selected: string | null;
  onSelect: (channel: string | null) => void;
  onCreateChannel?: (name: string) => Promise<void>;
  isCreating?: boolean;
}

export default function ChannelSidebar({
  channels,
  selected,
  onSelect,
  onCreateChannel,
  isCreating = false,
}: Props) {
  const [searchInput, setSearchInput] = useState("");

  const filtered = useMemo(() => {
    if (!searchInput.trim()) return channels;
    const lower = searchInput.toLowerCase();
    return channels.filter((ch) => ch.name.toLowerCase().includes(lower));
  }, [channels, searchInput]);

  const shouldShowCreateOption = useMemo(() => {
    if (!searchInput.trim()) return false;
    return !channels.some(
      (ch) => ch.name.toLowerCase() === searchInput.trim().toLowerCase()
    );
  }, [searchInput, channels]);

  const handleCreateChannel = async () => {
    if (!shouldShowCreateOption || !onCreateChannel || isCreating) return;
    const channelName = searchInput.trim();
    try {
      await onCreateChannel(channelName);
      setSearchInput(""); // Limpia el input después de crear
    } catch {
      console.error("Failed to create channel");
    }
  };

  return (
    <div className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 px-3">
        Channels
      </h2>

      {/* Search input */}
      <div className="px-2">
        <input
          type="text"
          placeholder="Search or create..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-200"
        />
      </div>

      {/* Main channel container */}
      <div className="space-y-1">
        <button
          onClick={() => onSelect(null)}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
            selected === null
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60",
          )}
        >
          <Radio className="w-4 h-4" />
          <span>All channels</span>
        </button>

        {filtered.map((ch) => (
          <button
            key={ch.id}
            onClick={() => onSelect(ch.name)}
            className={cn(
              "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
              selected === ch.name
                ? "bg-indigo-500/15 text-indigo-400"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60",
            )}
          >
            <Hash className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{ch.name}</span>
            {ch.notificationCount > 0 && (
              <span className="ml-auto text-xs tabular-nums bg-slate-700/80 text-slate-400 px-1.5 py-0.5 rounded-md">
                {ch.notificationCount}
              </span>
            )}
          </button>
        ))}

        {/* Create new channel option */}
        {shouldShowCreateOption && (
          <button
            onClick={handleCreateChannel}
            disabled={isCreating}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">
              {isCreating ? "Creating..." : `Create: ${searchInput.trim()}`}
            </span>
          </button>
        )}

        {/* No results */}
        {!shouldShowCreateOption && filtered.length === 0 && searchInput.trim() && (
          <div className="px-3 py-2 text-xs text-slate-500 text-center">
            No channels found
          </div>
        )}
      </div>
    </div>
  );
}


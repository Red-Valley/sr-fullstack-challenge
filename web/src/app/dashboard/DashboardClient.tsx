"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import ChannelSidebar from "@/components/ChannelSidebar";
import NotificationFeed from "@/components/NotificationFeed";
import CreateNotificationForm from "@/components/CreateNotificationForm";
import { RefreshCw, BarChart3, Zap, Archive } from "lucide-react";

interface ChannelItem {
  id: string;
  name: string;
  notificationCount: number;
}

export default function DashboardClient() {
  const { isConnected, notifications, subscribeAll } = useWebSocket();
  const { user } = useAuth();
  const [channels, setChannels] = useState<ChannelItem[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [historicalNotifications, setHistoricalNotifications] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isCreatingChannel, setIsCreatingChannel] = useState(false);

  const fetchChannels = useCallback(async () => {
    try {
      const res = await fetch("/api/channels");
      const data = await res.json();
      if (data.success) setChannels(data.data);
    } catch {
      /* silently fail */
    }
  }, []);

  const handleCreateChannel = useCallback(
    async (name: string) => {
      setIsCreatingChannel(true);
      try {
        const res = await fetch("/api/channels", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        });
        const data = await res.json();
        if (data.success) {
          // Agregar optimisticamente el channel a la lista
          const newChannel = {
            id: data.data.id,
            name: data.data.name,
            notificationCount: 0,
          };
          setChannels((prev) => [...prev, newChannel]);
          setSelectedChannel(name);
          // Luego verificar con el servidor para sincronizar
          await fetchChannels();
        }
      } catch (error) {
        console.error("Failed to create channel:", error);
      } finally {
        setIsCreatingChannel(false);
      }
    },
    [fetchChannels]
  );

  const fetchHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const params = new URLSearchParams({ limit: "50", offset: "0" });
      if (selectedChannel) params.set("channel", selectedChannel);
      const res = await fetch(`/api/notifications?${params}`);
      const data = await res.json();
      if (data.success) setHistoricalNotifications(data.data);
    } catch {
      /* silently fail */
    } finally {
      setIsLoadingHistory(false);
    }
  }, [selectedChannel]);

  useEffect(() => {
    subscribeAll();
    fetchChannels();
  }, [subscribeAll, fetchChannels]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Merge WS real-time notifications with historical (avoid duplicates)
  const allNotifications = (() => {
    const seenIds = new Set(notifications.map((n) => n.id));
    const deduped = [
      ...notifications,
      ...historicalNotifications.filter((n) => !seenIds.has(n.id)),
    ];
    return deduped;
  })();

  const stats = {
    total: allNotifications.length,
    critical: allNotifications.filter((n) => n.priority === "critical").length,
    channels: channels.length,
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a]">
      <Navbar isConnected={isConnected} />

      <div className="max-w-screen-2xl mx-auto px-6 py-6">
        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6"
        >
          <div className="flex items-center gap-3 bg-slate-800/40 border border-slate-700/40 rounded-xl px-4 py-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-500/15 flex items-center justify-center">
              <Archive className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Total</p>
              <p className="text-lg font-bold text-white tabular-nums">{stats.total}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-slate-800/40 border border-slate-700/40 rounded-xl px-4 py-3">
            <div className="w-9 h-9 rounded-lg bg-rose-500/15 flex items-center justify-center">
              <Zap className="w-4 h-4 text-rose-400" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Critical</p>
              <p className="text-lg font-bold text-white tabular-nums">{stats.critical}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-slate-800/40 border border-slate-700/40 rounded-xl px-4 py-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Channels</p>
              <p className="text-lg font-bold text-white tabular-nums">{stats.channels}</p>
            </div>
          </div>
        </motion.div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="hidden md:block w-64 flex-shrink-0"
          >
            <div className="sticky top-24 bg-slate-800/30 border border-slate-700/40 rounded-xl p-4">
              <ChannelSidebar
                channels={channels}
                selected={selectedChannel}
                onSelect={setSelectedChannel}
                onCreateChannel={handleCreateChannel}
                isCreating={isCreatingChannel}
              />
            </div>
          </motion.aside>

          {/* Main content */}
          <motion.main
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="flex-1 min-w-0"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h1 className="text-lg font-semibold text-white">
                  {selectedChannel ? `#${selectedChannel}` : "All Notifications"}
                </h1>
                {notifications.length > 0 && (
                  <span className="px-2 py-0.5 bg-indigo-500/15 text-indigo-400 text-xs font-medium rounded-md">
                    {notifications.length} new
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => { fetchChannels(); fetchHistory(); }}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
                  title="Refresh"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <CreateNotificationForm onCreated={fetchChannels} />
              </div>
            </div>

            {/* Mobile channel filter */}
            <div className="md:hidden mb-4">
              <select
                value={selectedChannel || ""}
                onChange={(e) => setSelectedChannel(e.target.value || null)}
                className="w-full bg-slate-800/60 border border-slate-700/50 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50"
              >
                <option value="">All channels</option>
                {channels.map((ch) => (
                  <option key={ch.id} value={ch.name}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </div>

            {isLoadingHistory ? (
              <div className="flex items-center justify-center py-20">
                <span className="w-8 h-8 border-2 border-slate-600 border-t-indigo-500 rounded-full animate-spin" />
              </div>
            ) : (
              <NotificationFeed
                notifications={allNotifications}
                filter={selectedChannel}
              />
            )}
          </motion.main>
        </div>
      </div>
    </div>
  );
}

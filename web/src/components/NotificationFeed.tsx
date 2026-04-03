"use client";

import { AnimatePresence, motion } from "framer-motion";
import NotificationCard from "./NotificationCard";
import type { WSNotification } from "@/hooks/useWebSocket";
import { Inbox } from "lucide-react";

interface Props {
  notifications: WSNotification[];
  filter: string | null;
}

export default function NotificationFeed({ notifications, filter }: Props) {
  const filtered = filter
    ? notifications.filter((n) => n.channelName === filter)
    : notifications;

  if (filtered.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20 text-slate-500"
      >
        <Inbox className="w-12 h-12 mb-4 text-slate-600" />
        <p className="text-lg font-medium">No notifications yet</p>
        <p className="text-sm mt-1">
          {filter
            ? `No notifications in "${filter}" channel`
            : "Notifications will appear here in real time"}
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {filtered.map((n, i) => (
          <NotificationCard key={n.id} notification={n} index={i} />
        ))}
      </AnimatePresence>
    </div>
  );
}

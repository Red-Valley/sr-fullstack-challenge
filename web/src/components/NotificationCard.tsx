"use client";

import { motion } from "framer-motion";
import { cn, relativeTime, priorityConfig } from "@/lib/utils";
import type { WSNotification } from "@/hooks/useWebSocket";
import { Bell, AlertTriangle, Info, AlertCircle } from "lucide-react";

const priorityIcons = {
  low: Info,
  medium: Bell,
  high: AlertTriangle,
  critical: AlertCircle,
};

interface Props {
  notification: WSNotification;
  index: number;
}

export default function NotificationCard({ notification, index }: Props) {
  const config = priorityConfig[notification.priority];
  const Icon = priorityIcons[notification.priority];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.35, delay: index * 0.03, ease: "easeOut" }}
      className={cn(
        "group relative overflow-hidden rounded-xl border backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:shadow-black/10",
        "bg-slate-800/40 border-slate-700/50 hover:border-slate-600/50",
      )}
    >
      {/* Priority accent bar */}
      <div className={cn("absolute left-0 top-0 bottom-0 w-1", config.color)} />

      <div className="pl-5 pr-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={cn(
                "flex-shrink-0 mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center",
                config.color + "/15",
              )}
            >
              <Icon className={cn("w-4 h-4", config.text)} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-white truncate">
                {notification.title}
              </h3>
              <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                {notification.message}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-3 pl-11">
          <span
            className={cn(
              "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border",
              config.color + "/10",
              config.text,
              config.border,
            )}
          >
            {config.label}
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            {notification.channelName}
          </span>
          <span className="text-xs text-slate-500 ml-auto">
            {relativeTime(notification.createdAt)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

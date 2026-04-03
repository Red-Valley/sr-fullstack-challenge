"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface WSNotification {
  id: string;
  channelId: string;
  channelName: string;
  title: string;
  message: string;
  priority: "low" | "medium" | "high" | "critical";
  createdAt: string;
}

interface UseWebSocketReturn {
  isConnected: boolean;
  notifications: WSNotification[];
  subscribe: (channel: string) => void;
  unsubscribe: (channel: string) => void;
  subscribeAll: () => void;
  clearNotifications: () => void;
}

const MAX_RECONNECT_DELAY = 30_000;
const BASE_DELAY = 1_000;

export function useWebSocket(): UseWebSocketReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState<WSNotification[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();
  const attemptRef = useRef(0);
  const subscribedRef = useRef<Set<string>>(new Set());
  const mountedRef = useRef(true);

  const send = useCallback((data: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3000/ws";
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) { ws.close(); return; }
      setIsConnected(true);
      attemptRef.current = 0;

      // Re-subscribe
      for (const ch of subscribedRef.current) {
        if (ch === "*") {
          ws.send(JSON.stringify({ type: "subscribe_all" }));
        } else {
          ws.send(JSON.stringify({ type: "subscribe", channel: ch }));
        }
      }
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "notification" && msg.data) {
          setNotifications((prev) => [msg.data, ...prev]);
        }
      } catch {
        /* ignore malformed */
      }
    };

    ws.onclose = () => {
      if (!mountedRef.current) return;
      setIsConnected(false);
      const delay = Math.min(BASE_DELAY * 2 ** attemptRef.current, MAX_RECONNECT_DELAY);
      attemptRef.current++;
      reconnectTimer.current = setTimeout(connect, delay);
    };

    ws.onerror = () => ws.close();
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect]);

  const subscribe = useCallback(
    (channel: string) => {
      subscribedRef.current.add(channel);
      send({ type: "subscribe", channel });
    },
    [send],
  );

  const unsubscribe = useCallback(
    (channel: string) => {
      subscribedRef.current.delete(channel);
      send({ type: "unsubscribe", channel });
    },
    [send],
  );

  const subscribeAll = useCallback(() => {
    subscribedRef.current.add("*");
    send({ type: "subscribe_all" });
  }, [send]);

  const clearNotifications = useCallback(() => setNotifications([]), []);

  return { isConnected, notifications, subscribe, unsubscribe, subscribeAll, clearNotifications };
}

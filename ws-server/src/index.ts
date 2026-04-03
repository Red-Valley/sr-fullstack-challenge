// ---------------------------------------------------------------------------
// Bun-native WebSocket server — Channel-based notification broadcasting
// ---------------------------------------------------------------------------

interface ClientData {
  id: string;
}

interface Client {
  ws: ReturnType<typeof Bun.serve>["websocket"] extends { open(ws: infer W): void } ? W : never;
  channels: Set<string>;
}

const clients = new Map<string, { channels: Set<string>; ws: any }>();

// ---------------------------------------------------------------------------
// Broadcast helper  (called by Next.js API via internal HTTP)
// ---------------------------------------------------------------------------
async function handleBroadcast(req: Request): Promise<Response> {
  try {
    const notification = await req.json();
    const channel = notification.channelName || notification.channel;
    let sent = 0;

    for (const [, client] of clients) {
      const subscribed =
        client.channels.has("*") || client.channels.has(channel);
      if (subscribed) {
        try {
          client.ws.send(
            JSON.stringify({ type: "notification", data: notification }),
          );
          sent++;
        } catch {
          /* dead socket */
        }
      }
    }

    return Response.json({ success: true, sent });
  } catch {
    return Response.json(
      { success: false, error: "Invalid request body" },
      { status: 400 },
    );
  }
}

// ---------------------------------------------------------------------------
// Server
// ---------------------------------------------------------------------------
const server = Bun.serve<ClientData>({
  port: 3002,

  fetch(req, server) {
    const url = new URL(req.url);

    // Health
    if (url.pathname === "/health") {
      return Response.json({
        status: "ok",
        service: "ws-server",
        connections: clients.size,
        timestamp: new Date().toISOString(),
      });
    }

    // WebSocket upgrade
    if (url.pathname === "/ws") {
      const id = crypto.randomUUID();
      const upgraded = server.upgrade(req, { data: { id } });
      return upgraded
        ? undefined
        : new Response("WebSocket upgrade failed", { status: 400 });
    }

    // Internal broadcast endpoint
    if (url.pathname === "/broadcast" && req.method === "POST") {
      return handleBroadcast(req);
    }

    return new Response("Not Found", { status: 404 });
  },

  websocket: {
    open(ws) {
      const { id } = ws.data;
      clients.set(id, { ws, channels: new Set() });
      ws.send(JSON.stringify({ type: "connected", clientId: id }));
      console.log(`[WS] Client connected: ${id} (total: ${clients.size})`);
    },

    message(ws, message) {
      try {
        const raw =
          typeof message === "string"
            ? message
            : Buffer.from(message).toString();
        const data = JSON.parse(raw);
        const { id } = ws.data;
        const client = clients.get(id);
        if (!client) return;

        switch (data.type) {
          case "subscribe": {
            if (typeof data.channel === "string" && data.channel.length > 0) {
              client.channels.add(data.channel);
              ws.send(
                JSON.stringify({ type: "subscribed", channel: data.channel }),
              );
              console.log(`[WS] ${id} subscribed to "${data.channel}"`);
            }
            break;
          }
          case "unsubscribe": {
            if (typeof data.channel === "string") {
              client.channels.delete(data.channel);
              ws.send(
                JSON.stringify({ type: "unsubscribed", channel: data.channel }),
              );
            }
            break;
          }
          case "subscribe_all": {
            client.channels.add("*");
            ws.send(JSON.stringify({ type: "subscribed", channel: "*" }));
            console.log(`[WS] ${id} subscribed to ALL channels`);
            break;
          }
          default:
            ws.send(
              JSON.stringify({ type: "error", message: "Unknown message type" }),
            );
        }
      } catch {
        ws.send(
          JSON.stringify({ type: "error", message: "Invalid message format" }),
        );
      }
    },

    close(ws) {
      const { id } = ws.data;
      clients.delete(id);
      console.log(`[WS] Client disconnected: ${id} (total: ${clients.size})`);
    },
  },
});

console.log(`[WS Server] Running on http://localhost:${server.port}`);

import { useEffect, useRef } from "react";
import { BACKEND_URL } from "@/lib/api";

/** Derive the ws:// url from the REST base url. */
function wsUrl(): string {
  const explicit = import.meta.env.VITE_BACKEND_WS as string | undefined;
  if (explicit) return explicit;
  return BACKEND_URL.replace(/^http/, "ws").replace(/\/$/, "") + "/ws";
}

/**
 * Subscribe to the backend event stream.
 * Calls `onMessage` for every parsed JSON payload pushed by the server.
 */
export function useWebSocket(onMessage: (data: any) => void) {
  const handlerRef = useRef(onMessage);
  handlerRef.current = onMessage;

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;

    const connect = () => {
      try {
        ws = new WebSocket(wsUrl());
      } catch (err) {
        console.warn("[ws] failed to open socket", err);
        return;
      }

      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data);
          handlerRef.current(data);
        } catch {
          handlerRef.current({ message: String(evt.data) });
        }
      };

      ws.onclose = () => {
        if (stopped) return;
        reconnectTimer = setTimeout(connect, 2000);
      };

      ws.onerror = () => {
        ws?.close();
      };
    };

    connect();

    return () => {
      stopped = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);
}

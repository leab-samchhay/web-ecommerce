import { useEffect, useRef } from "react";
import { API_URL } from "../api/apiClient";

export interface RealtimeEventPayload {
  type: "order_updated" | "catalog_updated" | string;
  userId?: string | null;
  entity?: string | null;
  data?: {
    id?: number;
    orderNumber?: string;
    status?: string;
    paymentStatus?: string;
  } | null;
}

type Listener = (event: RealtimeEventPayload) => void;

const listeners = new Set<Listener>();
let sharedEventSource: EventSource | null = null;

const ensureConnected = () => {
  if (sharedEventSource || typeof window === "undefined") return;

  const url = `${API_URL.replace(/\/+$/, "")}/Realtime/stream`;
  sharedEventSource = new EventSource(url);

  sharedEventSource.onmessage = (msg) => {
    try {
      const payload = JSON.parse(msg.data) as RealtimeEventPayload;
      for (const listener of listeners) {
        listener(payload);
      }
    } catch {
      // Ignore malformed messages
    }
  };

  sharedEventSource.onerror = () => {
    // Browser EventSource automatically reconnects; close only if closed permanently
    if (sharedEventSource?.readyState === EventSource.CLOSED) {
      sharedEventSource = null;
    }
  };
};

export const useRealtimeUpdates = (onEvent: Listener) => {
  const callbackRef = useRef(onEvent);
  callbackRef.current = onEvent;

  useEffect(() => {
    ensureConnected();
    const handler: Listener = (evt) => callbackRef.current(evt);
    listeners.add(handler);

    return () => {
      listeners.delete(handler);
      if (listeners.size === 0 && sharedEventSource) {
        sharedEventSource.close();
        sharedEventSource = null;
      }
    };
  }, []);
};

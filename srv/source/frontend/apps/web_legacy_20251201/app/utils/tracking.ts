"use client";

type TrackingEvent = {
  id: string;
  type: "cta" | "metric" | "error";
  label?: string;
  locale?: string;
  href?: string;
  category?: string;
  metadata?: Record<string, unknown>;
};

const EVENT_QUEUE_KEY = "rbjt_event_queue_v1";
const MAX_QUEUE_SIZE = 50;
const MAX_RETRIES = 3;

function getQueue(): TrackingEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(EVENT_QUEUE_KEY);
    return stored ? (JSON.parse(stored) as TrackingEvent[]) : [];
  } catch {
    return [];
  }
}

function setQueue(next: TrackingEvent[]) {
  if (typeof window === "undefined") return;
  try {
    const trimmed = next.slice(-MAX_QUEUE_SIZE);
    window.localStorage.setItem(EVENT_QUEUE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore persistence errors to avoid breaking user interactions.
  }
}

async function deliver(event: TrackingEvent, attempt = 1): Promise<boolean> {
  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const blob = new Blob([JSON.stringify(event)], { type: "application/json" });
    if (navigator.sendBeacon("/api/events", blob)) {
      return true;
    }
  }

  try {
    const response = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
      keepalive: true,
    });
    return response.ok;
  } catch {
    if (attempt < MAX_RETRIES) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 250));
      return deliver(event, attempt + 1);
    }
    return false;
  }
}

async function flushQueue() {
  const queue = getQueue();
  if (!queue.length) return;

  const pending: TrackingEvent[] = [];
  for (const event of queue) {
    const ok = await deliver(event);
    if (!ok) {
      pending.push(event);
    }
  }

  if (pending.length !== queue.length) {
    setQueue(pending);
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => void flushQueue());
}

export function trackEvent(event: TrackingEvent) {
  const payload: TrackingEvent = {
    ...event,
    metadata: {
      locale: event.locale,
      path: typeof window !== "undefined" ? window.location.pathname : undefined,
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : undefined,
      language: typeof navigator !== "undefined" ? navigator.language : undefined,
      ...event.metadata,
    },
  };

  const queue = getQueue();
  queue.push(payload);
  setQueue(queue);
  void flushQueue();
}

export function trackCta(options: {
  id: string;
  label?: string;
  href?: string;
  locale?: string;
  entry?: string;
  position?: string;
}) {
  trackEvent({
    id: options.id,
    type: "cta",
    label: options.label ?? "cta",
    href: options.href,
    locale: options.locale,
    metadata: {
      entry: options.entry,
      position: options.position,
    },
  });
}

export function trackError(label: string, metadata?: Record<string, unknown>) {
  trackEvent({
    id: `error-${Date.now()}`,
    type: "error",
    label,
    metadata,
  });
}

export function trackMetric(label: string, metadata?: Record<string, unknown>) {
  trackEvent({
    id: `metric-${label}-${Date.now()}`,
    type: "metric",
    label,
    metadata,
  });
}

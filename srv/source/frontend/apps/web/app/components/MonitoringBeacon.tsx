"use client";

import { useEffect } from "react";
import { trackEvent, trackMetric } from "../utils/tracking";

export function MonitoringBeacon() {
  useEffect(() => {
    const sendLcp = () => {
      const entries = performance.getEntriesByType("largest-contentful-paint") as PerformanceEntry[];
      const last = entries.at(-1);
      if (last) {
        trackMetric("lcp", { value: last.startTime });
      }
    };

    const lcpObserver = new PerformanceObserver(() => sendLcp());
    try {
      lcpObserver.observe({ type: "largest-contentful-paint", buffered: true } as PerformanceObserverInit);
    } catch {
      // noop
    }

    const errorHandler = (event: ErrorEvent) => {
      trackEvent({
        id: `runtime-error-${Date.now()}`,
        type: "error",
        label: event.message,
        metadata: { filename: event.filename, lineno: event.lineno },
      });
    };

    const rejectionHandler = (event: PromiseRejectionEvent) => {
      trackEvent({
        id: `unhandled-rejection-${Date.now()}`,
        type: "error",
        label: "unhandledrejection",
        metadata: { reason: String(event.reason) },
      });
    };

    window.addEventListener("error", errorHandler);
    window.addEventListener("unhandledrejection", rejectionHandler);

    return () => {
      window.removeEventListener("error", errorHandler);
      window.removeEventListener("unhandledrejection", rejectionHandler);
      lcpObserver.disconnect();
    };
  }, []);

  return null;
}

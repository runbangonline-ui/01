"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { trackError } from "../utils/tracking";

type ClientErrorBoundaryProps = {
  children: ReactNode;
  title?: string;
  description?: string;
  ctaLabel?: string;
};

type ClientErrorBoundaryState = {
  hasError: boolean;
};

export class ClientErrorBoundary extends Component<ClientErrorBoundaryProps, ClientErrorBoundaryState> {
  state: ClientErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ClientErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    trackError("ui_error_boundary", {
      message: error.message,
      stack: error.stack,
      componentStack: info.componentStack,
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-3xl rounded-2xl border border-amber-200/70 bg-amber-50 p-6 text-amber-900 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
                {this.props.title ?? "Something went wrong"}
              </p>
              <p className="text-sm text-amber-800">
                {this.props.description ?? "The page failed to load. Please try again or contact support."}
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleRetry}
              className="rounded-full bg-amber-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow-sm transition hover:bg-amber-800"
            >
              {this.props.ctaLabel ?? "Retry"}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

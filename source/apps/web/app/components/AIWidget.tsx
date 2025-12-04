"use client";

import { useState } from "react";
import { AIChatAssistant } from "./AIChatAssistant";

export function AIWidget() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {open && <AIChatAssistant />}
      {!open && (
        <button
          className="fixed bottom-6 right-6 z-40 rounded-full bg-blue-600 text-white px-4 py-3 shadow-lg"
          onClick={() => setOpen(true)}
        >
          AI
        </button>
      )}
    </>
  );
}

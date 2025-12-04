"use client";

import { useState } from "react";
import { AIChatAssistant } from "./AIChatAssistant";

export function AIAssistantLauncher() {
  const [visible, setVisible] = useState(false);

  if (!visible) {
    return (
      <button
        className="fixed bottom-6 right-6 z-40 rounded-full bg-blue-600 text-white px-4 py-3 shadow-xl"
        onClick={() => setVisible(true)}
      >
        Chat with AI
      </button>
    );
  }

  return (
    <>
      <AIChatAssistant />
    </>
  );
}

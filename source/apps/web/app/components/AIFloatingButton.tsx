"use client";

type Props = {
  onClick?: () => void;
};

export function AIFloatingButton({ onClick }: Props) {
  return (
    <button
      className="fixed bottom-6 right-6 z-40 rounded-full bg-blue-600 text-white px-4 py-3 shadow-lg"
      onClick={onClick}
    >
      AI
    </button>
  );
}

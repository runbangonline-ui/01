import Link from "next/link";

export default function LocaleNotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-3 text-sm text-slate-600">Please continue to the English website.</p>
      <Link href="/" className="mt-6 rounded-full bg-blue-700 px-5 py-2 text-sm font-semibold text-white">
        Back to Home
      </Link>
    </main>
  );
}

import { Suspense } from "react";

import { SSOCallbackClient } from "./SSOCallbackClient";

export default function SSOCallbackPage() {
  return (
    <div className="p-6">
      <h1>Processing SSO...</h1>
      <Suspense fallback={<p className="text-sm text-slate-600">Redirecting...</p>}>
        <SSOCallbackClient />
      </Suspense>
    </div>
  );
}

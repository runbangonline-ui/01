import { SSOCallbackClient } from "./SSOCallbackClient";

export const dynamic = "force-dynamic";

export default function SSOCallbackPage() {
  return (
    <div className="p-6">
      <h1>Processing SSO...</h1>
      <SSOCallbackClient />
    </div>
  );
}

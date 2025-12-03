import { apiGet } from "../../shared/api";
import { getDictionary } from "../../shared/i18n/i18n";

export default async function Page() {
  const t = getDictionary("en");
  const health = await apiGet("/health");

  return (
    <main style={{ padding: 40 }}>
      <h1>{t.welcome}（WEB）</h1>
      <pre>{JSON.stringify(health, null, 2)}</pre>
    </main>
  );
}

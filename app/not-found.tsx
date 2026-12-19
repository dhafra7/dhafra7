import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const t = await getT();
  return (
    <main>
      <header className="page-header">
        <h1>404</h1>
        <p className="lead">{t("This page could not be found.")}</p>
      </header>
    </main>
  );
}

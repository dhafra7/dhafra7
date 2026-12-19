"use client";
import { useT } from "@/components/LangProvider";

export default function NotFound() {
  const t = useT();
  return (
    <main>
      <header className="page-header">
        <h1>404</h1>
        <p className="lead">{t("This page could not be found.")}</p>
      </header>
    </main>
  );
}

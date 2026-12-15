type Lang = "en" | "ar";

// Switches a bilingual page between English and Arabic in place.
export default function LanguageButton({ lang, onChange, className = "" }: { lang: Lang; onChange: (lang: Lang) => void; className?: string }) {
  const other = lang === "en" ? "ar" : "en";
  return (
    <button type="button" className={`lang-switch ${className}`} onClick={() => onChange(other)}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" />
        <path d="M2.5 12h19M12 2.5c2.6 2.7 3.9 5.9 3.9 9.5s-1.3 6.8-3.9 9.5c-2.6-2.7-3.9-5.9-3.9-9.5s1.3-6.8 3.9-9.5z" />
      </svg>
      <span lang={other}>{other === "ar" ? "العربية" : "English"}</span>
    </button>
  );
}
